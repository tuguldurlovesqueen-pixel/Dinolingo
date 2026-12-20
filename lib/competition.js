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
// A row exists only after an explicit join. Never copy a prior week's enrollment.
function service(db,clock=Date.now){
 const root=db.doc('competition/state'),entries=root.collection('current')
 let nextSweep=0
 async function advance(){
  const now=clock(),w=monday(now)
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
 async function request(user,b){
  if(b.action==='join'){
   check(user?.uid,403)
   const ref=entries.doc(user.uid)
   return db.runTransaction(async t=>{
    const old=(await t.get(ref)).data(),now=clock(),w=monday(now)
    check(b.w===w)
    if(old?.w!==w)t.set(ref,{...profile(user),w,joinedAt:now,xp:0,daily:0,day:zone.format(now)})
    return {joined:true,w}
   })
  }
  check(b.action==='view',403)
  const now=clock(),w=monday(now)
  const snap=await entries.where('w','==',w).get()
  const list=snap.docs.map(d=>({...d.data(),id:d.id}))
  list.sort((a,b)=>b.xp-a.xp||a.joinedAt-b.joinedAt||a.id.localeCompare(b.id))
  const mine=list.find(r=>r.id===user?.uid)
  const rows=list.map(({id,name,avatar,xp},i)=>({name,avatar,xp,rank:i+1,me:id===user?.uid}))
  return {now,w,end:w+WEEK,joined:!!mine,xp:mine?.xp||0,today:mine?.day===zone.format(now)?mine.daily:0,rows}
 }
 return {advance,request}
}
module.exports={service,monday,WEEK,profile,zone}
