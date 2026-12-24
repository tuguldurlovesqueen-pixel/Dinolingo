// Each segment shares the same center and tangent at its endpoints.
// The road grows wider across the entire chapter, including unit joins.
;(function(){
const id='crimson-butterfly'
const center=t=>.5+.06*Math.sin(4*Math.PI*t)
const radius=(position,compact)=>compact ? .103+.077*position:.056+.121*position
function plan(paths,chapter){
 const total=paths.reduce((n,p)=>n+Math.max(1,Math.ceil(p.slot.length/4)),0)
 let start=0
 return paths.map(({slot})=>{
  const count=Math.max(1,Math.ceil(slot.length/4)),first=start
  start+=count
  const panels=Array.from({length:count},(_,i)=>({panel:first+i,total,scene:(first+i+chapter-1)%4}))
  const anchors=slot.map((_,i)=>{
   // Leave room for the unit label above and crossing below the first/last stop.
   const y=slot.length===1 ? .5 : .18+i*(count-.36)/(slot.length-1)
   const part=Math.floor(y)
   return {left:center(y-part)*100+'%',top:y/count*100+'%'}
  })
  return {panels,anchors}
 })
}
if(typeof module==='object'){module.exports={plan,center,radius};return}

// Paint on first approach and only repaint when switching between narrow and wide layouts.
function paint(canvas,panel,total,crossing,entrance,compact){
 canvas.width=compact?288:552
 canvas.height=compact?432:320
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const line=(x,y,n,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),y,n,1)}
 const lights=[['#ed073d','#ff355a','#fff4dc'],['#8921d3','#d575ff','#fff0ff']]
 const surface=['#211a33','#261d39','#211932','#2a203f','#241b36']
 let seed=48271+panel
 const random=()=>((seed=(seed*16807)%2147483647)/2147483647)
 let distance=0,prev=w/2
 for(let y=0;y<h;y++){
  const x=Math.round(w*center(y/h)),half=Math.round(w*radius((panel+y/h)/total,compact))
  distance+=Math.hypot(1,x-prev);prev=x
  line(x-half,y,2*half,surface[0])
  for(let i=-half;i<half;i+=2)line(x+i,y,2,surface[Math.floor(random()*surface.length)])
  for(const [i,dir] of [-1,1].entries()){
   const [base,bright,white]=lights[i],edge=x+dir*half
   const band=(offset,size,color)=>line(edge+dir*offset-(dir===1?0:size),y,size,color)

   for(let d=15;d>0;d-=3)band(-d,d*2,base+'23')
   band(-3,6,base);band(-2,4,bright);band(-1,2,white)

  }
  if(crossing&&y>=h-26&&y<h-8){
   const stripe=1.39*half/8,mid=w*center(1-17/h) + (y-h+17)*.18
   for(let i=-4;i<=4;i++)line(mid+(i-.28)*stripe,y,Math.round(stripe*.56),'#efdaeb')
  }else if((!entrance||y>24)&&distance%19<11&&(!crossing||y<h-30))line(x-1,y,3,'#f4deec')
 }
}
window.DinoCrimson=R=>{
 const h=R.createElement
 function Butterfly({style}){
  return h('svg',{className:'cbFly',style,viewBox:'0 0 18 16',fill:'currentColor','aria-hidden':true,shapeRendering:'crispEdges'},
   h('path',{d:'M0 0h4v2h2v2h2v3h2V4h2V2h2V0h4v5h-2v3h-2v2h2v4h-4v-2h-2v3H8v-3H6v2H2v-4h2V8H2V5H0z'}),
   h('path',{fill:'#fff',d:'M2 2h2v2h2v2H4V5H2zm14 0h-2v2h-2v2h2V5h2zM8 6h2v6H8z'}))
 }
 function Signal(){
  return h('div',{className:'cbSignal','aria-hidden':true},
   h('div',{className:'cbBars'},[2,3,1,4,7,3,4,2,6,10,15,10,5,2,4,9,16,12,6,3,1,3,2].map((v,i)=>
    h('i',{key:i,style:{height:v*6+'%',animationDelay:-i*.31+'s'}}))),
   h('b'),[0,1,2,3].map(i=>h(Butterfly,{key:i,style:{left:60+i*10+'%',top:[42,18,48,6][i]+'%',width:4+i*1.8+'%',animationDelay:-i+'s'}})))
 }
 function Preview(){
  return h('div',{className:'cbPreview','aria-hidden':true},h('svg',{viewBox:'0 0 140 68',preserveAspectRatio:'none',fill:'none'},
   [-1,1,0].map(n=>h('path',{key:n,d:'M72 -5C136 20 5 39 80 74',transform:'translate('+n*20+' 0)',stroke:n<0?'#ff2854':n?'#c589ff':'#fff',strokeWidth:n?3:1.5,strokeDasharray:n?undefined:'5 4'}))),
   h('i'),h(Butterfly))
 }
 function Token({status,review}){
  const on=status==='current',done=status==='completed',lock=status==='locked'
  const color=lock?'#484054':done?'#ffac09':on?'#ed1346':'#8835cb'
  const edge=lock?'#a99bb9':done?'#ffdc58':on?'#ff8089':'#cc8fff'
  const path=(d,fill)=>h('path',{d,fill})
  const shell='M10 3h12v1h3v2h2v2h2v3h1v10h-1v3h-2v2h-2v2h-3v1H10v-1H7v-2H5v-2H3v-3H2V11h1V8h2V6h2V4h3Z'
  return h('svg',{viewBox:'-9 -10 50 46',className:'cbToken','aria-hidden':true,shapeRendering:'crispEdges'},
   h('path',{d:shell,transform:'translate(0 2)',fill:lock?'#241c2d':done?'#ad5300':on?'#890927':'#49167e',stroke:'#120a20',strokeWidth:3}),
   h('path',{d:shell,fill:color,stroke:edge,strokeWidth:1.5}),
   path('M7 8h3V6h5v1h-4v2H7zM18 26h4v-2h3v1h-2v2h-5z',edge),
   lock?path('M10 14h2V9h2V7h4v2h2v5h2v9H10zm4 0h4v-4h-4zm1 3v4h2v-4z','#ded1e1'):
   done?path('M7 15l3-3 4 4 8-8 3 3-11 11z','white'):
   review&&!on?path('M10 10h2V8h8v2h2v3h-3v-2h-6v2h2v2H8V8h2zm12 12h-2v2h-8v-2h-2v-3h3v2h6v-2h-2v-2h7v7h-2z','white'):
   path('M15 7h2v3h2v3h6v2h-2v2h-2v3h1v4h-2v-1h-2v-2h-4v2h-2v1h-2v-4h1v-3H9v-2H7v-2h6v-3h2z','white'),
   on&&h('g',null,h('path',{d:'M-2 16V6H0V2H3V-1H7V-4H25V-1H29V2H32V6H34V16',stroke:'#130c21',strokeWidth:5,fill:'none'}),
    h('path',{d:'M-2 11V5H0V2H3V-1H7V-4H25V-1H29V2H32V5H34V11',stroke:'#fd2955',strokeWidth:2,fill:'none'}),
    [-1,1].map(n=>h('g',{key:n,transform:n===1?'translate(32 0) scale(-1 1)':undefined},
     path('M-4 9H1v15h-6v-2h-2V12h3z','#140c20'),path('M-4 12h3v9h-3v-2h-2v-5h2z','#ff244a'),path('M-2 11h2v11h-2z','#755274')))))
 }
 const Panel=R.memo(function Panel({panel,total,scene,last,entrance}){
  const ref=R.useRef(null)
  R.useLayoutEffect(()=>{
   const el=ref.current,canvas=el.querySelector('canvas')
   let drawn=null,near=false
   function resize(){
    const compact=el.clientWidth<=640
    if(!near||drawn===compact)return
    drawn=compact
    paint(canvas,panel,total,last,entrance,compact)
    el.style.setProperty('--spark-right',100*(center(.5)+radius((panel+.5)/total,compact))+'%')
    el.style.setProperty('--spark-left',100*(center(1/6)-radius((panel+1/6)/total,compact))+'%')
   }
   function sync(visible){
    near=visible
    el.toggleAttribute('data-near',visible)
    resize()
   }
   const size=new ResizeObserver(resize)
   size.observe(el)
   const observer=window.IntersectionObserver&&new IntersectionObserver(([entry])=>sync(entry.isIntersecting),{rootMargin:'200px'})
   if(observer)observer.observe(el)
   else sync(true)
   return ()=>{observer?.disconnect();size.disconnect()}
  },[panel,total,last,entrance])
  return h('div',{ref,className:'cbPanel t'+scene,'aria-hidden':true},
   h('div',{className:'cbPortraits'}),
   h('canvas',{width:480,height:320}),h('div',{className:'cbGleam'}),
   h('i',{className:'cbSpark'}),h('i',{className:'cbSpark other'}),
   h(Butterfly,{style:{left:'65%',top:'32%',animationDelay:'-4s'}}),
   [0,1,2,3,4].map(i=>h('i',{key:i,className:'cbPetal',style:{left:[7,21,31,71,93][i]+'%',top:[12,39,57,67,81][i]+'%',animationDelay:-i*1.7+'s'}})))
 })
 function Street({panels,last}){
  return h('div',{className:'cbStreet','aria-hidden':true},panels.map(({panel,total,scene},i)=>h(Panel,{key:panel,panel,total,scene,entrance:i===0,last:last&&i===panels.length-1})))
 }
 return {id,plan,Street,Signal,Token,Preview}
}
})()
