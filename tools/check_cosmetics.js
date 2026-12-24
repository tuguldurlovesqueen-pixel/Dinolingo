// Local only. Start a disposable emulator with leaderboard.rules inside
// service cloud.firestore { match /databases/{database}/documents { ... } }.
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {limits,item,unpaid,version,read}=require('../avatar-v1')
const {purchase}=require('../lib/cosmetics')
const {service}=require('../lib/competition')
const {rewards}=require('../lib/rewards')
const {course}=require('../lib/course')

const start=[10,5,1,36,0,25,7,1,0,0,0,0,0,0,0,8,20,0,0]
assert.deepEqual(unpaid(start,new Set()),[])
const fees={hair:50,beard:30,frames:50,hat:70,shirt:60,extra:80,bg:30,nose:30,ear:30}
const starters=new Set('hair:0 hair:1 hair:2 hair:3 hair:25 hair:33 frames:0 frames:1 beard:0 ear:0 nose:0 hat:0 extra:0 shirt:0 shirt:1 bg:0 bg:3 bg:6 bg:9 bg:13 bg:20'.split(' '))
const ids=new Set()
for(const [slot,key] of Object.keys(limits).entries()){
 for(let i=0;i<limits[key];i++){
  const p=start.slice()
  p[slot]=i
  const x=item(key+':'+i)
  if(!fees[key]){
   assert(!x)
   assert.equal(unpaid(p,new Set()).length,0)
   continue
  }
  assert(x&&x.slot===slot&&x.value===i&&!ids.has(x.id))
  ids.add(x.id)
  assert.equal(x.price,starters.has(x.id)?0:fees[key])
  assert.equal(unpaid(p,new Set()).length,x.price?1:0)
  assert.equal(unpaid(p,new Set([x.id])).length,0)
 }
}
console.log('Catalog',ids.size,'IDs')
const host=process.env.FIRESTORE_EMULATOR_HOST
if(!host){console.log('Skipping emulator checks. Set FIRESTORE_EMULATOR_HOST.');process.exit(0)}
assert(/^127\.0\.0\.1:\d+$/.test(host))
const projectId='demo-dino'
const db=new (require('@google-cloud/firestore').Firestore)({projectId})
const league=service(db)
const now=Date.UTC(2026,4,10)
const wallet=rewards(db,()=>now)
const uid=randomUUID(),user={uid}
const ref=db.doc('competition/state/balances/'+uid)
const portrait=db.doc('competition/state/avatars/'+uid)
const get=async()=> (await ref.get()).data()
const request=(itemId,extra={})=>purchase(db,uid,{action:'purchase',itemId,catalogVersion:version,...extra})
const save=look=>league.request(user,{action:'saveAvatar',look})
const load=()=>league.request(user,{action:'avatar'})
const gift=amount=>wallet.update(user,{id:randomUUID(),kind:'gems',amount},true)
async function main(){
 const req={method:'POST',headers:{'content-type':'application/json'},body:{action:'purchase'}}
 let status
 await require('../api/weekly')(req,{setHeader(){},status(n){status=n;return this},end(){}})
 assert.equal(status,401)
 const legacy={v:2,p:start.slice()}
 legacy.p[5]=17
 await portrait.set(legacy)
 await gift(50)
 const forged={v:2,p:start.slice()}
 forged.p[5]=19
 await assert.rejects(save(forged),{status:403})
 await assert.rejects(league.request(null,{action:'avatar'}),{status:403})
 await Promise.all([load(),load()])
 assert.deepEqual((await get()).ownedCosmetics,['hair:17'])
 assert.deepEqual((await load()).look,legacy)
 await save({v:2,p:start})
 assert.deepEqual((await load()).ownedCosmetics,['hair:17'])
 await assert.rejects(save({v:2,p:[...start,1]}),{status:400})
 await assert.rejects(save({v:2,p:start.map((v,i)=>i===7?30:v)}),{status:400})
 const v1={v:1,p:'000040000000000'}
 assert(unpaid(read(v1),new Set()).length)
 await assert.rejects(save(v1),{status:403})
 for(const extra of [{uid:'another'},{price:0},{ownedCosmetics:['hair:19']},{gems:100}])
  await assert.rejects(request('hair:19',extra),{status:400})
 await assert.rejects(request('hair:19',{catalogVersion:'old'}),{status:412})
 for(const bad of ['hair:25','frames:71','__proto__',null])await assert.rejects(request(bad),{status:400})
 assert.equal((await request('hat:5')).owned,false)
 assert.equal((await get()).gems,50)
 await Promise.all([request('hair:19'),request('hair:19'),request('hair:19')])
 assert.equal((await request('hair:19')).gems,0)
 await save(forged)
 assert.deepEqual((await load()).look,forged)
 await gift(80)
 const race=await Promise.all([request('extra:1'),request('extra:2')])
 assert.equal(race.filter(r=>r.owned).length,1)
 assert.equal((await get()).gems,0)
 await gift(200)
 const id='test-u1-l1'
 const answers=course().get(id).questions.map(q=>{
  if(q.correct_pairs)return Object.fromEntries(q.correct_pairs.map(p=>[p.left_id,p.right_id]))
  if(q.correct_categories)return Object.fromEntries(q.correct_categories.map(p=>[p.item_id,p.category_id]))
  return q.correct_option_ids||q.correct_order||q.accepted_answers[0]
 })
 const earn=()=>wallet.update(user,{action:'wallet',claim:'precision-2026-05-10'})
 await assert.rejects(earn(),{status:409})
 await wallet.update(user,{action:'sync',events:[{id,answers,firstAnswers:answers,key:randomUUID()}]})
 await Promise.all([request('ear:1'),request('frames:5'),gift(27),earn()])
 await earn()
 assert.equal((await get()).gems,162)
 await Promise.all([request('shirt:3'),wallet.update(user,{action:'wallet',debit:{id:randomUUID(),refill:true,gems:30,hearts:0}})])
 const a=await get()
 assert.equal(a.gems,72)
 assert.equal(new Set(a.ownedCosmetics).size,6)
 for(const path of [ref.path,portrait.path]){
  const url='http://'+host+'/v1/projects/'+projectId+'/databases/(default)/documents/'+path
  for(const method of ['GET','PATCH']){
   const r=await fetch(url,{method,headers:{'Content-Type':'application/json'},body:method==='GET'?undefined:'{"fields":{"gems":{"integerValue":"999"}}}'})
   assert.equal(r.status,403)
  }
 }
 assert.equal((await get()).gems,72)
 console.log('OK rules, migration, avatar validation, races, retries, earnings, gift and refill')
}
main().finally(()=>db.terminate())
