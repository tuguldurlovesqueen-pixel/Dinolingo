// Cache the approved atlases. The clock pauses in background tabs.
const actorImages=new Map();
function actorImage(id){
 if(!actorImages.has(id)){
   const img=new Image();img.src=modelArt[id].src;actorImages.set(id,img);
 }
 return actorImages.get(id);
}
function mountActor(canvas,id,initial,reduced,memory){
 const img=actorImage(id),c=canvas.getContext('2d'),root=canvas.closest('.ex');
 const prior=memory?.current;
 const actor=performer(id,prior?.id===id&&performance.now()-prior.at<650?prior:null);
 const cue={talking:'QuestionDisplayed',happy:'CorrectAnswer',sad:'IncorrectAnswer',celebration:'LessonCompleted'};
 let off=false,stopped=false,prev=0,raf=0,deadline=actor.clock+11500,pose;
 function draw(dt){
 if(!reduced&&initial==='talking'&&actor.clock>=deadline&&actor.clip==='idle'){
 actor.send('thinking');deadline=actor.clock+18500;
 }
 pose=reduced?acting(id,cue[initial]&&initial!=='talking'?initial:'idle',initial==='sad'?590:730,0):actor.advance(dt);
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
 function activity(e){
 if(reduced||initial!=='talking'||!e.target.closest('.opt,input,select,textarea,.cat,button'))return;
 deadline=actor.clock+11500;actor.send('AnswerSelected')
 }
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>{off=!entry.isIntersecting;resume()}):null;
 observer?.observe(canvas);document.addEventListener('visibilitychange',resume);
 for(const type of ['click','input'])root?.addEventListener(type,activity);
 actor.send(cue[initial]||initial);
 if(!img.naturalWidth)img.addEventListener('load',resume,{once:true});else resume();
 return {
 set(next){if(next!==initial){initial=next;actor.send(cue[next]||next);resume()}},
 stop(){
 stopped=true;observer?.disconnect();cancelAnimationFrame(raf);
 if(memory&&pose)memory.current={id,pose,clock:actor.clock,at:performance.now()};
 document.removeEventListener('visibilitychange',resume);img.removeEventListener('load',resume);
 for(const type of ['click','input'])root?.removeEventListener(type,activity)
 }}
}
function QuizAvatar({characterId,state,memory,hero=false}){
 const id=Object.hasOwn(modelArt,characterId)?characterId:"nandia";
 const reduced=useQuizReducedMotion(),ref=R.useRef(null),stage=R.useRef(null);
 const action=({waiting:"talking",correct:"happy",incorrect:"sad"})[state]||state;
 R.useLayoutEffect(()=>{
   const handle=mountActor(ref.current,id,action,reduced,memory);stage.current=handle;
   return ()=>{handle.stop();stage.current=null};
 },[id,reduced,memory]);
 R.useLayoutEffect(()=>stage.current?.set(action),[action]);
 return h("div",{className:"quiz-host","aria-hidden":true,"data-pose":state,style:{aspectRatio:"1",...(hero?{width:"var(--heroSize)"}:{})}},
   h("canvas",{ref,className:"quiz-actor",width:320,height:320,style:{position:"absolute",left:"-12.5%",top:"-12.5%",width:"125%",height:"125%",pointerEvents:"none"}}));
}
