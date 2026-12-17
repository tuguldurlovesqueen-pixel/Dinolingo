()=>{
const context=(w,h)=>{let c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.canvas.width=w;c.canvas.height=h;return c};
const c=context(320,320),states=context(1250,8*250),blink=context(1100,5*120),faces=context(1100,5*130),sheets={};
const report={frames:0,interruptions:0,cueSamples:0,edgePixels:0,maxJointError:0,travel:{},isolation:{},performance:{}};
const raw=c.drawImage.bind(c),tags={};
c.drawImage=(art,sx,sy,...rest)=>{
 const matrix=c.getTransform();if(rest[0]===256&&sy/64+sx/256!==14&&Math.abs(matrix.a*matrix.d-matrix.b*matrix.c-1)>.00001)throw Error('scale');
 if(rest[0]===256)tags[sy/64+sx/256]=matrix;
 raw(art,sx,sy,...rest)
};
const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const point=(k,v)=>tags[k].transformPoint(new DOMPoint(...v));
function sample(id,a){
 if(!Object.values(a).every(Number.isFinite))throw Error('invalid channel');
 const m=rigs[id],tip=paintActor(c,id,imgs[id],a);
 report.frames++;
 if(id==='dino')return point(2,m.tip);
 const gap=Math.max(distance(point(2,m.e),point(3,m.f)),distance(point(3,m.w),point(4,m.w)),distance(point(0,m.s),point(2,m.s)));
 report.maxJointError=Math.max(report.maxJointError,gap);
 return tip
}
const capture=(ctx,x,y,w,h,bg,region=[0,0,320,320])=>{
 ctx.fillStyle=bg;ctx.fillRect(x,y,w,h);ctx.drawImage(c.canvas,...region,x,y,w,h)
};
const save=(name,ctx)=>sheets[name]=ctx.canvas.toDataURL().split(',')[1];
const stops=[0,.3,.56,.8,1];
for(const [i,id] of ids.entries()){
 const m=rigs[id], [cx,cy]=modelArt[id].face,actor=performer(id),cue=context(1200,Math.max(1,Object.values(legacy.cues[id]).flat().length)*100);
 let row=0;
 for(const [act,list] of Object.entries(legacy.cues[id])){
 for(const [t] of list){
 cue.fillStyle='#13232b';cue.fillRect(0,row*100,1200,100);cue.fillStyle='#fff';cue.font='16px sans-serif';cue.fillText(act+' '+t,10,row*100+55);
 let before=null;
 for(const [n,dt] of [-100,-50,-17,-1,0,1,17,50,100].entries()){
 const pos=sample(id,acting(id,act,t+dt,t+dt));
 if(before&&Math.abs(dt)<=1&&n>3&&distance(before,pos)>1)throw Error('hand snap');
 before=pos;report.cueSamples++;
 capture(cue,195+n*110,row*100,100,100,n%2?'#eaf6fc':'#13232b')
 }row++
 }}
 save(id+'-cues',cue);
 for(const [n,pct] of stops.entries()){
 const pose=acting(id,'idle',0,0);
 sample(id,{...pose,blink:pct});
 capture(blink,n*220,i*120,220,120,'#192932',[cx-23,cy+3,110,60]);
 const sampleAct=['idle','thinking','sad','happy','talking'][n];
 sample(id,acting(id,sampleAct,615,615));
 capture(faces,n*220,i*130,220,130,'#faffff',[cx-23,cy+1,110,65]);
 }
 // Hold all other channels still and compare rendered RGBA. Eye activity must
 // not move the rest of the artwork. Also check the hand really moves.
 const rest=acting(id,'idle',0,0);
 const rgba=pose=>{sample(id,pose);return new Uint32Array(c.getImageData(0,0,320,320).data.buffer)};
 const base=rgba(rest);
 const checks=report.isolation[id]={};
 for(const [key,patch] of Object.entries({look:{gaze:-3,down:1},shut:{blink:1},arm:{shoulder:7},tilt:{head:3},smile:{mouth:1}})){
  const diff=rgba({...rest,...patch});
  let count=0;
  for(let k=0;k<base.length;k++)if(base[k]!==diff[k]){
   count++;
   const x=(k%320)-32,y=(k/320|0)-32;
   if(key==='look'||key==='shut'){
    const inside=id==='dino'?[75,155].some(u=>Math.abs(x-u)<=26&&Math.abs(y-105)<34)
      :m.eyes.some(e=>Math.abs(x-e.mid[0])<=27&&Math.abs(y-e.mid[1])<=20);
    if(!inside)throw Error('eye leakage '+[id,x,y])
   }
  }
  if(count<10)throw Error('inactive '+id+key);
  checks[key]=count;
 }
 report.travel[id]={};
 const strip=context(1440,3*180);
 for(const [j,act] of Object.keys(labels).entries()){
 const d=duration(id,act);
 const t=[0,460,350,665,180,700,530,790][j];
 sample(id,acting(id,act,t,t));
 capture(states,i*250,j*250,250,250,j%2?'#f7fbff':'#15252e');
 const init=actor.sample();actor.send(act);const next=actor.sample();
 if(JSON.stringify(init)!==JSON.stringify(next))throw Error('interruption');
 actor.advance(169);report.interruptions++;
 let prev=null,total=0,max=0,points=[];
 for(let k=0;k<=Math.ceil(d*.06);k++){
 const time=Math.min(d,k*1000/60),a=acting(id,act,time,time+640);
 const pos=sample(id,a);
 if(prev){const ds=distance(prev,pos);total+=ds;max=Math.max(max,ds)}
 prev=pos;
 if(k%12===0||time===d){
 const rgba=c.getImageData(0,0,320,320).data;
 for(let x=0;x<320;x++)for(const p of [x,319*320+x,x*320,x*320+319])if(rgba[p*4+3]>8)report.edgePixels++;
 }
 }
 if(max>8)throw Error('motion step '+id+act+max);
 report.travel[id][act]=[+total.toFixed(2),+max.toFixed(3)];
 if(['happy','celebration','talking'].includes(act))for(let k=0;k<8;k++){
 sample(id,acting(id,act,d*k/7,d*k/7));
 capture(strip,k*180,['happy','celebration','talking'].indexOf(act)*180,180,180,k%2?'#f4fcff':'#152430')
 }
 }
 save(id+'-motion',strip);
 actor.advance(4000);if(actor.clip!=='idle')throw Error('completion');
}
save('states',states);save('blink',blink);save('faces',faces);
if(report.maxJointError>.01||report.edgePixels)throw Error(JSON.stringify([report.edgePixels,report.maxJointError]));
const bench=context(320,320);
for(const id of ids){
 const start=performance.now();
 for(let t=0;t<150;t++)paintActor(bench,id,imgs[id],acting(id,'happy',t*10,t*10));
 bench.getImageData(0,0,320,320);
 report.performance[id]=+((performance.now()-start)/150).toFixed(3)
}
return {...report,sheets}
}
