const fs=require('node:fs')
const assert=require('node:assert/strict')
const types='single_choice scenario_choice short_answer true_false matching multiple_choice ordering classification fill_blank'.split(' ')
let lessons
function course(){
  if(lessons)return lessons
  const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8')
  const entries=[...html.matchAll(/<script>window\.__DL\d*=(.*?)<\/script>/g)]
  assert.equal(entries.length,1)
  const d=JSON.parse(entries[0][1].replace(/;$/,''))
  assert.equal(d.section,1)
  assert.equal(d.units.length,1)
  const [unit]=d.units
  assert.equal(unit.unit,1)
  assert.equal(unit.lessons.length,1)
  const [lesson]=unit.lessons
  assert.equal(lesson.id,'test-u1-l1')
  assert.deepEqual(lesson.questions.map(q=>q.type),types)
  const ids=new Set([lesson.id])
  for(const q of lesson.questions){
    for(const item of [q,...['options','items','categories','left_items','right_items'].flatMap(k=>q[k]||[])]){
      assert(typeof item.id==='string'&&item.id.trim()&&!ids.has(item.id))
      ids.add(item.id)
    }
    let answer=q.correct_option_ids
    if(q.type==='short_answer')answer=q.accepted_answers[0]
    if(q.type==='ordering')answer=q.correct_order
    if(q.type==='matching'){
      answer=Object.fromEntries(q.correct_pairs.map(p=>[p.left_id,p.right_id]))
      assert.equal(new Set(Object.values(answer)).size,q.right_items.length)
    }
    if(q.type==='classification')answer=Object.fromEntries(q.correct_categories.map(p=>[p.item_id,p.category_id]))
    assert.equal(grade(q,answer),true)
  }
  return lessons=new Map([[lesson.id,{previous:null,questions:lesson.questions,testOnly:true}]])
}
// Mirror the lesson decimal and response checks.
const cn=(d,k)=>{while(k>0&&d%10n===0n){d/=10n;k--}return{d,k}};
const pn=s=>{if(s==null)return null;s=String(s).normalize("NFKC").replace(/[\u2212\u2012-\u2015]/g,"-").trim();
const m=/^([+-]?)(?:(\d+)(?:[.,](\d+))?|[.,](\d+))$/.exec(s);if(!m)return null;
const ip=m[2]||"0",fp=m[3]!==undefined?m[3]:(m[4]||"");return cn(BigInt((m[1]==="-"?"-":"")+ip+fp),fp.length)};
const eqn=(a,b)=>a.d===b.d&&a.k===b.k;
const rnd=(v,p)=>{if(v.k<=p)return v;const f=10n**BigInt(v.k-p),neg=v.d<0n,ab=neg?-v.d:v.d,qq=(ab+f/2n)/f;return cn(neg?-qq:qq,p)};
const pq=(q,a)=>q.percent&&typeof a==="string"?a.replace(/\s*%\s*$/,""):a;
function numOK(q,a){const v=pn(pq(q,a));if(!v)return false;const p=Number.isInteger(q.decimal_places)&&q.decimal_places>=0?q.decimal_places:null;
return q.accepted_answers.some(x=>{const t=pn(x);return!!t&&(p===null?eqn(v,t):eqn(rnd(v,p),rnd(t,p)))})}
const norm=s=>s.normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase("mn");
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
function valid(q,a){switch(q.type){
case"matching":return q.correct_pairs.every(p=>a[p.left_id]===p.right_id);
case"classification":return q.correct_categories.every(c=>a[c.item_id]===c.category_id);
case"ordering":return q.correct_order.every((x,i)=>a[i]===x);
case"short_answer":return q.input_mode==="numeric"?numOK(q,a):q.accepted_answers.some(x=>norm(x)===norm(a));
default:return same(q.correct_option_ids,a)}}
function grade(q,a){
  if(q.type==='short_answer'){
    if(typeof a!=='string'||!a.trim()||a.length>512)return null
  }else if(['matching','classification'].includes(q.type)){
    if(!a||Array.isArray(a)||typeof a!=='object')return null
    const matching=q.type==='matching'
    const keys=matching?q.left_items:q.items, values=matching?q.right_items:q.categories
    if(Object.keys(a).length!==keys.length||!keys.every(k=>values.some(x=>x.id===a[k.id])))return null
  }else{
    const choices=q.type==='ordering'?q.items:q.options
    if(!Array.isArray(a)||!a.length||new Set(a).size!==a.length||!a.every(i=>choices.some(x=>x.id===i)))return null
    if(q.type==='ordering'&&a.length!==choices.length)return null
  }
  return valid(q,a)
}
module.exports={course,grade}
