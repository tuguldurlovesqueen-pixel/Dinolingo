// Invoked only after Firebase Admin verifies the ID token and checks revocation.
const {createHash}=require('node:crypto')
const slayer='butter_chicken_slayer'
const ordinary={badges:[],themes:[],backgrounds:[]}
// Exclusive, unique account grants. Never part of the transferable/purchasable inventory.
const grants=new Map([
 ['556313c10defc77c5998ff93258f083a79ffa97eda37199889b069ab43aa0675',
  {pin:'DINOLINGO_OWNER_UID',badges:['developer','angel',slayer],themes:['angel','crimson-butterfly',slayer],backgrounds:['angel-exclusive']}],
 ['4cbda195c72244a43cabcc538a5a6d70063ebfea5855112b07ab06869f47c2d9',
  {pin:'DINOLINGO_ANGEL_UID',badges:['angel'],themes:['angel'],backgrounds:['angel-exclusive']}],
 ['d2f009b5615c8219067a930eeb9835a2982b2ac2db6a46750b909eea49182221',
  {pin:'DINOLINGO_SLAYER_UID',autoSlayer:true,badges:[slayer],themes:[slayer],backgrounds:[]}]
])
const normalize=value=>typeof value==='string'?value.trim().toLowerCase():''
async function rights(token,auth){
 const email=normalize(token?.email)
 const grant=email&&grants.get(createHash('sha256').update(email).digest('hex'))
 if(!grant||token.email_verified!==true||token.firebase?.sign_in_provider!=='google.com'||
    token.firebase.tenant||!token.uid||process.env[grant.pin]&&process.env[grant.pin]!==token.uid)return ordinary
 const record=await auth.getUser(token.uid)
 const identities=token.firebase.identities?.['google.com']
 if(record.uid!==token.uid||record.disabled||record.emailVerified!==true||normalize(record.email)!==email||
    !Array.isArray(identities)||!record.providerData?.some(p=>p.providerId==='google.com'&&p.uid&&
      normalize(p.email)===email&&identities.includes(p.uid)))return ordinary
 return grant
}
function check(ok){if(!ok)throw Object.assign(Error('Invalid appearance'),{status:403})}
function preferences(grant=ordinary,old={},body={}){
 const {badges,themes,backgrounds}=grant
 const gift=backgrounds.includes('angel-exclusive')
 // Developer access is opt-in. Only the original recipient gets Angel defaults.
 const first=gift&&!badges.includes('developer')&&!old.angelGiftInitialized
 // Saved in the same UID-scoped transaction as the badge and theme. The marker
 // records the initial choice only. It never confers access on subsequent loads.
 const firstSlayer=grant.autoSlayer&&old.slayerInitialized!==true
 const allowedThemes=['light','dark','system',...themes]
 const next={
  angelGiftInitialized:gift&&!badges.includes('developer'),
  badge:badges.includes(old.badge)?old.badge:badges[0]||null,
  theme:firstSlayer?slayer:first?'angel':allowedThemes.includes(old.theme)?old.theme:null,
  background:first?'angel-exclusive':backgrounds.includes(old.background)?old.background:null
 }
 if(grant.autoSlayer||old.slayerInitialized===true)next.slayerInitialized=true
 if(body.action==='customize'){
  check(Object.keys(body).length===3&&Object.hasOwn(body,'value'))
  if(body.field==='badge')check(badges.length>1&&badges.includes(body.value))
  else check(body.field==='theme'&&themes.length&&allowedThemes.includes(body.value))
  next[body.field]=body.value
 }
 if(body.action==='saveAvatar'&&Object.hasOwn(body,'background')){
  check(body.background===null||backgrounds.includes(body.background))
  next.background=body.background
 }
 return next
}
const visible=({badge,background})=>({badge,background})
module.exports={rights,preferences,visible,ordinary}
