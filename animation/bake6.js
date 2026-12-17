// Compile masked source art into a single sheet per actor, outside the frame loop.
function bake(id,img){
 const m=rigs[id],d=id==='dino';
 const out=document.createElement('canvas');out.width=1024;out.height=1024;
 const g=out.getContext('2d',{willReadFrequently:true});
 const tile=(i,fn)=>{g.save();g.translate(256*(i%4),256*(i>>2));fn();g.restore()};
 function draw(n,x=0,y=0){
 if(d)g.drawImage(img,x,14+y,256,228);
 else g.drawImage(img,n%4*256,(n>>2)*256,256,256,x,y,256,256)
 }
 function part(i,arr){if(!arr)return;const [n,path]=arr;tile(i,()=>{g.clip(new Path2D(path));draw(n)})}
 part(0,[m.bodyCell||0,m.body]);part(1,[0,m.head]);part(2,m.upper);part(3,m.lower);part(4,m.hand);
 if(m.back)part(5,m.back);
 if(m.extra)part(6,m.extra);
 if(d){
 tile(0,()=>{g.drawImage(img,91,218,21,46,41,145,14,29)});
 // Separate the mascot's pupil with its native catchlight. Use its own
 // eyelid colour and jumping expression for the closed-eye and mouth ink.
 for(const [i,x] of [75,155].entries()){
 tile(8+i,()=>{g.beginPath();g.roundRect(x-24,74.5,48,61,24);g.clip();draw(0);
 g.drawImage(img,Math.round((x+(i?18:-19))*420/256),148,2,4,x-17,85,35,41)});
 tile(10+i,()=>{g.beginPath();g.rect(x-17,85,35,41);g.clip();draw(0)});
 tile(i?7:12,()=>{g.beginPath();g.roundRect(x-24,74.5,48,61,24);g.clip();
 g.drawImage(img,Math.round((x-26)*420/256),136,3,7,x-25,74,51,63);
 g.translate(x,105);g.rotate(-.115);g.drawImage(dinoPoses[0],i?129:61,i?71:64,34,26,-19,-14,38,29)});
 const off=i?7:12,tx=off%4*256,ty=(off>>2)*256;
 const green=g.getImageData(tx+x-19,ty+92,1,1).data;const q=g.getImageData(tx+x-22,ty+88,44,34);
 for(let j=0;j<q.data.length;j+=4)if(q.data[j+2]>67||q.data[j+1]>128)q.data.set(green,j);
 g.putImageData(q,tx+x-22,ty+88)
 }
 tile(14,()=>{g.translate(115,137);g.rotate(-.12);g.drawImage(dinoPoses[0],85,100,46,41,-23,-6,46,41)});
 const q=g.getImageData(512+87,768+127,56,52);
 for(let j=0;j<q.data.length;j+=4)if(q.data[j+1]>q.data[j]*.77)q.data[j+3]=0;
 g.putImageData(q,512+87,768+127)
 }
 if(!d){
 // Only the aperture moves. Sample native sclera adjacent to each pupil.
 for(const [i,eye] of m.eyes.entries()){
 const [x,y,rx,ry,angle]=eye.p;
 const path=new Path2D(eye.path);
 tile(8+i,()=>{g.clip(path);draw(0);g.beginPath();g.ellipse(x,y,rx+.8,ry+.8,angle,0,7);g.clip();
 const [sx,sy]=eye.white||[i?176:126,i?84:94];
 g.drawImage(img,sx,sy,2,2,x-14,y-14,28,28)});
 tile(10+i,()=>{g.clip(path);g.beginPath();g.ellipse(x,y,rx+.35,ry+.35,angle,0,7);g.clip();draw(0)});
 tile(i?7:12,()=>{g.clip(new Path2D(eye.closed||eye.path));draw(9,...eye.lid)})
 }
 const [x,y,w,h]=m.lips;
 for(const [k,n] of [m.smile??0,8,10].entries())tile(13+k,()=>{g.beginPath();g.roundRect(x,y,w,h,5);g.clip();draw(n,...(m.mouthShift?.[k]||[0,0]))});
 // Separate mouth ink from the clean plate using the native smile and
 // concern exposures. Keep all skin detail outside the original mouth.
 const read=(k)=>g.getImageData((k%4)*256+x,(k>>2)*256+y,w,h);
 const shapes=[13,14,15].map(read);
 const head=read(1),land=m.mouth;
 const ink=(a,i)=>a[i+1]<137&&a[i]-a[i+1]>59&&a[i+2]<125;
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
  const j=(v*w+u)*4;
  if(Math.abs(x+u-land[0])>w/2-1||Math.abs(y+v-land[1])>h/2-1)continue;
  if(!ink(head.data,j)&&!(head.data[j+1]<170&&head.data[j]-head.data[j+1]>62))continue;
  let replacement=shapes.find(q=>q.data[j+1]>157&&q.data[j]>220);
  let p=j;
  if(!replacement){
   replacement=shapes[0];
   for(let r=1;r<w;r++){
    const pos=[u+r,u-r].find(l=>l>=1&&l<w-1&&replacement.data[(v*w+l)*4+1]>157&&replacement.data[(v*w+l)*4]>220);
    if(pos!=null){p=(v*w+pos)*4;break}
   }
  }
  head.data.set(replacement.data.subarray(p,p+4),j)
 }
 g.putImageData(head,256+x,y);
 for(let k=0;k<3;k++){
 const q=shapes[k],a=q.data;
 for(let j=0;j<a.length;j+=4){
 const u=j/4%w,v=Math.floor(j/4/w);
 if(!ink(a,j)||u<1||u>=w-1||v<1||v>=h-1)a[j+3]=0;
 }
 g.putImageData(q,(k+1)*256+x,768+y)
 }
 }
 if(id==='nandia'){
 for(const [n,lim] of [[2,199],[3,203],[4,168]]){
 const x=n%4*256,y=(n>>2)*256;
 const layer=g.getImageData(x,y,256,256),data=layer.data;
 for(let i=0;i<data.length;i+=4){
 if(data[i]<lim||data[i+1]<lim-40)data[i+3]=0;
 }
 g.putImageData(layer,x,y)
 }
 }
 return out
}
