const {monday,WEEK,service,profile,zone}=require('./competition')
const {course}=require('./course')
const validId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
const amount=x=>Number.isSafeInteger(x)&&x>=0
function check(ok,status=400){if(!ok)throw Object.assign(Error('Invalid reward request'),{status})}
const empty=()=>({xp:0,earned:0,gems:0,hearts:0,issued:0,seen:0})
function rewards(db,clock=Date.now){
 const root=db.doc('competition/state'),accounts=root.collection('balances')
 async function board(user){
  const snapshot=await accounts.orderBy('xp','desc').get()
  return {rows:snapshot.docs.map((d,i)=>{
   const {name,avatar,xp}=d.data()
   return {name,avatar,xp,rank:i+1,me:d.id===user?.uid}
  })}
 }
 async function update(user,b,isGift=false){
  const uid=user.uid
  check(typeof uid==='string'&&/^[\w-]{1,128}$/.test(uid),403)
  const ref=accounts.doc(uid)
  const identity=profile({uid,name:user.name||user.displayName,picture:user.picture||user.photoURL})
  let earned=0,finished=0
  if(isGift){
   check(validId(b.id)&&['hearts','gems','xp'].includes(b.kind)&&amount(b.amount)&&b.amount>0)
  }else{
   check(Array.isArray(b.lessons)&&b.lessons.length<=course().size)
   const ids=new Set()
   for(const l of b.lessons){
    check(course().has(l.id)&&!ids.has(l.id)&&[10,20].includes(l.xp)&&Number.isFinite(Date.parse(l.at)))
    ids.add(l.id);earned+=l.xp;finished=Math.max(finished,Date.parse(l.at))
   }
   if(b.debit)check(validId(b.debit.id)&&amount(b.debit.gems)&&amount(b.debit.hearts))
  }
  if((isGift&&b.kind==='xp')||earned)await service(db,clock).advance()
  return db.runTransaction(async t=>{
   const old=(await t.get(ref)).data()
   const a={...(old||empty()),...identity}
   const op=isGift?root.collection('gifts').doc(b.id):b.debit&&ref.collection('debits').doc(b.debit.id)
   const prior=op&&(await t.get(op)).data()
   let notice=null,weekly=0
   const now=clock(),w=monday(now)
   if(isGift){
    const {kind,amount:n}=b
    if(prior){
     check(prior.uid===uid&&prior.kind===kind&&prior.amount===n,409)
     return {sent:true}
    }
    check(amount(a[kind]+n))
    a[kind]+=n
    a.issued++
    if(kind==='xp')weekly=n
   }else{
    if(earned>a.earned){
     const delta=earned-a.earned
     a.earned=earned;a.xp+=delta
     if(finished>=w&&finished<w+WEEK)weekly=delta
    }
    if(op&&!prior)for(const k of ['gems','hearts'])a[k]=Math.max(0,a[k]-b.debit[k])
    if(b.notify&&a.seen<a.issued){
     const doc=await t.get(ref.collection('inbox').doc(String(++a.seen)))
     notice=doc.data();check(notice,503)
    }
   }
   check(amount(a.xp))
   if(weekly){
    const state=(await t.get(root)).data()
    check(state?.w===w&&!state.closing,503)
    const member=root.collection('members').doc(uid)
    const entry=root.collection('weeks').doc(String(w)).collection('entries').doc(uid)
    const m=(await t.get(member)).data(),r=(await t.get(entry)).data()
    const tier=m?.tier||0,day=zone.format(now)
    if(!m)t.create(member,{tier,missed:0,due:w})
    t.set(entry,{...identity,tier,time:now,xp:(r?.xp||0)+weekly,day,daily:(r?.day===day?r.daily:0)+weekly},{merge:true})
   }
   if(JSON.stringify(old)!==JSON.stringify(a))t.set(ref,a)
   if(isGift){
    const item={kind:b.kind,amount:b.amount,at:now}
    t.create(op,{...item,uid})
    t.create(ref.collection('inbox').doc(String(a.issued)),item)
    return {sent:true}
   }
   if(op&&!prior)t.create(op,{at:now})
   return {gems:a.gems,hearts:a.hearts,xp:a.xp,notice}
  })
 }
 return {board,update}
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
