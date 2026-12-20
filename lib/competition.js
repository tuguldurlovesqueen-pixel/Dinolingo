const {valid}=require('../avatar-v1')
const appearance=a=>valid(a)?a:null
const DAY=86400000,WEEK=7*DAY
const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ulaanbaatar',year:'numeric',month:'2-digit',day:'2-digit'})
function monday(now){
  const date=new Date(zone.format(now)+'T00:00:00Z')
  return +date-((date.getUTCDay()+6)%7)*DAY-8*3600000
}
function check(ok,status=409){if(!ok)throw Object.assign(Error('Invalid request'),{status})}
function profile(u){
  const name=String(u.name||'').normalize('NFKC').trim()
  return {name:/^[\p{L}\p{M} .'-]{1,40}$/u.test(name)&&!name.includes(u.uid)?name:'Суралцагч',
    avatar:/^https:\/\/lh[0-9]\.googleusercontent\.com\/[\w/=-]{1,400}$/.test(u.picture)&&!u.picture.includes(u.uid)?u.picture:''}
}
const prizes=[[30,2,150],[20,1,100],[10,1,75]]
function standings(list){
 const n=list.filter(r=>r.xp>0).length
 return list.sort((a,b)=>b.xp-a.xp||a.joinedAt-b.joinedAt||a.id.localeCompare(b.id)).map((row,i)=>{
  const prize=n>=3&&prizes[i]
  return {...row,rank:i+1,amount:prize?Math.min(prize[2],prize[0]+n*prize[1]):0}
 })
}
// A row exists only after an explicit join. Never copy a prior week's enrollment.
function service(db,clock=Date.now){
 const root=db.doc('competition/state'),entries=root.collection('current')
 const marker=db.doc('competition/weeklyPayout')
 let nextSweep=0,settledBefore=0
 // Commit all credits and one rolling cutoff atomically, before any row can be recycled.
 async function settle(w){
  if(settledBefore>=w)return
  await db.runTransaction(async t=>{
   const cutoff=(await t.get(marker)).data()?.before||0
   if(cutoff>=w)return
   const expired=await t.get(entries.where('w','<',w))
   const weeks=new Map()
   for(const d of expired.docs){
    const row=d.data()
    if(row.w<cutoff)continue
    if(!weeks.has(row.w))weeks.set(row.w,[])
    weeks.get(row.w).push({...row,id:d.id})
   }
   const payouts=[]
   for(const rows of weeks.values()){
    for(const {id,rank,amount} of standings(rows).slice(0,3)){
     if(!amount)continue
     const ref=root.collection('balances').doc(id)
     const balance=(await t.get(ref)).data()||{gems:0,xp:0,earned:0,hearts:0,issued:0,seen:0}
     check(Number.isSafeInteger(balance.gems+amount),503)
     payouts.push({ref,balance,rank,amount})
    }
   }
   for(const {ref,balance,rank,amount} of payouts){
    const issued=balance.issued+1
    t.set(ref,{...balance,gems:balance.gems+amount,issued})
    t.create(ref.collection('inbox').doc(String(issued)),{kind:'gems',amount,rank,source:'weekly'})
   }
   t.set(marker,{before:w})
  })
  settledBefore=Math.max(settledBefore,w)
 }
 async function advance(){
  const now=clock(),w=monday(now)
  await settle(w)
  if(now<nextSweep)return
  nextSweep=Math.min(w+WEEK,now+3600000)
  // Bounded cleanup. A concurrent join rewrites the row, so use update-time guards.
  try{
   const expired=await entries.where('w','<',w).limit(100).get()
   if(expired.docs.length){
    const batch=db.batch()
    for(const d of expired.docs)batch.delete(d.ref,{lastUpdateTime:d.updateTime})
    await batch.commit()
    if(expired.docs.length===100)nextSweep=now+5000
   }
   // Drain retired leaderboard data from the previous release only.
   const legacy=await root.collection('weeks').where('start','<',w).limit(1).get()
   const week=legacy.docs[0]?.ref
   if(week){
    nextSweep=now+5000
    for(const name of ['entries','results']){
     const page=await week.collection(name).limit(100).get()
     if(page.docs.length){
      const batch=db.batch()
      for(const d of page.docs)batch.delete(d.ref)
      await batch.commit()
      return
     }
    }
    await week.delete()
   }
   const members=await root.collection('members').where('due','<=',w).limit(100).get()
   if(members.docs.length){
    const batch=db.batch()
    // Only retired standing documents. Subcollections (e.g. earned chests) remain intact.
    for(const d of members.docs)batch.delete(d.ref)
    await batch.commit()
    if(members.docs.length===100)nextSweep=now+5000
   }
  }catch(e){nextSweep=now+60000;console.warn('Standings cleanup deferred',e.code||e.name)}
 }
 const portraits=root.collection('avatars')
 async function request(user,b){
  if(b.action==='avatar'||b.action==='saveAvatar'){
   check(user?.uid,403)
   const ref=portraits.doc(user.uid)
   if(b.action==='avatar')return {look:appearance((await ref.get()).data())}
   check(Object.keys(b).length===2 && valid(b.look),400)
   const row=entries.doc(user.uid)
   // Serialize with join and scoring. Editing never creates a leaderboard row.
   await db.runTransaction(async t=>{
    const entry=(await t.get(row)).data()
    t.set(ref,b.look)
    if(entry?.w===monday(clock()))t.update(row,{look:b.look,avatar:''})
   })
   return {look:b.look}
  }
  if(b.action==='join'){
   check(user?.uid,403)
   check(b.w===monday(clock()))
   await settle(b.w)
   const ref=entries.doc(user.uid)
   return db.runTransaction(async t=>{
    const old=(await t.get(ref)).data(),now=clock(),w=monday(now)
    check(b.w===w)
    if(old?.w!==w){
     const look=appearance((await t.get(portraits.doc(user.uid))).data())
     const identity=profile(user)
     if(look)identity.avatar=''
     t.set(ref,{...identity,look,w,joinedAt:now,xp:0,daily:0,day:zone.format(now)})
    }
    return {joined:true,w}
   })
  }
  check(b.action==='view',403)
  const now=clock(),w=monday(now)
  const snap=await entries.where('w','==',w).get()
  const list=snap.docs.map(d=>({...d.data(),id:d.id}))
  const mine=list.find(r=>r.id===user?.uid)
  const rows=standings(list).map(({id,name,avatar,look,xp,rank,amount})=>({name,avatar,look:appearance(look),xp,rank,amount,me:id===user?.uid}))
  return {now,w,end:w+WEEK,joined:!!mine,xp:mine?.xp||0,today:mine?.day===zone.format(now)?mine.daily:0,rows}
 }
 return {advance,request}
}
module.exports={service,monday,WEEK,profile,zone}
