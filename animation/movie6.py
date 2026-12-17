from playwright.sync_api import sync_playwright
from pathlib import Path
import os,base64,subprocess,sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu','--js-flags=--jitless'])
 p=b.new_page()
 p.goto((Path(__file__).resolve().parent/'Dinolingo-Studio-V6.html').resolve().as_uri());p.wait_for_function('ready')
 p.evaluate("""()=>{
 playing=false;sync();
 const c=document.createElement('canvas').getContext('2d'),buf=document.createElement('canvas'),g=buf.getContext('2d');
 buf.width=buf.height=320;
 const list=[[0,'idle'],[3200,'talking'],[6100,'focus'],[7300,'thinking'],[10300,'happy'],[12100,'sad'],[14200,'anticipation'],[15300,'celebration'],[17800,'idle']];
 window.capture=(ms,id)=>{
 const solo=id!=='all',w=solo?768:1280,h=solo?424:696;
 if(c.canvas.width!==w){c.canvas.width=w;c.canvas.height=h}
 const [begin,act]=list.filter(x=>x[0]<=ms).pop();
 c.fillStyle='#13232b';c.fillRect(0,0,w,h);c.fillStyle='#bafa6c';c.font='bold 24px sans-serif';
 if(!solo){
 c.textAlign='left';c.fillText('Dinolingo',32,40);c.textAlign='right';c.fillStyle='#f4fbff';c.fillText(labels[act],1248,40);
 c.fillStyle='#354b54';c.fillRect(32,61,1216,2);c.fillRect(32,376,1216,1);
 c.fillStyle='#bafa6c';c.fillRect(32,61,1216*ms/18800,2);
 c.textAlign='center';c.font='bold 19px sans-serif';
 for(const [k,who] of ids.entries()){
 const x=79+k*237,t=ms-begin;
 c.fillStyle='#d7e8ef';c.fillText(names[who],x+118,98);
 legacy.paintActor(g,who,oldImgs[who],legacy.acting(who,act,t,ms));c.drawImage(buf,x-13,105,264,264);
 paintActor(g,who,imgs[who],acting(who,act,t,ms));c.drawImage(buf,x-13,395,264,264);
 }
 c.fillStyle='#adc3d0';c.fillText('V5',50,240);c.fillStyle='#bafa6c';c.fillText('V6',50,528)
 }else{
 for(const [i,rate] of [1,.25].entries()){
 const t=(ms*rate)%2400-360;
 const a=acting(id,'happy',t,ms*rate);
 a.blink=Math.max(a.blink,windowed((ms*rate)%2400,120,190,209,295));
 paintActor(g,id,imgs[id],a);c.drawImage(buf,i*384,0,384,384);
 c.font='bold 20px sans-serif';c.textAlign='center';c.fillText(names[id]+'    '+rate+'×',192+384*i,394)
 }}
 return c.canvas.toDataURL('image/jpeg',.975).split(',')[1]
 }
 }""")
 for id in (sys.argv[1:] or ['all','tugo','nandia']):
  name='Dinolingo-V5-vs-V6' if id=='all' else id.title()+'-V6'
  proc=subprocess.Popen(('ffmpeg -loglevel error -y -framerate 60 -f image2pipe -i - -c:v libx264 -threads 4 -preset veryfast -crf 16 -pix_fmt yuv420p -movflags +faststart '+name+'.mp4').split(),stdin=subprocess.PIPE)
  for i in range(1128 if id=='all' else 576):proc.stdin.write(base64.b64decode(p.evaluate('a=>capture(...a)',[i*1000/60,id])))
  proc.stdin.close();assert proc.wait()==0
