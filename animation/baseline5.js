// Registered atlas. One approved drawing per frame. No face, sleeve or limb overlays.
const modelArt={
 tugo:{src:"./assets/quiz-tugo-v1.webp",face:[145,89],base:1},
 nandia:{src:"./assets/quiz-nandia-v1.webp",face:[151,96],base:0},
 azaa:{src:"./assets/quiz-azaa-v1.webp",face:[140,83],base:0},
 'professor-sendee':{src:"./assets/quiz-sendee-v1.webp",face:[146,91],base:0},
 dino:{src:"./assets/9356678e2f0dba0b3731.png",face:[116,110],base:0}
};
function smoothStep(n){n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)}
function windowed(t,a,b,c,d){return smoothStep((t-a)/(b-a))*(1-smoothStep((t-c)/(d-c)))}
const dinoPoses=[
 {src:"./assets/f3286b005bb0e6285b3d.webp"},
 {src:"./assets/9a9ad95270715ebeaa4d.webp"},
 {src:"./assets/d1f35417063304c34a77.webp"}
].map(({src})=>{const image=new Image();image.src=src;return image});
// Exposures are discrete complete drawings. Only root coordinates interpolate.
const cues={
 nandia:{thinking:[[215,7],[895,6],[1240,5],[1770,0]],happy:[[155,1],[375,8],[1080,0]],sad:[[95,10],[650,6],[1100,5],[1500,0]],talking:[[165,5],[850,1],[1250,4],[1850,5],[2150,0]],celebration:[[150,8],[400,9],[1060,8],[1600,0]]},
 azaa:{thinking:[[420,6],[2040,0]],happy:[[320,1],[1260,0]],sad:[[145,10],[915,1],[1580,0]],talking:[[375,1],[1220,5],[2110,0]],celebration:[[305,8],[715,9],[1240,8],[1900,0]]},
 'professor-sendee':{thinking:[[370,6],[1850,0]],happy:[[290,8],[1220,0]],sad:[[130,10],[830,6],[1260,5],[1680,0]],talking:[[235,5],[1050,1],[1560,2],[2180,5],[2510,0]],celebration:[[280,8],[655,9],[1310,8],[1860,0]]},
 dino:{thinking:[[320,3],[1740,0]],happy:[[295,1],[860,0]],sad:[[130,2],[1290,0]],talking:[[990,3],[1660,0]],celebration:[[290,1],[1300,0]]},
 tugo:{thinking:[[330,6],[1840,8],[2460,1]],happy:[[320,8],[1200,1]],sad:[[140,10],[940,6],[1360,1]],talking:[[305,5],[1440,1]],celebration:[[240,8],[540,9],[1170,8],[1720,1]]}
};
function selected(id,action,t,clock){
 let n=modelArt[id].base;
 for(const [at,frame] of cues[id][action]||[])if(t>=at)n=frame;
 return n
}
function bounds(id,n,img){
 if(id==='dino'){
  const w=img.naturalWidth,h=img.naturalHeight,k=Math.min(256/w,230/h);
  return [0,0,w,h,128-w*k/2,242-h*k,w*k,h*k]
 }
 return [n%4*256,Math.floor(n/4)*256,256,256,0,0,256,256]}
function paintActor(c,id,img,a,debug=false,original=false,opt={}){
 const m=modelArt[id],s=c.canvas.width/320;
 c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,320,320);
 const n=original?m.base:a.frame;
 const zoom=opt.zoom||1;
 c.save();c.translate(160,160);c.scale(zoom,zoom);
 const [x,y]=opt.face?m.face:[128,128];c.translate(-x,-y);
 if(!original){
 c.translate(a.x,235-a.lift);c.translate(128,0);c.rotate(a.angle*Math.PI/180);c.translate(-128,-235)
 }
 const art=id==='dino'&&n&&dinoPoses[n-1].naturalWidth?dinoPoses[n-1]:img;
 c.drawImage(art,...bounds(id,n,art));
 if(opt.mask){c.globalCompositeOperation='source-in';c.fillStyle='#29bcc2';c.fillRect(-35,-35,326,326);c.globalCompositeOperation='source-over'}
 if(debug){c.beginPath();c.arc(128,235,4,0,Math.PI*2);c.fillStyle='#00dcff';c.fill();c.strokeStyle='#163449';c.stroke()}
 c.restore()
}
const scripts={
 nandia:{
 happy:[[0,130,140,310,{lift:-2}],[40,240,930,1330,{}],[120,445,585,1150,{lift:4,head:-4,lean:1.6}],[145,460,620,990,{shoulder:9}],[195,530,710,1200,{}],[740,920,940,1290,{head:2}]],
 sad:[[0,235,320,620,{head:-3}],[250,620,810,1330,{head:5}],[715,1030,1250,1610,{shoulder:4,lean:1.5}]],
 },
 azaa:{
 happy:[[60,370,950,1470,{}],[120,480,540,1010,{head:3,nod:2.3,lift:-1}],[300,389,505,630,{}],[480,820,945,1410,{shoulder:-2,lift:1.2}]],
 sad:[[30,365,660,1120,{}],[100,600,865,1450,{head:-3.3,lift:-1.4}],[680,782,827,960,{}],[810,1120,1190,1610,{nod:2.4,head:2}],[900,1320,1490,1800,{}]]
 }
};
// Each track is [start, arrive, hold through, release, channels].
// Ordered eye accents, delayed forearms and independent settles.
Object.assign(scripts.nandia,{
 thinking:[[0,230,610,920,{}],[180,510,815,1250,{head:5,shoulder:-4}],[890,1110,1330,1760,{head:-3,lift:2}],[990,1320,1510,1990,{shoulder:6}]],
 talking:[[0,345,440,830,{lean:2}],[235,480,550,820,{shoulder:6}],[670,960,1130,1380,{head:4}],[1150,1450,1620,2240,{head:-3,shoulder:5,lift:2}],[1600,1850,1930,2250,{nod:1.6}]],
 celebration:[[0,190,200,400,{lift:-3,head:3}],[90,310,1320,1890,{}],[190,550,675,1060,{lift:7,lean:-2,head:-4}],[240,530,900,1360,{shoulder:12}],[260,625,995,1580,{}],[390,510,710,875,{}],[930,1240,1360,1740,{head:3,lean:1.7}]],
 anticipation:[[0,195,275,660,{head:3,lift:-2}],[220,475,480,845,{lean:1}]]
});
Object.assign(scripts.azaa,{
 thinking:[[190,485,1440,1810,{}],[380,980,1570,2380,{head:-3,nod:1}],[1510,1610,1640,1760,{}],[1710,2010,2100,2590,{nod:1.6}]],
 talking:[[160,550,700,1110,{nod:1.7,head:1.6}],[880,1370,1730,2380,{shoulder:-1.5,head:-2}],[1670,1980,2010,2460,{nod:1.4}]],
 celebration:[[0,265,305,600,{nod:1.6,lift:-1.2}],[140,480,1510,2180,{}],[320,790,1150,1820,{lift:2.5,head:-3.1}],[425,920,1220,1890,{shoulder:-4}],[595,720,980,1120,{}],[1260,1560,1610,2070,{nod:2,head:1.6}]],
 anticipation:[[0,245,345,790,{nod:1.5}]]
});
scripts.tugo={
 thinking:[[245,490,900,1150,{}],[480,890,1390,1890,{head:-5}],[1070,1320,1690,1970,{}],[1720,1810,1840,1960,{}],[1830,2110,2260,2710,{lift:3,head:2}],[1960,2230,2280,2780,{shoulder:-3}]],
 happy:[[0,200,260,480,{head:2}],[220,490,950,1480,{}],[245,550,650,1100,{lift:3,head:-3}],[410,690,740,1300,{shoulder:-5}]],
 sad:[[0,230,480,710,{head:-3}],[130,365,930,1330,{}],[490,800,1010,1410,{head:4,nod:2}],[1030,1130,1160,1270,{}],[1160,1420,1470,1800,{}]],
 talking:[[0,250,440,805,{}],[120,500,560,970,{head:3}],[635,960,1090,1510,{head:-3}],[1370,1630,1700,2010,{nod:1.7}],[1590,1900,1980,2420,{shoulder:-2}]],
 celebration:[[0,245,300,550,{nod:2}],[280,550,1530,2040,{}],[325,650,740,1220,{lift:5,head:-5,lean:1.4}],[390,700,850,1340,{shoulder:-8}],[465,800,955,1490,{}],[540,670,850,990,{}],[1030,1290,1320,1660,{nod:2.5,head:3}],[1340,1600,1670,2100,{}]],
 anticipation:[[0,215,320,730,{head:2}],[280,550,580,820,{}]]
};
scripts['professor-sendee']={
 talking:[[20,420,660,1110,{shoulder:-5}],[390,685,745,1100,{head:2,nod:1.5}],[900,1170,1400,1680,{}],[1270,1690,1950,2480,{head:-2.5,lean:1.3}],[1840,2150,2230,2700,{nod:1.8}]],
 thinking:[[220,480,1240,1560,{}],[340,895,1260,1890,{head:3.6}],[1300,1410,1440,1560,{}],[1450,1840,1950,2410,{}]],
 happy:[[60,320,950,1490,{}],[40,405,490,860,{nod:2.5,head:2.5}],[420,790,940,1430,{head:-2,lift:1.3}]],
 sad:[[80,425,630,1060,{head:-3}],[550,910,1040,1490,{lean:1.5}],[835,1210,1320,1780,{nod:2}]],
 celebration:[[0,230,270,550,{nod:1.8}],[190,565,1460,2130,{}],[240,645,915,1480,{lift:2,head:-3.4}],[330,795,1130,1750,{shoulder:-6}],[1030,1380,1460,1900,{nod:2.4,head:2.6}]],
 anticipation:[[0,220,310,730,{nod:1}],[180,480,510,880,{head:-1.6}]]
};
scripts.dino={
 happy:[[0,170,180,340,{nod:3}],[155,478,490,840,{lift:11,lean:-2}],[190,430,920,1340,{}],[300,590,635,1090,{}],[780,930,945,1260,{nod:3}]],
 sad:[[0,290,710,1050,{}],[125,570,880,1400,{nod:5,head:3}],[930,1020,1070,1190,{}],[1080,1360,1480,1790,{head:-2}]],
 thinking:[[0,290,860,1250,{}],[175,670,1190,1620,{head:-5}],[1020,1300,1490,1760,{}],[1420,1610,1640,1800,{nod:3}],[1620,1930,2020,2410,{head:3}]],
 talking:[[0,385,480,940,{head:3}],[275,645,710,1270,{}],[890,1240,1400,1900,{head:-3}],[1220,1610,1670,2080,{nod:2}]],
 anticipation:[[0,215,310,680,{nod:4}],[240,490,530,760,{}]],
 celebration:[[0,225,240,415,{nod:5}],[235,625,655,1060,{lift:31,lean:-4}],[250,535,890,1230,{}],[325,700,800,1190,{}],[410,780,855,1320,{}],[330,515,1410,1930,{}],[405,535,852,1000,{}],[995,1170,1190,1480,{nod:5}],[1220,1510,1540,1990,{head:3}]]
};
const speech={nandia:[190,490,805,1350,1670,1950],azaa:[320,690,1350,1790],tugo:[255,800,1140,1810,2080],'professor-sendee':[240,575,890,1530,1870,2220],dino:[230,525,1110,1520]};
const pauses={
 tugo:[1370,5460,9680,13200,18560,22800],nandia:[2790,6170,8950,14700,18250,21770],azaa:[3680,8540,15300,20330],'professor-sendee':[1890,7290,12100,17740,23430],dino:[990,4820,9200,13700,16800,21100]
};
const rest={
 tugo:[[2400,2690,3530,3820,{}],[2500,2990,3460,4100,{head:2.8}],[6810,7050,8440,8740,{}],[6990,7510,8590,9160,{head:-2.6}],[15400,15700,16400,16700,{}]],
 nandia:[[810,1120,1790,2050,{}],[930,1350,1690,2340,{head:3.1}],[4580,4880,5530,5960,{head:-2}],[10300,10600,11900,12260,{lean:1.2}],[15950,16400,16800,17450,{head:-2.6}],[19150,19450,20000,20300,{}]],
 azaa:[[4900,5210,6240,6550,{}],[5010,5500,6150,6840,{head:1.4}],[11800,12250,13250,13680,{}],[17620,17950,18800,19100,{}]],
 'professor-sendee':[[3200,3580,3660,4250,{nod:1.6,head:1.6}],[8500,8800,9760,10050,{}],[8630,9070,9710,10260,{head:2}],[15100,15500,16300,16800,{}]],
 dino:[[1500,2100,2190,3000,{head:2}],[3470,3800,4450,4850,{}],[6450,7050,7220,7890,{head:-3}],[11400,11900,12200,12660,{}],[18100,18350,19400,19700,{}]]
};
function duration(id,action){return action==='idle'?25000:action==='focus'?1080:Math.max(...scripts[id][action].map(r=>r[3]))}
function acting(id,action,t,clock){
 const a={x:0,lift:0,lean:0,head:0,nod:0,shoulder:0};
 function layer(seq,time,w=1){
 for(const [start,peak,hold,end,values] of seq){
 if(time<=start||time>=end)continue;
 const weight=w*windowed(time,start,peak,hold,end);
 for(const k in values)a[k]+=values[k]*weight
 }}
 const phase=pauses[id][0],b=(clock+phase*2)%13900;
 const breath=windowed(b,0,1670,1870,4020)+.82*windowed(b,4500,6370,6440,9120)+windowed(b,9500,11020,11300,13900);
 a.nod=-breath*.84;a.shoulder=breath*.74;
 if(id!=='dino')a.lift=breath*.78;
 const active=action==='idle'?0:windowed(t,0,230,duration(id,action)-285,duration(id,action));
 layer(rest[id],clock%25000,1-active);

 if(action==='focus')a.nod+=1.3*windowed(t,0,285,610,1080);
 else if(action!=='idle')layer(scripts[id][action],t);
 if(action==='talking')for(const u of speech[id])a.nod+=.55*windowed(t,u-115,u,u+25,u+170);
 if(id==='dino'&&action==='celebration')a.lift+=5*windowed(t,1090,1290,1300,1550);
 if(id==='dino'&&action==='sad')a.nod+=3*windowed(t,200,520,750,1300);

 // Only the common root can move independently. No extrapolated joint data.
 return {frame:selected(id,action,t,clock),lift:a.lift-a.nod*.68,
         angle:a.lean*.68+a.head*.48,x:a.shoulder*.12}
}
const events5={QuestionDisplayed:'talking',AnswerSelected:'focus',CorrectAnswer:'happy',IncorrectAnswer:'sad',LessonCompleted:'celebration',AnimationCompleted:'idle'};
function blendedPose(id,action,time,clock,from){
 const pose=acting(id,action,time,clock);
 if(from){
 const k=smoothStep(time/({nandia:175,tugo:203,azaa:285,'professor-sendee':245,dino:170}[id]));
 if(k<1)for(const key of ['lift','angle','x'])pose[key]=from[key]+(pose[key]-from[key])*k
 if(k<.5)pose.frame=from.frame;
 }return pose
}
function performer(id,prior){
 let clock=prior?.clock||0,action='idle',time=0,from=prior?.pose,lastFocus=-Infinity;
 const sample=()=>blendedPose(id,action,time,clock,from);
 function send(event){
 const next=events5[event]||event;
 if(event==='AnswerSelected'){
 if(['happy','sad','celebration'].includes(action)||clock-lastFocus<3600)return;
 lastFocus=clock;
 }
 from=sample();time=0;action=next
 }
 return {send,sample,get clip(){return action},get clock(){return clock},
 advance(dt){
 clock+=dt;time+=dt;
 if(action!=='idle'&&time>=duration(id,action))send('AnimationCompleted');
 return sample()
 }}
}
