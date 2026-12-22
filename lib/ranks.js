// Rank numbers are one-based. Movement depends on seats, prizes on active learners.
const tiers = [
  null,
  {name:'Хүрэл', capacity:40, prizes:[40,30,20]},
  {name:'Мөнгө', capacity:30, prizes:[55,40,30]},
  {name:'Алт', capacity:20, prizes:[70,55,40]},
  {name:'Номин', capacity:10, prizes:[85,65,50]},
  {name:'Алмааз', capacity:5, prizes:[100,0,0]}
]
const WEEK=604800000
function classify(tier,list){
  const {capacity,prizes}=tiers[tier], n=list.length
  const active=list.filter(r=>r.xp>0).length, valid=active>=3
  const up=tier===5?0:Math.floor(n/(tier===4?2:4))
  const down=tier===1?0:tier===5?Math.max(0,n-1):tier===4?n-up:up
  const rows=[...list].sort((a,b)=>b.xp-a.xp || a.scoredAt-b.scoredAt ||
    (a.id<b.id?-1:a.id>b.id?1:0)).map((r,i)=>{
    const eligible=valid && r.xp>0
    const move=valid && i>=n-down?-1:eligible && i<up?1:0
    const gems=eligible?Math.floor((prizes[i]||0)*(tier===5?1:active/capacity)):0
    const hearts=!eligible?0:tier===1?(i<3?5:i<10?2:0):tier===5 && i===0?10:0
    return {...r,place:i+1,move,gems,hearts}
  })
  return {active,valid,rows}
}
// 'until' is the start of the first week still open. Process pairs in O(1).
function decay(state,until,competitiveDrop=false){
  const last=state.lastActiveWeek
  const due=Math.floor(((until-last)/WEEK-1)/2)
  const paid=(state.lastDecayWeek-last)/(2*WEEK)
  if(due<=paid)return state
  // Competition takes precedence if both penalties fall on the same Sunday.
  const skip=competitiveDrop && last+due*2*WEEK===until-WEEK?1:0
  return {...state,tier:Math.max(1,state.tier-(due-paid-skip)),lastDecayWeek:last+due*2*WEEK}
}
function outcome(row,tier,w){
  const next=tier+row.move
  if(row.xp>0)return {tier:next,lastActiveWeek:w,lastDecayWeek:w}
  return decay({tier:next,lastActiveWeek:row.lastActiveWeek,lastDecayWeek:row.lastDecayWeek},w+WEEK,row.move<0)
}
module.exports={tiers,classify,decay,outcome,WEEK}
