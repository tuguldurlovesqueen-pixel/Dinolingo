const {monday,member}=require('./competition')
const {course,grade}=require('./course')
const validId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
const amount=x=>Number.isSafeInteger(x)&&x>=0
function check(ok,status=400){if(!ok)throw Object.assign(Error('Invalid reward request'),{status})}
const empty=()=>({xp:0,earned:0,gems:0,hearts:0,issued:0,seen:0})

// A first completion must include a correct response to every exercise,
// including corrected mistakes. No client clock, totals, multipliers or replay XP.
function completed(event){
  const lesson=course().get(event.id)
  return lesson && Array.isArray(event.answers) && event.answers.length===lesson.questions.length &&
    lesson.questions.every((q,i)=>grade(q,event.answers[i])===true)
}
// Daily and monthly claim receipts stay bounded. Only server-graded lessons
// count. Replays may satisfy daily tasks but never issue additional XP.
function period(now){
 return new Date(now+8*3600000).toISOString().slice(0,10)
}
function record(a,event,xp,day){
 const month=day.slice(0,7)
 if(a.tasks?.month!==month)a.tasks={month,total:0,paid:{}}
 const q=a.tasks
 if(q.day!==day)Object.assign(q,{day,daily:0,perfect:false})
 q.daily+=xp
 q.total+=xp
 const questions=course().get(event.id).questions
 if(Array.isArray(event.firstAnswers)&&questions.filter((v,i)=>grade(v,event.firstAnswers[i])===true).length>=questions.length*.8)q.perfect=true
}
function claim(a,key,now){
 const q=a.tasks,day=period(now),month=day.slice(0,7)
 const id=typeof key==='string'&&key.split('-')[0]
 const rewards={lessons:10,precision:15,xp:5,month:75}
 check(Object.hasOwn(rewards,id)&&key===id+'-'+(id==='month'?month:day))
 check(q?.month===month&&(id==='month'?q.total>=300:q.day===day&&
  (id==='lessons'||(id==='precision'?q.perfect:q.daily>=20))),409)
 if(q.paid[id]===key)return false
 q.paid[id]=key
 a.gems+=rewards[id]
 check(amount(a.gems))
 return true
}
function rewards(db,clock=Date.now){
 const root=db.doc('competition/state'),accounts=root.collection('balances')
 async function update(user,b,isGift=false){
  const uid=user.uid
  check(typeof uid==='string'&&/^[\w-]{1,128}$/.test(uid),403)
  const ref=accounts.doc(uid)
  const sync=!isGift && b.action==='sync', debit=!isGift && !sync && b.debit
  const events=sync?b.events:[]
  if(isGift){
   check(validId(b.id)&&['hearts','gems','xp'].includes(b.kind)&&amount(b.amount)&&b.amount>0)
  }else if(sync){
   check(Array.isArray(events)&&events.length>0&&events.length<=20)
   check(events.every(e=>e&&typeof e.id==='string'&&validId(e.key)))
  }else{
   check(b.action==='wallet')
   if(debit)check(validId(debit.id)&&amount(debit.gems)&&amount(debit.hearts)&&debit.gems<=30)
  }
  const validated=events.map(completed)
  return db.runTransaction(async t=>{
   const old=(await t.get(ref)).data()
   const a={...empty(),...old}
   const op=isGift?root.collection('gifts').doc(b.id):debit&&ref.collection('debits').doc(debit.id)
   const prior=op&&(await t.get(op)).data()
   const now=clock()
   if(isGift){
    const {kind,amount:n}=b
    if(prior){
     check(prior.uid===uid&&prior.kind===kind&&prior.amount===n,409)
     return {sent:true}
    }
    check(amount(a[kind]+n))
    a[kind]+=n
    a.issued++
    const item={kind,amount:n,at:now}
    t.set(ref,a)
    t.create(op,{...item,uid})
    t.create(ref.collection('inbox').doc(String(a.issued)),item)
    return {sent:true}
   }
   let notice=null,weekly=0,entry,score,dirty=false
   const accepted=[],rejected=[]
   if(sync){
    // Prior builds stored only a cumulative earned amount. This release has
    // exactly one catalog lesson, so existing earned credit identifies it.
    const credit={...(a.completed||{})}
    if(!a.completed&&a.earned>0)credit['test-u1-l1']=a.earned
    const s=(await t.get(root.collection('ranks').doc(uid))).data()?.enrollment
    for(const [i,e] of events.entries()){
      if(!validated[i]){rejected.push(e.key);continue}
      accepted.push(e.key)
      const replay=Object.hasOwn(credit,e.id)
      record(a,e,replay?0:10,period(now))
      dirty=true
      if(replay)continue
      const xp=10
      credit[e.id]=xp
      a.earned+=xp;a.xp+=xp;dirty=true
      if(s && !user.leaderboardExcluded && s.ticket===e.ticket && s.w===monday(now))weekly+=xp
    }
    if(dirty)a.completed=credit
    if(weekly){
      entry=member(root,s,uid)
      const r=(await t.get(entry)).data()
      const scoredAt=clock()
      if(r&&monday(scoredAt)===s.w){
        score={xp:r.xp+weekly,scoredAt}
        t.update(entry,score)
      }
    }
   }else{
    if(b.claim!==undefined){
      check(!debit)
      dirty=claim(a,b.claim,now)
    }
    if(debit&&prior?.debit)check(prior.debit.gems===debit.gems&&prior.debit.hearts===debit.hearts&&prior.debit.refill===!!debit.refill,409)
    if(debit&&!prior){
      if(debit.refill)check(debit.hearts===0&&debit.gems===Math.min(30,a.gems),409)
      // Only subtract server funds. A stale local balance cannot authorize a purchase.
      check(a.gems>=debit.gems,409)
      a.gems-=debit.gems;a.hearts=Math.max(0,a.hearts-debit.hearts)
      dirty=true
    }
    if(b.ack===a.seen+1&&b.ack<=a.issued){a.seen++;dirty=true}
    if(b.notify&&a.seen<a.issued){
      const doc=await t.get(ref.collection('inbox').doc(String(a.seen+1)))
      check(doc.exists,503)
      notice={...doc.data(),sequence:a.seen+1}
    }
    if(debit&&!prior)t.create(op,{at:now,debit:{gems:debit.gems,hearts:debit.hearts,refill:!!debit.refill}})
   }
   check(amount(a.xp))
   if(dirty)t.set(ref,a)
   return sync?{xp:a.xp,earned:a.earned,accepted,rejected,weekly:score?.xp}:
    {ownedCosmetics:a.ownedCosmetics,claims:Object.values(a.tasks?.paid||{}),gems:a.gems,hearts:a.hearts,xp:a.xp,earned:a.earned,notice}
  })
 }
 return {update}
}
async function send(auth,db,b){
 check(typeof b.email==='string'&&b.email.length<=254)
 const user=await auth.getUserByEmail(b.email.trim().toLowerCase()).catch(e=>{
  if(['auth/user-not-found','auth/invalid-email'].includes(e.code))check(false,404)
  throw e
 })
 check(user.emailVerified&&!user.disabled&&user.providerData.some(p=>p.providerId==='google.com'&&p.email?.toLowerCase()===user.email.toLowerCase()),404)
 return rewards(db).update(user,b,true)
}
module.exports={rewards,send}
