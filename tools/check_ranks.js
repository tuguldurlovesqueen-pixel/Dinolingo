// Run only against a disposable local Firestore emulator.
const assert=require('node:assert/strict')
const {service,monday,WEEK}=require('../lib/competition')
const {tiers,classify,decay,outcome}=require('../lib/ranks')
const {course}=require('../lib/course')
const {rewards}=require('../lib/rewards')
const {randomUUID}=require('node:crypto')
const start=Date.parse('2026-06-07T16:00:00Z')
const list=n=>Array.from({length:n},(_,i)=>({xp:n-i,id:String(i),scoredAt:i}))
function rules(){
  assert.equal(monday(start-1),start-WEEK)
  assert.equal(monday(start),start)
  for(const [i,expected] of [[1,[10,30,0]],[2,[7,16,7]],[3,[5,10,5]],[4,[5,0,5]],[5,[0,1,4]]]){
    const counts=n=>[1,0,-1].map(m=>classify(i,list(n)).rows.filter(r=>r.move===m).length)
    assert.deepEqual(counts(tiers[i].capacity),expected)
    assert.deepEqual(counts(i===5?3:7),[null,[1,6,0],[1,5,1],[1,5,1],[3,0,4],[0,1,2]][i])
    assert.deepEqual(classify(i,list(tiers[i].capacity)).rows.slice(0,3).map(r=>r.gems),tiers[i].prizes)
    const rows=list(tiers[i].capacity)
    rows.slice(2).forEach(r=>r.xp=0)
    assert(classify(i,rows).rows.every(r=>!r.move&&!r.hearts&&!r.gems))
    rows[2].xp=1
    assert(classify(i,rows).rows.slice(3).every(r=>r.move<=0&&!r.hearts&&!r.gems))
  }
  assert.deepEqual(classify(1,list(20)).rows.slice(0,3).map(r=>r.gems),[20,15,10])
  assert.deepEqual(classify(1,list(20)).rows.slice(0,11).map(r=>r.hearts),[5,5,5,2,2,2,2,2,2,2,0])
  const ties=['b','a','c'].map(id=>({id,xp:10,scoredAt:id==='c'?1:2}))
  assert.deepEqual(classify(2,ties).rows.map(r=>r.id),['c','a','b'])
  const s={tier:5,lastActiveWeek:start,lastDecayWeek:start}
  const after=(n,p=s)=>decay(p,start+(n+1)*WEEK)
  assert.deepEqual([1,2,4,12].map(n=>after(n).tier),[5,4,3,1])
  assert.deepEqual(after(4,after(2)),after(4))
  const drop=outcome({...s,move:-1,xp:0},5,start+2*WEEK)
  assert.equal(after(2,drop).tier,4)
  assert.equal(after(4,drop).tier,3)
  assert.equal(after(3,outcome({move:0,xp:1},5,start+2*WEEK)).tier,5)
  console.log('OK tiers, prizes, tiebreaks, cutoff and decay')
}
rules()
if(!process.env.FIRESTORE_EMULATOR_HOST){
  console.log('Set FIRESTORE_EMULATOR_HOST=127.0.0.1:8791 for integration tests')
  process.exit(0)
}
assert(/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST))
const {Firestore,Query,DocumentReference,Transaction}=require('@google-cloud/firestore')
const db=new Firestore({projectId:'demo-dino-'+randomUUID().slice(0,8)})
const root=db.doc('competition/state')
let count
function track(proto,name,fn){
  const base=proto[name]
  proto[name]=async function(...args){
    const result=await base.apply(this,args)
    if(count)fn(result,this,args)
    return result
  }
}
track(Query.prototype,'get',(r,q)=>{count.reads+=Math.max(1,r.size);count.scans++})
track(DocumentReference.prototype,'get',()=>count.reads++)
track(Transaction.prototype,'get',r=>count.reads+=Math.max(1,r.size||1))
for(const name of ['set','create','update']) {
  const fn=Transaction.prototype[name]
  Transaction.prototype[name]=function(...args){if(count)count.writes++;return fn.apply(this,args)}
}
let now=start
const clock=()=>now
const league=service(db,clock), wallet=rewards(db,clock)
const user=i=>({uid:'learner_'+i,name:'Суралцагч'})
const join=(i,tier=1)=>league.request(user(i),{action:'join',tier,w:monday(now)})
const status=i=>league.request(user(i),{action:'status'})
const view=(group=1,tier=1)=>service(db,clock).request(null,{action:'view',tier,group})
const id='test-u1-l1'
const answers=course().get(id).questions.map(q=>{
  if(q.correct_pairs)return Object.fromEntries(q.correct_pairs.map(p=>[p.left_id,p.right_id]))
  if(q.correct_categories)return Object.fromEntries(q.correct_categories.map(p=>[p.item_id,p.category_id]))
  return q.correct_option_ids||q.correct_order||q.accepted_answers[0]
})
const score=(i,s,proof=answers)=>wallet.update(user(i),{action:'sync',events:[{id,key:randomUUID(),ticket:s?.enrollment.ticket,answers:proof,xp:9999}]})
async function main(){
  // Reproduce the original public read path against disposable old rows.
  const legacy=root.collection('current')
  for(const n of [40,100]){
    const batch=db.batch()
    for(let i=n===40?0:40;i<n;i++)batch.set(legacy.doc('old-'+i),{w:start-WEEK,xp:100-i,joinedAt:i})
    await batch.commit()
    count={reads:0,writes:0,scans:0}
    for(let i=0;i<n;i++)await legacy.where('w','==',start-WEEK).get()
    console.log(n,'old single table',count)
    assert.equal(count.reads,n*n)
    count=null
  }
  await root.collection('balances').doc('old-0').set({issued:1,gems:7,hearts:13,earned:10,xp:30,seen:0})
  await root.collection('balances').doc('old-0').collection('inbox').doc('1').set({kind:'gems',amount:7})
  for(let i=0;i<5;i++)await league.advance(true)
  const before=await wallet.update({uid:'old-0'},{action:'wallet',notify:true})
  assert.equal(before.notice.amount,7)
  assert.equal(before.hearts,13)
  assert.equal(before.gems,157)
  assert.equal(before.xp,30)
  const after=await wallet.update({uid:'old-0'},{action:'wallet',ack:1,notify:true})
  assert.equal(after.notice.amount,150)
  assert.equal((await wallet.update({uid:'old-0'},{action:'sync',events:[{id,answers,key:randomUUID()}]})).xp,30)
  console.log('OK migration, pending gifts and prior credit')
  await assert.rejects(join(0,5),{status:409})
  assert.equal((await view(1,4)).rows.length,0)
  assert.equal((await status(0)).enrollment,null)
  assert.equal((await score(0)).xp,10)
  assert.equal((await join(0)).xp,0)
  assert.equal((await score(0,await status(0))).weekly,undefined)
  for(let i=1;i<39;i++)await join(i)
  const joined=await Promise.all([39,40,39,41].map(i=>join(i)))
  assert.deepEqual(joined[0].enrollment,joined[2].enrollment)
  assert.equal((await view()).rows.length,40)
  assert.equal((await view(2)).rows.length,2)
  assert.equal((await score(1,await status(1),[])).rejected.length,1)
  const s=await status(1)
  const retry=await Promise.all([score(1,s),score(1,s)])
  assert(retry.every(r=>r.xp===10))
  assert.equal((await status(1)).xp,10)
  const look={v:2,p:Array(19).fill(0)}
  await league.request(user(1),{action:'saveAvatar',look})
  assert.deepEqual((await league.request(user(1),{action:'avatar'})).look,look)
  assert.equal((await view()).rows[0].xp,0)
  now+=180001
  const results=await Promise.all([view(),view(),view()])
  assert(results.some(r=>r.rows[0].xp===10))
  assert.deepEqual((await view()).rows[0].look,look)
  assert(!/learner_|"me"|ticket|@|email|joinedAt|wallet|issued|scoredAt/.test(JSON.stringify(results)))
  for(let i=42;i<100;i++)await join(i)
  for(const n of [40,100]){
    now+=180001
    count={reads:0,writes:0,scans:0}
    for(let i=0;i<n;i++)await view(1+Math.floor(i/40))
    console.log(n,'one burst across groups, no CDN',count)
    assert.equal(count.scans,Math.ceil(n/40))
    count=null
  }
  now+=180001
  const read=Query.prototype.get
  Query.prototype.get=async()=>{throw Error('mock transient failure')}
  const stale=await view()
  assert(stale.stale&&stale.rows.length===40)
  Query.prototype.get=read
  assert((await view()).stale)
  now+=31000
  assert.equal((await view()).stale,false)
  const beforeJoin=await join(110)
  assert.equal((await score(110,null)).weekly,undefined)
  assert.equal((await status(110)).xp,0)
  assert(beforeJoin.enrollment.ticket)
  for(let i=101;i<=105;i++){
    await root.collection('ranks').doc(user(i).uid).set({tier:5,lastActiveWeek:start-WEEK,lastDecayWeek:start-WEEK})
    const s=await join(i,5)
    now+=100
    if(i<=103)await score(i,s)
  }
  const late=await status(104)
  const gift={kind:'xp',id:randomUUID(),amount:400}
  await wallet.update(user(105),gift,true)
  assert.equal((await status(105)).xp,0)
  now=start+WEEK
  assert.equal((await score(104,late)).weekly,undefined)
  const [champion]=await Promise.all([status(101),status(102)])
  assert.equal(champion.enrollment,null)
  assert.equal(champion.result.gems,100)
  assert.equal((await status(104)).tier,4)
  assert.equal((await status(104)).result.xp,0)
  await league.advance(true)
  await league.advance(true)
  const get=ack=>wallet.update(user(101),{action:'wallet',notify:true,ack})
  const prize=await get()
  assert.equal(prize.gems,100);assert.equal(prize.hearts,10)
  assert.equal(prize.notice.sequence,1)
  assert.equal((await get(1)).notice,null)
  assert.equal((await get(1)).hearts,10)
  assert.equal((await join(101,5)).xp,0)
  const debit={id:randomUUID(),gems:30,hearts:0,refill:true}
  await assert.rejects(wallet.update(user(101),{action:'wallet',debit:{...debit,gems:0}}),{status:409})
  for(let i=0;i<2;i++)assert.equal((await wallet.update(user(101),{action:'wallet',debit})).gems,70)
  now+=4*WEEK
  assert.equal((await status(101)).tier,3)
  assert.equal((await status(101)).tier,3)
  now+=8*WEEK
  for(let i=0;i<8;i++)await league.advance(true)
  assert.equal((await get()).gems,70)
  assert.equal((await root.collection('balances').doc(user(101).uid).collection('inbox').doc('1').get()).exists,true)
  console.log('OK voluntary joins, overflow, retry, scores, cache, privacy, rollover, wallet and fresh enrollment')
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.terminate())
