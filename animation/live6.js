// Cache the approved atlases. The clock pauses in background tabs.
const actorImages=new Map();
function actorImage(id){
 if(!actorImages.has(id)){
   const img=new Image();img.src=modelArt[id].src;actorImages.set(id,img);
 }
 return actorImages.get(id);
}
function mountActor(canvas,id,initial,reduced,memory,disabled=false){
 const img=actorImage(id),c=canvas.getContext('2d');
 const prior=!reduced&&memory?.current;
 const actor=performer(id,prior?.id===id&&performance.now()-prior.at<650?prior:null);
 const cue={talking:'QuestionDisplayed',happy:'CorrectAnswer',sad:'IncorrectAnswer',celebration:'LessonCompleted'};
 let off=false,stopped=false,prev=0,raf=0,deadline=actor.clock+11500,pose;
 function draw(dt){
 if(!reduced&&initial==='talking'&&actor.clock>=deadline&&actor.clip==='idle'){
 actor.send('thinking');deadline=actor.clock+18500;
 }
 // Off is always the saved rest pose. OS reduction may show one
 // still feedback expression, without a running clock or body motion.
 pose=reduced?acting(id,'idle',0,0):actor.advance(dt);
 if(reduced&&!disabled&&initial!=='talking'){
  const face=acting(id,initial,initial==='sad'?350:430,0);
  for(const key of ['smile','mouth','brow'])pose[key]=face[key]*.62;
 }
 canvas.dataset.clip=actor.clip;paintActor(c,id,img,pose);
 }
 function frame(now){
 draw(Math.max(0,Math.min(75,now-prev)));prev=now;
 raf=requestAnimationFrame(frame)
 }
 function resume(){
 cancelAnimationFrame(raf);
 if(off||stopped||document.hidden||!img.naturalWidth)return;
 prev=performance.now();draw(0);if(!reduced)raf=requestAnimationFrame(frame)
 }
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{off=!entry.isIntersecting;resume()}):null;
 observer?.observe(canvas);document.addEventListener('visibilitychange',resume);

 actor.send(cue[initial]||initial);
 if(!img.naturalWidth)img.addEventListener('load',resume,{once:true});else resume();
 return {
 react(next){
   if(stopped||off||document.hidden||reduced||initial!=='talking')return;
   deadline=actor.clock+11500;actor.send(next)
 },
 set(next){if(next!==initial){initial=next;actor.send(cue[next]||next);resume()}},
 stop(){
 stopped=true;observer?.disconnect();cancelAnimationFrame(raf);
 if(memory)memory.current=pose&&!reduced?{id,pose,clock:actor.clock,at:performance.now()}:null;
 document.removeEventListener('visibilitychange',resume);img.removeEventListener('load',resume);

 }}
}
function QuizAvatar({characterId,state,memory,hero=false,controls,burst}){
 const id=Object.hasOwn(modelArt,characterId)?characterId:"nandia";
 const disabled=G.useGame(s=>!s.settings.animation);
 const reduced=useQuizReducedMotion(),ref=R.useRef(null),stage=R.useRef(null);
 const action=({waiting:"talking",correct:"happy",incorrect:"sad"})[state]||state;
 R.useLayoutEffect(()=>{
   const handle=mountActor(ref.current,id,action,reduced,memory,disabled);stage.current=handle;
   return ()=>{handle.stop();stage.current=null};
 },[id,reduced,memory,disabled]);
 R.useLayoutEffect(()=>stage.current?.set(action),[action]);
 R.useImperativeHandle(controls,()=>({react:event=>stage.current?.react(event)}),[]);
 const lastTap=R.useRef(-Infinity);
 const tap=()=>{
   const now=performance.now();
   if(now-lastTap.current<1600||state!=="waiting")return;
   lastTap.current=now;
   stage.current?.react(({dino:"celebration",tugo:"thinking",azaa:"happy",nandia:"celebration","professor-sendee":"happy"})[id])
 };
 return h(controls?"button":"div",{className:"quiz-host","data-rig":id,"data-pose":state,
   ...(controls?{type:"button","aria-label":mn.t.characters[id].name+" · Мэндлэх",onClick:tap,disabled:state!=="waiting"}:{"aria-hidden":true}),
   style:{aspectRatio:"1",...(hero?{width:"var(--heroSize)"}:{})}},
   h("canvas",{ref,className:"quiz-actor","aria-hidden":true,width:320,height:320,style:{position:"absolute",left:"-12.5%",top:"-12.5%",width:"125%",height:"125%",pointerEvents:"none"}}),
   burst?.count>0&&h(SparkleBurst,{burstKey:burst.key,count:burst.count,tier:burst.tier}));
}
