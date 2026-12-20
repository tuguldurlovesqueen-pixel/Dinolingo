const assert = require('node:assert/strict')
const {course, grade} = require('../lib/course')
const {service} = require('../lib/competition')
const developer = require('../api/developer')
async function test(){
  const catalog = course()
  assert.equal(catalog.size,1)
  const {questions} = catalog.get('test-u1-l1')
  const pairs = {t5l0:'t5r0',t5l1:'t5r1',t5l2:'t5r2',t5l3:'t5r3'}
  const groups = {t8i0:'t8c0',t8i1:'t8c0',t8i2:'t8c1',t8i3:'t8c1'}
  const right = [['t1o2'],['t2o1'],' ЗӨВ   хариулт ',['t4o0'],pairs,['t6o2','t6o0'],
    ['t7i0','t7i1','t7i2','t7i3'],groups,['t9o2']]
  const wrong = [['t1o0'],['t2o0'],'X',['t4o1'],{...pairs,t5l0:'t5r1',t5l1:'t5r0'},
    ['t6o0'],[...right[6]].reverse(),{...groups,t8i2:'t8c0'},['t9o1']]
  questions.forEach((q,i)=>{
    assert.equal(grade(q,right[i]),true)
    assert.equal(grade(q,wrong[i]),false)
    assert.equal(grade(q,null),null)
  })
  assert.equal(grade(questions[5],['t6o0','t6o1']),false)
  const league=service({doc:()=>({collection:()=>({})})})
  for(const action of ['start','answer','claim','join']){
    await assert.rejects(league.request(null,{action}),{status:403})
  }
  const response={setHeader(){},status(n){this.code=n;return this},json(){}}
  await developer({method:'POST',headers:{},body:{action:'verify'}},response)
  assert.equal(response.code,401)
  console.log('OK 9 correct, 9 incorrect, 9 invalid, partial scoring, league write guard, unauthenticated preview denied')
}
test().catch(err=>{console.error(err);process.exitCode=1})
