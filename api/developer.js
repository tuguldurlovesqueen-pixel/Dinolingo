// Owner actions require the verified Google identity. Gifts use Admin on the server.
const {verify,createHash}=require('node:crypto');
const project='dinolingo-e1d84', ownerHash='556313c10defc77c5998ff93258f083a79ffa97eda37199889b069ab43aa0675';
const assert=(ok,status=403)=>{if(!ok)throw Object.assign(Error(),{status})};
let certs,until=0;
async function identity(token){
 const parts=token.split('.');
 assert(parts.length===3&&token.length<12000,401);
 const decode=s=>JSON.parse(Buffer.from(s,'base64url').toString());
 let h,c;
 try{h=decode(parts[0]);c=decode(parts[1])}catch{assert(false,401)}
 const now=Date.now()/1000;
 assert(h?.alg==='RS256'&&typeof h.kid==='string'&&c?.aud===project&&c.iss==='https://securetoken.google.com/'+project);
 assert([c.iat,c.exp,c.auth_time].every(Number.isInteger)&&c.exp>now&&c.iat<=now&&c.auth_time<=now);
 assert(typeof c.sub==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(c.sub)&&!c.firebase?.tenant);
 const owner=c.email?.toLowerCase();
 assert(typeof owner==='string'&&createHash('sha256').update(owner).digest('hex')===ownerHash);
 assert(c.firebase?.sign_in_provider==='google.com'&&c.email_verified===true);
 if(process.env.DINOLINGO_OWNER_UID)assert(c.sub===process.env.DINOLINGO_OWNER_UID);
 if(now>=until){
  const response=await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',{signal:AbortSignal.timeout(5000)});
  assert(response.ok,503);certs=await response.json();
  until=now+Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||60);
 }
 assert(Object.hasOwn(certs,h.kid)&&verify('RSA-SHA256',Buffer.from(parts[0]+'.'+parts[1]),certs[h.kid],Buffer.from(parts[2],'base64url')),401);
 const lookup=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyD5d5tW_CR2l1nO8_X4Kn4NqyHTt-0p2Dg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(5000)});
 assert(lookup.ok,lookup.status>=500?503:403);
 const u=(await lookup.json()).users?.[0];
 assert(u&&u.localId===c.sub&&!u.disabled&&u.emailVerified===true&&u.email?.toLowerCase()===owner&&Number(u.validSince||0)<=c.auth_time);
 assert(u.providerUserInfo?.some(p=>p.providerId==='google.com'&&p.email?.toLowerCase()===owner&&c.firebase.identities?.['google.com']?.includes(p.rawId||p.federatedId)));
 return c;
}
module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 try{
  assert(req.method==='POST',405);
  const bearer=req.headers.authorization||'';
  if(req.body?.action==='access')return res.status(200).json(await require('../lib/maintenance').access(bearer));
  assert(/^Bearer [\w.-]+$/.test(bearer),401);
  const c=await identity(bearer.slice(7)),b=req.body;
  if(b?.action==='verify')return res.status(200).json({uid:c.sub,expires:c.exp});
  if(b?.action==='gift')return res.status(200).json({uid:c.sub,settings:await require('../lib/maintenance').gift(b)});
  if(['settings','switch','add','remove'].includes(b?.action))return res.status(200).json({uid:c.sub,settings:await require('../lib/maintenance').manage(b)});
  return res.status(403).json({error:"preview_only"});
 }catch(e){res.status(e.status||503).json({error:'denied'})}
};
