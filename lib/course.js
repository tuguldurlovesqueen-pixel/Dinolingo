// Read authored lessons from the shipped bundle without executing page scripts.
const fs=require('node:fs')
let lessons
function course(){
  if(lessons)return lessons
  const html=fs.readFileSync('index.html','utf8'), map=new Map()
  let previous=null
  for(const [,json] of html.matchAll(/window.__DL\d*=(\{.*?\});?<\/script>/g)){
    const d=JSON.parse(json)
    for(const u of d.units)for(const l of u.lessons){
      const id='s'+d.section+'-u'+u.unit+(l.review?'-review':'-l'+l.lesson)
      map.set(id,{previous,questions:l.questions})
      previous=id
    }
  }
  if(map.size!==306)throw Error('Check lesson catalog')
  return lessons=map
}
// Mirror the lesson decimal and response checks.
const cn=(d,k)=>{while(k>0&&d%10n===0n){d/=10n;k--}return{d,k}};
const pn=s=>{if(s==null)return null;s=String(s).normalize("NFKC").replace(/[\u2212\u2012-\u2015]/g,"-").trim();
const m=/^([+-]?)(?:(\d+)(?:[.,](\d+))?|[.,](\d+))$/.exec(s);if(!m)return null;
const ip=m[2]||"0",fp=m[3]!==undefined?m[3]:(m[4]||"");return cn(BigInt((m[1]==="-"?"-":"")+ip+fp),fp.length)};
const eqn=(a,b)=>a.d===b.d&&a.k===b.k;
const rnd=(v,p)=>{if(v.k<=p)return v;const f=10n**BigInt(v.k-p),neg=v.d<0n,ab=neg?-v.d:v.d,qq=(ab+f/2n)/f;return cn(neg?-qq:qq,p)};
const PCT=new Set(["S15-Q048","S15-Q049","S15-Q086","S15-Q098","S16-Q037"]);
const pq=(q,a)=>PCT.has(q.id)&&typeof a==="string"?a.replace(/\s*%\s*$/,""):a;
function numOK(q,a){const v=pn(pq(q,a));if(!v)return false;const p=Number.isInteger(q.decimal_places)&&q.decimal_places>=0?q.decimal_places:null;
return q.accepted_answers.some(x=>{const t=pn(x);return!!t&&(p===null?eqn(v,t):eqn(rnd(v,p),rnd(t,p)))})}
const isS6=q=>/^S([6-9]|1[0-6])-/.test(q.id)||q.decimal_places!=null;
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
