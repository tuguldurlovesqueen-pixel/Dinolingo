const {randomUUID}=require('node:crypto')
const {course,grade}=require('./course')
const DAY=86400000,WEEK=7*DAY
const rules={inactive:2,minimum:3,prizes:[[30,2,150],[20,1,100],[10,1,75]],xp:10}
const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ulaanbaatar',year:'numeric',month:'2-digit',day:'2-digit'})
function monday(now){
  const date=new Date(zone.format(now)+'T00:00:00Z')
  return +date-((date.getUTCDay()+6)%7)*DAY-8*3600000
}
function check(ok,status=409){if(!ok)throw Object.assign(Error('Invalid request'),{status})}
function rank(entries){
  const n=entries.filter(e=>e.xp>0).length,cut=Math.floor(n/4)
  return entries.sort((a,b)=>b.xp-a.xp||a.time-b.time||(a.id<b.id?-1:1)).map((e,i)=>{
    const prize=n>=rules.minimum&&rules.prizes[i]
    const move=i<cut&&e.tier<6?1:i>=n-cut&&i<n&&e.tier>0?-1:0
    return {...e,rank:i+1,move,amount:prize?Math.min(prize[2],prize[0]+n*prize[1]):0}
  })
}
function profile(u){
  const name=String(u.name||'').normalize('NFKC').trim()
  return {name:/^[\p{L}\p{M} .'-]{1,40}$/u.test(name)&&!name.includes(u.uid)?name:'Суралцагч',
    avatar:/^https:\/\/lh[0-9]\.googleusercontent\.com\/[\w/=-]{1,400}$/.test(u.picture)&&!u.picture.includes(u.uid)?u.picture:''}
}
function service(db,clock=Date.now){
  const gate=db.doc('competition/state'),members=gate.collection('members')
  const week=w=>gate.collection('weeks').doc(String(w))
  const pool=w=>week(w).collection('entries')
  const data=async(t,r)=>(await t.get(r)).data()
  async function standings(w,tier){
    const snap=await pool(w).where('tier','==',tier).get()
    return rank(snap.docs.map(d=>({...d.data(),id:d.id})))
  }
  // Cache anonymous standings only. Finalization always bypasses this cache.
  const previews=new Map()
  async function preview(w,tier){
    const now=clock(),cached=previews.get(tier)
    if(cached?.w===w&&cached.until>now)return cached.rows
    const rows=await standings(w,tier)
    previews.set(tier,{w,until:now+5000,rows})
    return rows
  }
  // The same gate is read by every score transaction. Seal before scanning.
  async function advance(){
    const deadline=Date.now()+20000
    do{
      const state=await db.runTransaction(async t=>{
        const s=await data(t,gate),now=monday(clock())
        if(!s){t.create(gate,{w:now});t.create(week(now),{start:now});return}
        if(s.w>=now)return
        if(!s.closing)t.update(gate,{closing:true})
        return s
      })
      if(!state)return
      const {w}=state,results=new Map()
      for(let i=0;i<7;i++)for(const r of await standings(w,i))results.set(r.id,r)
      // Advance each member’s due week with each page. Concurrent invocations pick up the next page.
      while(Date.now()<deadline){
        const done=await db.runTransaction(async t=>{
          const s=await data(t,gate)
          if(s.w!==w)return true
          const q=members.where('due','==',w).limit(90)
          const page=await t.get(q)
          for(const d of page.docs){
            const m=d.data(),row=results.get(d.id)
            const missed=row?.xp?0:m.missed+1
            const move=row?.xp?row.move:missed%rules.inactive===0&&m.tier>0?-1:0
            const previous={w,tier:m.tier,rank:row?.rank||0,xp:row?.xp||0,move,amount:row?.amount||0}
            t.update(d.ref,{tier:m.tier+move,missed,previous,due:w+WEEK})
            t.create(week(w).collection('results').doc(d.id),previous)
            if(previous.amount)t.create(d.ref.collection('chests').doc(String(w)),{...previous,claimed:false})
          }
          if(page.size===90)return false
          t.update(week(w),{closed:clock()})
          t.create(week(w+WEEK),{start:w+WEEK})
          t.set(gate,{w:w+WEEK,closing:false})
          return true
        })
        if(done)break
      }
    }while(Date.now()<deadline)
  }
  async function request(user,b){
    check(b.action==="view"||b.action==="status",403) // Read-only test client
    const id=user?.uid,m=id&&members.doc(id),player=id&&db.doc('players/'+id)
    if(b.action==='view'||b.action==='status'){
      const s=(await gate.get()).data(),now=clock(),w=monday(now)
      check(s?.w===w,503)
      const member=m&&(await m.get()).data(),mine=member&&(await pool(w).doc(id).get()).data()
      const home=member?.tier||0,tier=b.tier??home
      check(Number.isInteger(tier)&&tier>=0&&tier<=6,400)
      const chest=member&&(await m.collection('chests').where('claimed','==',false).limit(1).get()).docs[0]?.data()
      const out={now,end:w+WEEK,w,home,tier,chest,previous:member?.previous,joined:!!mine,xp:mine?.xp||0,today:mine?.day===zone.format(now)?mine.daily:0}
      if(b.action==='view'){
        const rows=await (mine&&tier===home?standings:preview)(w,tier)
        out.rows=rows.map(({id:key,name,avatar,rank,xp,move,amount})=>({name,avatar,rank,xp,move,amount,me:key===id}))
      }
      return out
    }
    check(id,401)
    return db.runTransaction(async t=>{
      const s=await data(t,gate),w=monday(clock())
      check(s?.w===w&&!s.closing)
      if(b.action==='claim'){
        check(Number.isSafeInteger(b.w)&&b.w<w)
        const ref=m.collection('chests').doc(String(b.w)),c=await data(t,ref)
        check(c)
        if(!c.claimed){
          const p=await data(t,player),save=JSON.parse(p.payload)
          check(Number.isSafeInteger(save.live.gems))
          save.live.gems+=c.amount
          t.update(player,{rev:p.rev+1,payload:JSON.stringify(save)})
          t.update(ref,{claimed:true,claimedAt:clock()})
        }
        return {amount:c.amount}
      }
      const entry=pool(w).doc(id),row=await data(t,entry)
      if(b.action==='join'){
        check(b.w===w)
        const member=await data(t,m),tier=member?.tier||0
        if(!member)t.create(m,{tier,missed:0,due:w})
        if(!row){
          previews.delete(tier)
          t.create(entry,{...profile(user),tier,xp:0,time:clock()})
        }
        return {tier}
      }
      check(['start','answer'].includes(b.action),400)
      if(!row)return {eligible:false}
      const lesson=course().get(b.lesson)
      check(lesson,400)
      const ref=m.collection('lessons').doc(b.lesson),run=await data(t,ref)
      if(run?.credited)return {eligible:false}
      const now=clock(),token=randomUUID()
      if(b.action==='start'){
        const p=await data(t,player),live=p?JSON.parse(p.payload).live:null
        const done=x=>live?.lessons.some(l=>l.lessonId===x)
        if(done(b.lesson)||lesson.previous&&!done(lesson.previous))return {eligible:false}
        const queue=lesson.questions.map(q=>q.id)
        if(run?.w===w&&JSON.stringify(b.queue)===JSON.stringify(run.queue))return {token:run.token}
        if(JSON.stringify(queue)!==JSON.stringify(b.queue))return {eligible:false}
        t.set(ref,{w,token,queue,start:now,wrong:[]})
        return {token}
      }
      check(run?.w===w&&typeof b.token==='string')
      if(run.last===b.token)return {token:run.token}
      check(run.token===b.token&&run.queue[0]===b.question)
      const q=lesson.questions.find(q=>q.id===b.question),ok=grade(q,b.answer)
      check(ok!==null,400)
      const queue=run.queue.slice(1)
      const wrong=run.wrong
      if(!ok){queue.push(q.id);if(!wrong.includes(q.id))wrong.push(q.id)}
      if(queue.length){
        t.update(ref,{queue,token,last:b.token,wrong})
        return {token}
      }
      check(now-run.start>=lesson.questions.length*500)
      // Require the normal first completion too. Its XP and activity totals
      // are client-writable, so neither value is used as a scoring input.
      const saved=await data(t,player)
      const live=JSON.parse(saved.payload).live
      const records=live.lessons.filter(l=>l.lessonId===b.lesson)
      check(records.length===1&&records[0].total===lesson.questions.length&&
        records[0].correct===lesson.questions.length-wrong.length)
      const day=zone.format(now),xp=rules.xp
      previews.delete(row.tier)
      t.set(ref,{w,credited:now,xp})
      t.update(entry,{xp:row.xp+xp,time:now,day,daily:(row.day===day?row.daily:0)+xp})
      return {xp}
    })
  }
  return {advance,request}
}
module.exports={service,monday,WEEK,rank,rules,profile,zone}
