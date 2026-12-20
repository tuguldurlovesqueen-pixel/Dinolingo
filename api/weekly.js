const {initializeApp,cert}=require('firebase-admin/app')
const {getAuth}=require('firebase-admin/auth')
const {getFirestore}=require('firebase-admin/firestore')
const {service}=require('../lib/competition')
let app,league
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store')
  try{
    const header=req.headers.authorization
    const cron=req.method==='GET'
    if(cron){
      const secret=process.env.CRON_SECRET?.trim()
      if(!secret||/\s/.test(secret))return res.status(503).json({error:'cron_configuration'})
      const token=req.headers['x-cron-secret']??header?.match(/^Bearer +([^ ]+)$/i)?.[1]
      if(typeof token!=='string'||!token.trim())return res.status(401).end()
      const {timingSafeEqual,createHash}=require('node:crypto')
      const digest=v=>createHash('sha256').update(v).digest()
      if(!timingSafeEqual(digest(token.trim()),digest(secret)))return res.status(403).end()
    }
    if(!cron&&(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')))
      return res.status(405).end()
    if(!cron&&!['view','join','sync','avatar','saveAvatar'].includes(req.body?.action))return res.status(403).json({error:"read_only"})
    if(!app){
      const key=JSON.parse(process.env.DINOLINGO_ADMIN_JSON)
      if(key.project_id!=='dinolingo-e1d84')throw Error('Project mismatch')
      app=initializeApp({credential:cert(key),projectId:key.project_id},'weekly')
      league=service(getFirestore(app))
    }
    if(cron){await league.advance();return res.json({ok:true})}
    let user
    if(header){
      try{user=await getAuth(app).verifyIdToken(header.replace(/^Bearer /,''),true)}
      catch{return res.status(401).end()}
      if(!user.email_verified||user.firebase?.sign_in_provider!=='google.com'||!user.firebase.identities?.['google.com']?.length||
        user.firebase.tenant||!/^[\w-]{1,128}$/.test(user.uid))return res.status(403).end()
    }
    if(!req.body||JSON.stringify(req.body).length>4096)return res.status(400).end()
    if(['avatar','saveAvatar'].includes(req.body.action)){
      if(!user)return res.status(401).end()
      return res.json(await league.request(user,req.body))
    }
    const rewards=require('../lib/rewards').rewards(getFirestore(app))
    await league.advance()
    if(req.body.action==='sync'){
      if(!user)return res.status(401).end()
      return res.json(await rewards.update(user,req.body))
    }
    res.json(await league.request(user,req.body))
  }catch(e){
    if(!e.status)console.error('Weekly operation failed',e.code||e.name)
    res.status(e.status||503).json({error:'unavailable'})
  }
}
