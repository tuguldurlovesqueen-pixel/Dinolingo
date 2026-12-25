// Presentation only. The lesson engine owns availability, ordering and rewards.
window.DinoSlayer=function(R){
 const h=R.createElement
 const id='butter_chicken_slayer',name='Butter Chicken Slayer'
 const outlines={
  learn:'M2 11 12 2l10 9M4 9v12h6v-7h4v7h6V9',
  practice:'M7.5 7.5l9 9M2 6l4-4 4 4-4 4zM14 18l4-4 4 4-4 4zM3 3l1 1m16 16 1 1',
  league:'M12 2 22 7.5v10L12 23 2 17.5v-10Z',
  quests:'M8 5H4v17h16V5h-4M9 3h1a2 2 0 0 1 4 0h1l1 4H8zM8 14l3 3 5-6',
  shop:'M4 12v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8M2 9l2-6h16l2 6a3.33 3.33 0 0 1-6.66 0 3.34 3.34 0 0 1-6.68 0A3.33 3.33 0 0 1 2 9ZM9 3l-.34 6M15 3l.34 6M10 21v-6h4v6',
  profile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM15.6 9.4a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0ZM5.4 19.4a7.2 7.2 0 0 1 13.2 0',
  settings:'M10 2h4l.6 2.5 2.6 1.4 2.6-.6 2 3.5-1.9 1.8v2.8l1.9 1.8-2 3.5-2.6-.6-2.6 1.4L14 22h-4l-.6-2.5-2.6-1.4-2.6.6-2-3.5 1.9-1.8v-2.8L2.2 8.8l2-3.5 2.6.6 2.6-1.4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z'
 }
 function Icon({name,size}){
  return h('svg',{className:'nav-art slIcon',width:size,height:size,viewBox:'0 0 24 24',
   'aria-hidden':true,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round'},
   h('path',{d:outlines[name],transform:name==='practice'?'translate(0 24) scale(1 -1)':undefined}))
 }
 // Button centers and Bézier endpoints use one shared coordinate space.
 // Reserve headroom for the divider and give each new slot a full tap target.
 function plan({slot}){
  const count=slot.length,height=Math.max(480,252+(count-1)*156)
  const points=slot.map((_,i)=>count===1?[52,47]:
   [50+12*Math.cos(i*1.77),100*(136+i*(height-252)/(count-1))/height])
  const anchors=points.map(([x,y])=>({left:x+'%',top:y+'%'}))
  const d=points.reduce((path,[x,y],i)=>{
   if(!i)return 'M'+x+' '+y
   const [px,py]=points[i-1],bend=(y-py)*.61
   return path+' C'+px+' '+(py+bend)+' '+x+' '+(y-bend)+' '+x+' '+y
  },'')
  return {style:{'--sl-height':height+'px'},anchors,d}
 }
 function Trail({anchors,d}){
  const solo=anchors.length===1
  return h('div',{className:'slScene','aria-hidden':true},
   h('div',{className:'slMoon'}),h('div',{className:'slCloud'}),
   h('div',{className:'slCity'}),h('div',{className:'slStars'}),
   h('svg',{className:'slTrail'+(solo?' solo':''),viewBox:'0 0 100 100',preserveAspectRatio:'none'},
    h('path',{d:solo?d+' C52 63 69 67 48 75 S24 82 18 96':d,
     fill:'none',stroke:'#84e7cd',strokeWidth:5,strokeLinecap:'round',strokeDasharray:'.1 15',vectorEffect:'non-scaling-stroke'})),
   h('div',{className:'slSurf'}))
 }
 function Token({status,index,review}){
  const done=status==='completed',eye=review||index%2===1
  const motif=done?'check':eye?'eye':'bolt'
  const line={stroke:'currentColor',strokeWidth:5,strokeLinejoin:'round',strokeLinecap:'round',fill:'none'}
  const mark=done?h('path',{...line,strokeWidth:8,d:'M18 32 28 43 48 21'}):
   eye?h('g',null,
    h('path',{fill:'currentColor',d:'M32 1l3.1 6.1 6.7.9-4.9 4.8L38 20l-6-3.3-6 3.3 1.1-7.2L22.2 8l6.7-.9Z'}),
    h('path',{...line,d:'M3 38Q32 9 61 38 32 68 3 38Z'}),
    h('circle',{...line,cx:32,cy:38,r:10}),
    h('circle',{cx:35,cy:34,r:3.6,fill:'currentColor'})):
   h('path',{d:'M50 2 14 34l15 2L13 63l38-35-15-1Z',fill:'currentColor'})
  return h('span',{className:'slMedal '+motif,'aria-hidden':true},
    h('svg',{viewBox:'0 0 64 64'},mark),
    review&&h('span',{className:'slReview'},h('svg',{viewBox:'0 0 24 24',fill:'none'},
     h('path',{...line,strokeWidth:2.5,d:'M5 9a8 8 0 1 1 0 7M4 3v7h7'}))))
 }
 function Preview(){
  return h('div',{className:'slPreview','aria-hidden':true},
   h('div',{className:'slMoon'}),h('div',{className:'slCity'}),h('div',{className:'slSurf'}),
   h(Token,{status:'available',index:0}))
 }
 return {id,name,Icon,plan,Trail,Token,Preview}
}
