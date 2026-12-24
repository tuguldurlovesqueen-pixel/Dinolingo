const {initializeApp,cert}=require('firebase-admin/app')
const {getAuth}=require('firebase-admin/auth')
const {getFirestore}=require('firebase-admin/firestore')
const {service}=require('../lib/competition')
let app,league
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store')
  try{
    const header=req.headers.authorization
    const board=req.method==='GET'&&req.query?.action==='view'
    const cron=req.method==='GET'&&!board
    if(board&&header)return res.status(400).end()
    if(cron){
      const secret=process.env.CRON_SECRET?.trim()
      if(!secret||/\s/.test(secret))return res.status(503).json({error:'cron_configuration'})
      const token=req.headers['x-cron-secret']??header?.match(/^Bearer +([^ ]+)$/i)?.[1]
      if(typeof token!=='string'||!token.trim())return res.status(401).end()
      const {timingSafeEqual,createHash}=require('node:crypto')
      const digest=v=>createHash('sha256').update(v).digest()
      if(!timingSafeEqual(digest(token.trim()),digest(secret)))return res.status(403).end()
    }
    if(!cron&&!board&&(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json')))
      return res.status(405).end()
    if(!cron&&!board&&!['view','status','join','wallet','sync','avatar','saveAvatar','customize','purchase'].includes(req.body?.action))return res.status(403).json({error:"read_only"})
    if(!cron&&!board&&!header&&req.body.action!=='view')return res.status(401).end()
    if(!app){
      const key=JSON.parse(process.env.DINOLINGO_ADMIN_JSON)
      if(key.project_id!=='dinolingo-e1d84')throw Error('Project mismatch')
      app=initializeApp({credential:cert(key),projectId:key.project_id},'weekly')
      league=service(getFirestore(app))
    }
    if(cron){await league.advance(true);return res.json({ok:true})}
    let user
    if(header){
      try{user=await getAuth(app).verifyIdToken(header.replace(/^Bearer /,''),true)}
      catch{return res.status(401).end()}
      if(!user.email_verified||user.firebase?.sign_in_provider!=='google.com'||!user.firebase.identities?.['google.com']?.length||
        user.firebase.tenant||!/^[\w-]{1,128}$/.test(user.uid))return res.status(403).end()
    }
    const body=board?{action:'view',tier:Number(req.query.tier),group:Number(req.query.group)}:req.body
    if(!body||JSON.stringify(body).length>65536)return res.status(400).end()
    if(!user&&body.action!=='view')return res.status(401).end()
    const write=['avatar','purchase','join','sync','wallet','saveAvatar','customize'].includes(body.action)
    if(!await require('../lib/maintenance').allowed(user,write))return res.status(403).end()
    if(body.action==='purchase')return res.json(await require('../lib/cosmetics').purchase(getFirestore(app),user.uid,body))
    if(['wallet','view','status','join'].includes(body.action))await league.advance()
    if(body.action==='wallet'||body.action==='sync'){
      const rewards=require('../lib/rewards').rewards(getFirestore(app))
      const status=body.action==='wallet'&&body.status?await league.request(user,{action:'status'}):null
      return res.json({...await rewards.update(user,body),status})
    }
    if(['avatar','saveAvatar','customize','join'].includes(body.action))
      user.appearanceGrant=await require('../lib/appearance').rights(user,getAuth(app))
    const result=await league.request(user,body)
    if(board&&!result.stale){
      const ttl=Math.floor((Math.min(result.at+180000,result.end)-Date.now())/1000)
      if(ttl>0){
        res.setHeader('Cache-Control','public, max-age=0, must-revalidate')
        res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage='+ttl)
      }
    }
    return res.json(result)
  }catch(e){
    if(!e.status)console.error('Weekly operation failed',e.code||e.name)
    res.status(e.status||503).json({error:'unavailable'})
  }
}
