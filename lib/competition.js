const {preferences,visible,ordinary}=require('./appearance')
const {randomUUID}=require('node:crypto')
const {inventory}=require('./cosmetics')
const {valid,read,unpaid}=require('../avatar-v1')
const {tiers,classify,decay,outcome,WEEK}=require('./ranks')
const appearance=a=>valid(a)?a:null
const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ulaanbaatar',year:'numeric',month:'2-digit',day:'2-digit'})
const monday=now=>Math.floor((now-316800000)/WEEK)*WEEK+316800000 // 1970-01-05 00:00 UTC+8
function check(ok,status=409){if(!ok)throw Object.assign(Error('Invalid request'),{status})}
function profile(u){
  const name=String(u.name||'').normalize('NFKC').trim()
  return {name:/^[\p{L}\p{M} .'-]{1,40}$/u.test(name)&&!name.includes(u.uid)?name:'Суралцагч'}
}
const groupKey=({w,tier,group})=>[w,tier,group].join('-')
const groupRef=(root,s)=>root.collection('groups').doc(groupKey(s))
const member=(root,s,uid)=>groupRef(root,s).collection('rows').doc(uid)
const TTL=180000
function service(db,clock=Date.now){
  const root=db.doc('competition/state')
  const styles=root.collection('appearance')
  const ranks=root.collection('ranks'),portraits=root.collection('avatars')
  const groups=root.collection('groups'),snapshots=root.collection('snapshots')
  const allocator=(w,tier)=>root.collection('seats').doc(w+'-'+tier)
  const readRows=(ref,tier)=>ref.collection('rows').limit(tiers[tier].capacity)
  const rows=snap=>snap.docs.map(d=>({...d.data(),id:d.id}))
  // Only the transaction consuming "due" may advance ranks or issue inbox credits.
  // No later join may replace a member's pointer until this commit completes.
  const closing=new Map()
  function settle(ref){
    if(!closing.has(ref.id)){
      const task=closeGroup(ref).catch(async error=>{
        // Resolve a lost commit response or concurrent closer from the receipt.
        if((await ref.get()).data()?.closed)return
        if(error.code===10||/transaction is invalid or closed/i.test(error.details||''))return closeGroup(ref)
        throw error
      }).finally(()=>closing.delete(ref.id))
      closing.set(ref.id,task)
    }
    return closing.get(ref.id)
  }
  async function closeGroup(ref){
    await db.runTransaction(async t=>{
      const g=(await t.get(ref)).data()
      check(g,503)
      if(g.closed)return
      const {w,tier,group}=g
      check(w+WEEK<=monday(clock()))
      const result=classify(tier,rows(await t.get(readRows(ref,tier))))
      check(result.rows.length===g.count,503)
      const winners=result.rows.filter(r=>r.gems||r.hearts)
      const wallets=winners.length?await t.getAll(...winners.map(r=>root.collection('balances').doc(r.id))):[]
      for(const row of result.rows){
        const {id,place,xp,gems,hearts,move}=row
        const next=outcome(row,tier,w)
        const summary={w,tier,group,place,xp,gems,hearts,move,to:next.tier,competitive:result.valid}
        t.update(ranks.doc(id),{...next,enrollment:null,result:summary})
        if(!gems&&!hearts)continue
        const wallet=wallets.find(d=>d.id===id), a=wallet.data()||{}
        const issued=(a.issued||0)+1
        const credit={gems:(a.gems||0)+gems,hearts:(a.hearts||0)+hearts,issued}
        check(Object.values(credit).every(Number.isSafeInteger),503)
        t.set(wallet.ref,credit,{merge:true})
        t.create(wallet.ref.collection('inbox').doc(String(issued)),{
          source:'weekly',award:ref.id,rank:place,kind:gems?'gems':'hearts',amount:gems||hearts,...summary
        })
      }
      // Replace the job, retaining its durable settlement receipt (no due field).
      t.set(ref,{closed:true,w,tier,group,count:g.count,active:result.active,archiveAt:w+8*WEEK})
    })
  }
  let nextSweep=0,retired=false
  async function advance(force=false){
    const now=clock(),w=monday(now)
    if(!force&&now<nextSweep)return
    nextSweep=Math.min(w+WEEK,now+300000)
    try{
      const pending=await groups.where('due','<=',w).limit(3).get()
      for(const d of pending.docs)await settle(d.ref)
      const more=!retired&&await require('./rollover')(db,root,w)
      if(more==='done')retired=true
      if(more===true||pending.size===3)nextSweep=0
      const unused=await snapshots.where('purgeAt','<=',w).limit(10).get()
      if(unused.size){
        const batch=db.batch()
        for(const d of unused.docs)batch.delete(d.ref)
        await batch.commit()
      }
      const old=(await groups.where('archiveAt','<=',w).limit(1).get()).docs[0]
      if(old){
        const g=old.data(),batch=db.batch()
        for(const d of (await readRows(old.ref,g.tier).get()).docs)batch.delete(d.ref)
        batch.delete(snapshots.doc(old.id))
        batch.delete(allocator(g.w,g.tier))
        batch.set(old.ref,{closed:true,w:g.w,tier:g.tier,group:g.group,count:g.count,active:g.active})
        await batch.commit()
      }
    }catch(e){nextSweep=0;throw e}
  }
  async function personal(user,b){
    check(user?.uid,403)
    const join=b.action==='join', uid=user.uid,ref=ranks.doc(uid)
    const read=()=>db.runTransaction(async t=>{
      const old=(await t.get(ref)).data()
      const now=clock(),w=monday(now)
      const state=decay(old||{tier:1,lastActiveWeek:w-WEEK,lastDecayWeek:w-WEEK},w)
      const {tier,result}=state
      let enrollment=state.enrollment||null,xp=0
      if(enrollment?.w<w)return {overdue:enrollment}
      check(!enrollment||enrollment.w===w)
      if(join){
        check(!user.leaderboardExcluded,403)
        check(b.w===w&&b.tier===tier)
      }
      if(enrollment){
        const r=(await t.get(member(root,enrollment,uid))).data()
        check(r,503)
        xp=r.xp
      }else if(join){
        const counter=allocator(w,tier)
        const alloc=(await t.get(counter)).data()
        const look=appearance((await t.get(portraits.doc(uid))).data())
        const style=preferences(user.appearanceGrant,(await t.get(styles.doc(uid))).data())
        const total=alloc?.total||0,cap=tiers[tier].capacity
        const seat=total%cap+1,group=Math.floor(total/cap)+1
        enrollment={w,tier,group,seat,ticket:randomUUID()}
        const target=groupRef(root,enrollment)
        check(monday(clock())===w)
        t.set(counter,{total:total+1,group})
        if(seat===1)t.create(target,{w,tier,group,count:seat,due:w+WEEK})
        else t.update(target,{count:seat})
        t.create(member(root,enrollment,uid),{...profile(user),...visible(style),look,seat,xp:0,scoredAt:now,
          lastActiveWeek:state.lastActiveWeek,lastDecayWeek:state.lastDecayWeek})
        t.set(ref,{...state,enrollment},{merge:true})
      }else if(old&&state!==old)t.set(ref,state,{merge:true})
      return {now,w,end:w+WEEK,tier,enrollment,xp,result:result||null,eligible:!user.leaderboardExcluded}
    },{maxAttempts:10})
    const first=await read()
    if(!first.overdue)return first
    await settle(groupRef(root,first.overdue))
    return read()
  }
  // One Firestore lease per public view. Losers serve the previous version, or
  // wait briefly for the first build without ever querying participant rows.
  async function view({tier,group}){
    check(Number.isInteger(tier)&&tiers[tier]&&Number.isSafeInteger(group)&&group>0,400)
    const now=clock(),w=monday(now),key={w,tier,group},ref=snapshots.doc(groupKey(key))
    const token=randomUUID()
    const serve=(data,stale=false)=>({...data,stale,now:clock()})
    const cached=(await ref.get()).data()
    if(cached?.data?.at+TTL>now)return serve(cached.data)
    let lock
    try{
      lock=await db.runTransaction(async t=>{
        const s=(await t.get(ref)).data()||{}
        if(s.data?.at+TTL>clock()||s.until>clock())return s
        const count=(await t.get(allocator(w,tier))).data()?.group||1
        check(group<=count,404)
        t.set(ref,{token,until:clock()+30000,purgeAt:w+8*WEEK},{merge:true})
        return {...s,token,count}
      })
      if(lock.token!==token){
        if(lock.data)return serve(lock.data,lock.data.at+TTL<=now)
        await new Promise(resolve=>setTimeout(resolve,450))
        const built=(await ref.get()).data()?.data
        check(built,503)
        return serve(built)
      }
      const snap=await readRows(groupRef(root,key),tier).get()
      const result=classify(tier,rows(snap))
      const data={...key,end:w+WEEK,at:clock(),groups:lock.count,capacity:tiers[tier].capacity,
        active:result.active,valid:result.valid,
        rows:result.rows.map(({seat,name,look,badge,background,xp,place,gems,hearts,move})=>
          ({seat,name,badge:badge||null,background:background||null,look:appearance(look),xp,place,gems,hearts,move}))}
      await db.runTransaction(async t=>{
        check((await t.get(ref)).data()?.token===token)
        t.set(ref,{data,purgeAt:w+8*WEEK})
      })
      return serve(data)
    }catch(e){
      if(lock?.data||cached?.data)return serve(lock?.data||cached.data,true)
      throw e
    }
  }
  async function request(user,b){
    if(b.action==='view')return view(b)
    if(b.action==='join'||b.action==='status')return personal(user,b)
    check(user?.uid,403)
    const ref=portraits.doc(user.uid)
    const saving=b.action==='saveAvatar'
    check(saving||b.action==='avatar'||b.action==='customize',403)
    if(saving)check(Object.keys(b).every(k=>['action','look','background'].includes(k))&&valid(b.look),400)
    const grant=user.appearanceGrant||ordinary,styleRef=styles.doc(user.uid)
    return db.runTransaction(async t=>{
      const old=(await t.get(styleRef)).data()
      const next=preferences(grant,old,b)
      const previous=(await t.get(ref)).data()
      const walletRef=root.collection('balances').doc(user.uid)
      const wallet=(await t.get(walletRef)).data()||{}
      const ownedCosmetics=inventory(wallet,previous)
      const look=saving?b.look:appearance(previous)
      if(saving)check(!unpaid(read(look),new Set(ownedCosmetics)).length,403)
      const changedLook=saving&&(!previous||previous.v!==look.v||String(previous.p)!==String(look.p))
      const changed=(old||grant.badges.length)&&Object.keys(next).some(k=>old?.[k]!==next[k])
      if(changedLook||changed){
        const s=(await t.get(ranks.doc(user.uid))).data()?.enrollment
        if(s?.w===monday(clock()))t.update(member(root,s,user.uid),{look,...visible(next)})
        if(changedLook)t.set(ref,look)
        if(changed)t.set(styleRef,next)
      }
      if(!wallet.cosmeticSchema)t.set(walletRef,{cosmeticSchema:1,ownedCosmetics},{merge:true})
      return {ownedCosmetics,look,...visible(next),theme:next.theme,badges:grant.badges,themes:grant.themes,backgrounds:grant.backgrounds}
    })
  }
  return {advance,request}
}
module.exports={service,monday,WEEK,profile,zone,member}
