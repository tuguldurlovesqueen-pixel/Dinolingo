// Server-only document under the existing deny-all competition rules.
let db,auth
function connect(){
  if(db)return
  const key=JSON.parse(process.env.DINOLINGO_ADMIN_JSON)
  if(key.project_id!=='dinolingo-e1d84')throw Error('Project mismatch')
  const {initializeApp,cert}=require('firebase-admin/app')
  const app=initializeApp({credential:cert(key),projectId:key.project_id},'maintenance')
  auth=require('firebase-admin/auth').getAuth(app)
  db=require('firebase-admin/firestore').getFirestore(app)
}
function check(ok,status=400){
  if(!ok)throw Object.assign(Error('Invalid settings'),{status})
}
function decode(doc){
  if(!doc.exists)return {enabled:true,emails:[],version:0}
  const {enabled,emails,version}=doc.data()
  check(typeof enabled==='boolean'&&Array.isArray(emails)&&emails.every(x=>typeof x==='string')&&Number.isSafeInteger(version),503)
  return {enabled,emails,version}
}
function change(state,body){
  check(body.version===state.version,409)
  let {enabled,emails}=state
  if(body.action==='switch'){
    check(typeof body.enabled==='boolean')
    enabled=body.enabled
  }else{
    check(['add','remove'].includes(body.action)&&typeof body.email==='string')
    const email=body.email.trim().toLowerCase()
    check(email.length<=254&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email))
    emails=body.action==='add'?[...new Set([...emails,email])]:emails.filter(x=>x!==email)
    check(emails.length<=100)
  }
  return {enabled,emails,version:state.version+1}
}
let cached,expires=0,inFlight
async function settings(fresh=false){
  connect()
  if(!fresh&&Date.now()<expires)return cached
  if(!fresh&&inFlight)return inFlight
  const query=db.doc('competition/maintenance').get().then(doc=>{
    const value=decode(doc)
    if(!cached||value.version>=cached.version){
      cached=value;expires=Date.now()+25000
    }
    return value
  })
  if(fresh)return query
  inFlight=query.finally(()=>{inFlight=null})
  return inFlight
}
// Weekly writes always check live settings. Identity comes from verifyIdToken.
async function allowed(user,fresh){
  const state=await settings(fresh)
  if(!state.enabled)return true
  if(!user?.email_verified||!user.email)return false
  const email=user.email.toLowerCase()
  if(state.emails.includes(email))return true
  const owner=require('node:crypto').createHash('sha256').update(email).digest('hex')
  return owner==='556313c10defc77c5998ff93258f083a79ffa97eda37199889b069ab43aa0675' &&
    (!process.env.DINOLINGO_OWNER_UID||user.uid===process.env.DINOLINGO_OWNER_UID)
}
async function manage(body){
  connect()
  const ref=db.doc('competition/maintenance')
  if(body.action==='settings')return decode(await ref.get())
  const result=await db.runTransaction(async tx=>{
    const next=change(decode(await tx.get(ref)),body)
    tx.set(ref,next)
    return next
  })
  cached=result;expires=Date.now()+25000
  return result
}
async function access(header){
  const {enabled,emails}=await settings()
  if(!enabled)return {allowed:true}
  if(!header||!emails.length)return {allowed:false}
  check(/^Bearer [\w.-]+$/.test(header),401)
  const c=await auth.verifyIdToken(header.slice(7),true).catch(()=>null)
  return {allowed:!!(c?.email_verified===true&&c.firebase?.sign_in_provider==='google.com'&&
    !c.firebase.tenant&&c.firebase.identities?.['google.com']?.length&&emails.includes(c.email?.toLowerCase()))}
}
module.exports={allowed,access,manage,change,decode}
module.exports.gift=b=>{connect();return require('./rewards').send(auth,db,b)}
