// Registered atlas. V6 local-space rig sheets.
const modelArt={
 tugo:{src:"./assets/rig6/tugo.png",face:[145,89],base:1},
 nandia:{src:"./assets/rig6/nandia.png",face:[151,96],base:0},
 azaa:{src:"./assets/rig6/azaa.png",face:[140,83],base:0},
 'professor-sendee':{src:"./assets/rig6/professor-sendee.png",face:[146,91],base:0},
 dino:{src:"./assets/rig6/dino.png",face:[116,110],base:0}
};
function smoothStep(n){n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)}
function windowed(t,a,b,c,d){return smoothStep((t-a)/(b-a))*(1-smoothStep((t-c)/(d-c)))}
// Contours and attachment landmarks measured on 256-unit atlas cells.
// All source layers are drawn at native resolution. Angles in degrees.
const rigs={
 tugo:{
 head:'M0 0H256V146H172L156 153H134L121 153H55L45 137H0Z',
 body:'M0 156H80L84 143H157L174 152L190 239H0Z',
 neck:[144,151],s:[173,178],e:[192,205],f:[187,161],w:[211,129],tip:[220,116],
 upper:[0,'M158 174Q166 158 180 163L209 203C213 220 192 226 182 216Z'],
 lower:[9,'M177 153L199 129L203 121L226 134L227 150L198 172Q182 184 175 168Q170 162 177 153Z'],
 hand:[9,'M202 114Q202 96 225 94L243 108L237 135Q219 138 201 118Z'],
 rest:[6,-37,0],neckRange:1,
 eyes:[
 {closed:'M120 86Q133 80 141 81Q149 88 145 101L128 106Q117 101 120 86Z',path:'M121 87 Q130 81 141 83Q148 88 144 100L128 105Q118 100 121 87Z',p:[136,92,7.6,10,-.31],lid:[-2,-3],mid:[133,94]},
 {closed:'M153 74Q160 71 175 70Q184 78 181 91L161 96Q152 91 153 74Z',path:'M154 74 Q160 72 174 71Q183 78 180 90L162 94Q153 91 154 74Z',p:[164.5,84,7.5,10,-.31],lid:[-2,-3],mid:[167,83]}],
 lips:[146,104,30,26],brow:[160,56,9,4],mouth:[161,116],
 }
};
rigs.nandia={
 head:'M0 0H256V148H175L164 142L145 142L133 148H0Z',
 bodyCell:9,body:'M0 190H82L101 194L124 181L124 153L143 136H256V256H0Z',
 back:[0,'M0 133H147V157L127 162L119 191L100 211L91 235H0Z'],
 neck:[154,140],neckRange:.7,s:[119,177],e:[106,212],f:[107,178],w:[94,135],tip:[92,120],
 upper:[0,'M88 213L105 178Q112 159 125 163Q138 167 129 207Q123 233 105 231Q88 231 86 213Z'],
 lower:[9,'M77 149L82 133L105 131Q114 138 122 169Q131 195 113 198Q93 200 77 158Z'],
 hand:[9,'M77 117Q77 106 98 106Q111 109 109 124Q108 136 83 136Q77 131 77 117Z'],
 rest:[3,45,0],
 eyes:[
 {closed:'M119 96Q146 82 158 92Q162 112 143 116Q129 117 119 96Z',path:'M125 101Q139 93 155 94Q160 101 154 109Q136 120 125 101Z',p:[151,98,7.5,10,-.33],lid:[0,-.5],mid:[141,103],white:[139,104]},
 {closed:'M165 86Q179 75 190 78Q197 99 182 102Q167 105 165 86Z',path:'M167 89Q180 82 189 81Q195 94 184 100Q170 106 167 89Z',p:[185,87,6,9,-.25],lid:[0,0],mid:[179,91],white:[174,94]}],
 lips:[155,108,25,21],mouth:[167,118],smile:6,brow:[171,65,7,4]
};
rigs.azaa={
 head:'M0 0H256V132H155L142 136H125L123 141H0Z',
 bodyCell:9,body:'M0 147L112 136L126 126H149L161 141L173 159L188 246H0Z',
 neck:[137,131],neckRange:1,s:[166,164],e:[182,196],f:[182,193],w:[197,173],tip:[212,165],
 upper:[0,'M156 160Q165 140 176 156L192 193Q187 217 172 202Z'],
 lower:[5,'M170 189L188 162L205 180Q196 207 178 209Q165 208 170 189Z'],
 hand:[5,'M190 168Q189 159 198 151L209 142L217 145L211 154L234 155L232 177L201 180Q192 177 190 168Z'],
 rest:[2,-58,-5],
 eyes:[
 {path:'M126 77Q132 75 146 75Q149 95 144 97L130 98Q125 93 126 77Z',p:[142.4,82,5,8.3,-.02],lid:[0,0],mid:[137,86],white:[130,85]},
 {path:'M159 75Q166 73 178 73Q184 92 176 95L165 96Q158 92 159 75Z',p:[175,80,5,8.5,-.03],lid:[0,0],mid:[169,84],white:[163,84]}],
 lips:[139,101,26,20],mouth:[152,110]
};
rigs['professor-sendee']={
 head:'M0 0H256V147H178L160 142H140L120 148H54L0 114Z',
 body:'M0 136H175L189 168L187 242H0Z',
 back:[0,'M158 137H221V178L205 193L171 180Z'],
 neck:[150,139],neckRange:.69,s:[181,166],e:[192,201],f:[190,191],w:[201,186],tip:[222,180],
 upper:[0,'M169 168Q179 147 190 166L206 200Q201 218 179 210Z'],
 lower:[5,'M175 195L192 176L210 197L188 209Q173 211 175 195Z'],
 hand:[5,'M197 181L205 168L220 162L228 166L224 173L237 173L239 191Q224 202 207 196L198 192Z'],
 rest:[-5,-42,4],
 eyes:[
 {closed:'M111 88Q141 69 154 82Q162 107 141 110Q120 114 111 88Z',path:'M120 93Q132 81 149 83Q156 103 141 106Q125 110 120 93Z',p:[145,89,7.1,10.4,-.43],lid:[0,0],mid:[136,93],white:[129,96]},
 {closed:'M157 77Q170 62 185 68Q196 93 179 98Q162 102 157 77Z',path:'M161 80Q173 72 183 71Q193 92 177 94Q166 96 161 80Z',p:[179,79,6.1,10,-.4],lid:[0,0],mid:[174,83],white:[168,84]}],
 lips:[150,101,29,23],mouth:[164,113],smile:6,brow:[164,57,10,4]
};
rigs.dino={
 body:'M53 129L78 144H142L174 132V170L195 186Q187 203 161 214L160 220V251H51L53 204Q42 194 32 178L55 164Z',
 head:'M0 0H256V127H198L192 141Q177 154 143 156L131 159H98Q59 159 32 136L0 132Z',
 upper:[0,'M0 133H32Q59 140 66 167L67 188Q48 207 0 208Z'],
 lower:[0,'M194 133H256V226H179L156 205L159 181Z'],
 extra:[0,'M159 151Q171 133 197 134L229 183Q231 212 175 202L164 190Z'],
 neck:[114,133],s:[31,135],e:[198,136],tail:[180,185],tip:[5,192]
};
const rad=Math.PI/180;
function hinge(c,[x,y],angle){c.translate(x,y);c.rotate(angle*rad);c.translate(-x,-y)}
function renderRig(c,id,art,a,debug=false){
 const m=rigs[id];
 const stamp=(n,x=0,y=0)=>c.drawImage(art,n%4*256,(n>>2)*256,256,256,x,y,256,256);
 const marker=([x,y])=>{if(!debug)return;c.save();c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fillStyle='#19e5ee';c.fill();c.lineWidth=1;c.strokeStyle='#14324a';c.stroke();c.restore()};
 c.save();c.translate(a.x,-a.lift);hinge(c,[128,235],a.lean);
 if(id==='dino'){mascot(c,m,a,stamp,marker,art);c.restore();return}
 if(m.back)stamp(5);
 stamp(0);
 c.save();c.translate(0,a.nod);hinge(c,m.neck,a.head*m.neckRange);stamp(1);
 for(const [i,eye] of m.eyes.entries()){
 const [x,y]=eye.mid,blink=a.blink;
 c.save();c.clip(new Path2D(eye.closed||eye.path));
 if(blink>.001){c.save();if(blink<.78){
 c.beginPath();c.rect(x-24,y-23,48,11+25*blink);
 c.rect(x-24,y+17-17*blink,48,22);c.clip()
 }stamp(i?7:12);c.restore()}c.clip(new Path2D(eye.path));
 if(blink<.78){
 const top=y-16+23*blink;
 c.beginPath();c.moveTo(x-23,top+5);c.quadraticCurveTo(x,top-8,x+23,top-5);c.lineTo(x+23,y+17-19*blink);c.quadraticCurveTo(x,y+22-21*blink,x-23,y+17-19*blink);c.closePath();c.clip();
 stamp(8+i);stamp(10+i,a.gaze,a.down);
 }c.restore()
 }
 if(m.brow&&Math.abs(a.brow)>.01){
 const [x,y,w,h]=m.brow;c.save();c.beginPath();c.ellipse(x,y,w,h+2,-.15,0,7);c.clip();stamp(1,0,-a.brow);c.restore()
 }
 // One mouth drawing only. A narrow passing shape bridges the two exposures.
 const [x,y,w,h]=m.lips,[mx,my]=m.mouth;
 const q=Math.min(1,Math.abs(a.mouth));
 const exposed=q>.24,cell=exposed?(a.mouth<0?15:14):13;
 c.save();c.translate(mx,my);
 c.scale(exposed?.76+.24*(q-.24)/.76:1-q,.62+(exposed?.38*(q-.24)/.76:.38*(1-q/.24)));
 c.drawImage(art,(cell%4)*256+x,768+y,w,h,x-mx,y-my,w,h);
 c.restore();
 c.restore();marker(m.neck);
 if(m.extra)stamp(6);
 c.save();hinge(c,m.s,m.rest[0]+a.shoulder);stamp(2);marker(m.s);
 c.translate(m.e[0]-m.f[0],m.e[1]-m.f[1]);
 hinge(c,m.f,m.rest[1]+a.elbow);stamp(3);marker(m.f);
 hinge(c,m.w,m.rest[2]+a.wrist);stamp(4);marker(m.w);
 const tip=c.getTransform().transformPoint(new DOMPoint(...m.tip));
 c.restore();c.restore();return tip
}
function mascot(c,m,a,stamp,marker,art){
 const rotate=(n,p,angle)=>{c.save();hinge(c,p,angle);stamp(n);c.restore()};
 rotate(3,m.tail,a.tail*.62);stamp(0);rotate(2,m.s,a.shoulder*.85);rotate(6,m.e,-a.elbow*.6);
 c.save();c.translate(0,a.nod*.65);hinge(c,m.neck,a.head*.77);stamp(1);
 for(const [i,x] of [75,155].entries()){
 c.save();
 if(a.blink>.001){
 stamp(i?7:12);
 if(a.blink<.74){
 // A clear lid until the eye is shut. Sample the same lid outside its ink.
 const tile=i?7:12;
 c.drawImage(art,(tile%4)*256+x-2,(tile>>2)*256+81,4,4,x-22,88,44,34);
 }
 }
 if(a.blink<.74){
 c.beginPath();c.roundRect(x-23,75,46,60,23);c.clip();
 c.beginPath();const height=63*(1-a.blink**1.2/.81**1.2);
 c.roundRect(x-23,105.5-height/2,46,height,Math.min(19,height/2));c.clip();
 stamp(8+i);stamp(10+i,a.gaze,a.down)
 }
 c.restore()
 }
 if(a.mouth>0){c.translate(115,137);c.scale(.68+.32*a.mouth,a.mouth*.85);c.translate(-115,-137);stamp(14)}
 c.restore();for(const p of [m.neck,m.s,m.e,m.tail])marker(p)
}
const gestures={
 tugo:{
 happy:[[0,180,210,410,{shoulder:5,elbow:-7,head:2}],[150,470,790,1240,{shoulder:-34,lift:2,head:-3}],[235,585,780,1360,{elbow:47}],[320,670,775,1290,{wrist:10}],[140,390,980,1430,{mouth:1,brow:1}],[845,1130,1140,1470,{nod:1.8}]],
 celebration:[[0,225,260,470,{shoulder:7,elbow:-8,nod:2}],[245,615,920,1520,{shoulder:-48,lift:4,head:-5}],[340,700,980,1630,{elbow:71}],[450,785,970,1490,{wrist:9}],[300,515,1500,1940,{mouth:1}],[530,640,800,930,{blink:1}],[1110,1350,1440,1850,{nod:2,head:2}]],
 }
};
gestures.nandia={
 happy:[[0,140,155,320,{shoulder:-6,head:2}],[105,410,650,1100,{shoulder:34,head:-4,lift:3,lean:1}],[185,495,645,1210,{elbow:-84}],[305,585,715,1280,{wrist:-13}],[40,265,955,1310,{mouth:1,brow:1.3}],[690,885,920,1200,{head:2}]],
 celebration:[[0,160,190,370,{shoulder:-8,nod:3}],[145,475,880,1400,{shoulder:53,head:-6,lift:5,lean:-1.3}],[250,585,985,1590,{elbow:-111}],[350,675,950,1370,{wrist:-14}],[120,345,1360,1850,{mouth:1}],[430,535,800,940,{blink:1}],[1190,1390,1480,1780,{head:2,shoulder:8}]],
};
gestures.azaa={
 happy:[[60,370,950,1470,{mouth:1}],[120,480,540,1010,{head:3,nod:2.3,lift:-1}],[300,390,455,560,{blink:1}],[410,790,990,1350,{shoulder:-9,elbow:22,wrist:-8}]],
 sad:[[30,235,755,1120,{gaze:-3,down:2,mouth:-1}],[100,600,865,1450,{head:-3.3,lift:-1.4}],[680,772,797,890,{blink:1}],[810,1120,1190,1610,{nod:2.4,head:2,elbow:15}],[975,1280,1490,1800,{mouth:1}]],
 thinking:[[190,485,1440,1810,{gaze:-3,down:1.8}],[380,980,1570,2380,{head:-3,nod:1,elbow:-7}],[1510,1590,1610,1700,{blink:1}],[1710,2010,2100,2590,{nod:1.6}]],
 talking:[[160,550,700,1110,{nod:1.7,head:1.6}],[880,1370,1730,2380,{elbow:23,shoulder:-8,head:-2}],[1670,1980,2010,2460,{nod:1.4,wrist:12}]],
 celebration:[[0,225,255,585,{nod:1.6,lift:-1.2,elbow:-8}],[140,480,1510,2180,{mouth:1}],[320,790,1150,1820,{lift:2.5,head:-3.1,shoulder:-22}],[425,920,1220,1890,{elbow:43,wrist:-9}],[595,720,980,1120,{blink:1}],[1260,1560,1610,2070,{nod:2,head:1.6}]],
 anticipation:[[0,245,345,790,{gaze:-2,nod:1.5,elbow:-5}]]
};
gestures['professor-sendee']={
 talking:[[20,420,660,1110,{shoulder:-27,brow:1.4}],[115,475,755,1190,{elbow:60,wrist:11}],[390,685,745,1100,{head:2,nod:1.5}],[900,1170,1400,1680,{gaze:-4,down:2}],[1270,1690,1950,2480,{elbow:26,shoulder:-18,head:-2.5,lean:1.3}],[1840,2150,2230,2700,{nod:1.8,wrist:-9}]],
 thinking:[[220,480,1240,1560,{gaze:-4,down:2}],[340,895,1260,1890,{head:3.6,elbow:-9}],[1300,1380,1400,1490,{blink:1}],[1450,1840,1950,2410,{brow:1,elbow:18}]],
 happy:[[60,320,950,1490,{mouth:1}],[40,405,490,860,{nod:2.5,head:2.5}],[340,675,800,1370,{shoulder:-13}],[420,790,940,1430,{elbow:28,head:-2,lift:1.3,wrist:-8}]],
 sad:[[20,220,695,1070,{mouth:-1,head:-3,down:1.5}],[550,910,1040,1490,{shoulder:-20,elbow:43,lean:1.5}],[935,1250,1320,1780,{nod:2,mouth:1}]],
 celebration:[[0,200,230,500,{nod:1.8,elbow:-9}],[190,565,1460,2130,{mouth:1}],[240,645,915,1480,{lift:2,head:-3.4,shoulder:-36}],[330,795,1130,1750,{elbow:50,wrist:-15}],[650,760,930,1075,{blink:1}],[1030,1380,1460,1900,{nod:2.4,head:2.6}]],
 anticipation:[[0,220,310,730,{nod:1,elbow:-8}],[180,480,510,880,{brow:1.4,head:-1.6}]]
};
gestures.dino={
 happy:[[0,170,180,340,{nod:3,shoulder:-5}],[155,478,490,840,{lift:11,shoulder:18,lean:-2}],[210,530,580,910,{elbow:10}],[190,430,920,1340,{mouth:1}],[300,590,635,1090,{tail:-16}],[780,930,945,1260,{nod:3}]],
 sad:[[0,290,710,1050,{down:6,gaze:-4}],[125,570,880,1400,{nod:5,head:3,shoulder:-4,tail:4}],[930,1010,1030,1120,{blink:1}],[1080,1360,1480,1790,{mouth:.7,shoulder:10,head:-2}]],
 thinking:[[0,290,860,1250,{gaze:-6,down:-5}],[175,670,1190,1620,{head:-5,shoulder:12,tail:-8}],[1020,1300,1490,1760,{gaze:4,down:-3}],[1420,1610,1640,1800,{nod:3}],[1620,1930,2020,2410,{mouth:1,shoulder:17,tail:-14,head:3}]],
 talking:[[0,385,480,940,{shoulder:15,head:3}],[275,645,710,1270,{tail:-12}],[890,1240,1400,1900,{head:-3,elbow:9}],[1220,1610,1670,2080,{tail:-9,nod:2}]],
 anticipation:[[0,215,310,680,{nod:4,shoulder:-4,tail:-9}],[240,490,530,760,{down:-4}]],
 celebration:[[0,225,240,415,{nod:5,tail:4,shoulder:-5}],[235,625,655,1060,{lift:26,lean:-3}],[250,535,890,1230,{shoulder:30}],[325,700,800,1190,{elbow:18}],[410,780,855,1320,{tail:-21}],[330,515,1410,1930,{mouth:1}],[405,535,852,1000,{blink:1}],[995,1170,1190,1480,{nod:5,tail:4}],[1220,1510,1540,1990,{shoulder:11,head:3,tail:-8}]]
};
const speech={nandia:[190,490,805,1350,1670,1950],azaa:[320,690,1350,1790],tugo:[255,800,1140,1810,2080],'professor-sendee':[240,575,890,1530,1870,2220],dino:[230,525,1110,1520]};
const pauses={
 tugo:[1370,5460,9680,13200,18560,22800],nandia:[2790,6170,8950,14700,18250,21770],azaa:[3680,8540,15300,20330],'professor-sendee':[1890,7290,12100,17740,23430],dino:[990,4820,9200,13700,16800,21100]
};
Object.assign(gestures.tugo,{
 thinking:[[185,405,905,1180,{gaze:-3,down:-1.1}],[355,820,1320,1830,{head:-5,brow:1.3,shoulder:4,elbow:-5}],[1080,1350,1670,1930,{gaze:-3,down:2.1}],[1170,1550,1710,2020,{nod:2.2}],[1710,1780,1810,1890,{blink:1}],[1810,2110,2220,2650,{head:2,mouth:.88,lift:2,shoulder:-17}],[1900,2200,2300,2780,{elbow:27,wrist:6}]],
 sad:[[0,190,790,1200,{mouth:-1,head:3,brow:-1}],[300,655,880,1390,{gaze:-3,down:2,nod:2,elbow:6,shoulder:6}],[800,880,900,1000,{blink:1}],[1100,1380,1450,1800,{elbow:18,shoulder:-12,head:-2}]],
 talking:[[0,245,440,800,{gaze:-3,down:1.9}],[90,430,500,905,{head:3}],[440,810,1030,1410,{shoulder:-20,head:-3,brow:1.1}],[595,945,1095,1530,{elbow:41,wrist:7}],[1310,1580,1630,2110,{nod:1.7}],[1490,1820,1950,2340,{shoulder:-11}],[1640,1930,2050,2420,{elbow:18,wrist:-6}]],
 anticipation:[[0,185,315,715,{shoulder:4,elbow:-7,nod:1.4,head:2}],[280,525,575,820,{brow:1.2}]]
});
Object.assign(gestures.nandia,{
 thinking:[[0,230,620,915,{gaze:-4,brow:1.4}],[180,510,815,1250,{head:5,shoulder:-3,elbow:5}],[860,1140,1350,1790,{mouth:.9,head:-3,lift:2,shoulder:25}],[990,1280,1410,1940,{elbow:-51,wrist:-12}]],
 sad:[[0,185,485,950,{mouth:-1,brow:1.4,head:-3}],[245,620,810,1330,{head:5,gaze:-3,down:1.6,elbow:5}],[705,1010,1190,1510,{shoulder:21,lean:1.1}],[865,1140,1260,1610,{elbow:-49,wrist:7,mouth:.84}]],
 talking:[[0,320,470,830,{lean:1.35,shoulder:21,brow:1.5}],[95,405,545,865,{elbow:-41,wrist:8}],[670,955,1085,1400,{head:4,gaze:-3}],[1060,1380,1560,2080,{head:-3,shoulder:33,lift:2}],[1170,1460,1660,2240,{elbow:-73,wrist:-12}],[1600,1850,1930,2250,{nod:1.6}]],
 anticipation:[[0,185,275,660,{head:3,lift:-2,shoulder:-6,gaze:-2}],[215,450,480,845,{brow:1.3,lean:1,elbow:-10}]]
});
const stillness={
 tugo:[[2400,2640,3530,3760,{gaze:-3,down:2}],[2490,2990,3460,4100,{head:2.8,elbow:5}],[6810,7050,8440,8740,{down:-1.4,gaze:-2,brow:1}],[6990,7510,8590,9160,{head:-2.6}],[15400,15700,16400,16700,{gaze:-3,down:2}]],
 nandia:[[810,1060,1790,2050,{gaze:.6,down:2}],[930,1350,1690,2340,{head:3.1,nod:2,elbow:4}],[4580,4880,5530,5960,{mouth:.62,brow:1.5,head:-2}],[10300,10550,11900,12260,{gaze:-3,lean:.9}],[15950,16400,16800,17450,{head:-2.6,shoulder:4,elbow:-8}],[19150,19450,20000,20300,{down:2}]],
 azaa:[[4900,5150,6240,6550,{gaze:-2,down:1}],[5010,5500,6150,6840,{head:1.4}],[11800,12250,13250,13680,{mouth:.7,elbow:4}],[17620,17850,18800,19100,{gaze:-3}]],
 'professor-sendee':[[3200,3580,3660,4250,{nod:1.6,head:1.6}],[8500,8780,9760,10050,{down:2,gaze:-3}],[8630,9070,9710,10260,{head:2,elbow:-5}],[15100,15500,16300,16800,{mouth:.8,brow:1}]],
 dino:[[1500,2100,2190,3000,{tail:-10,head:2}],[3470,3750,4450,4800,{gaze:-5,down:-3,shoulder:6}],[6450,7050,7220,7890,{head:-3,tail:-8}],[11400,11900,12200,12660,{elbow:8,mouth:.65}],[18100,18350,19400,19700,{gaze:3,down:3,tail:-6}]]
};
const focus6={tugo:{down:1.9,gaze:-2},nandia:{down:1.4,brow:.9},azaa:{down:1.3},'professor-sendee':{down:1.5,nod:.5},dino:{down:4,head:1}};
function duration(id,action){return action==='idle'?25000:action==='focus'?1080:Math.max(...gestures[id][action].map(r=>r[3]))}
function acting(id,action,t,clock){
 const a={tail:0,x:0,lift:0,lean:0,head:0,nod:0,shoulder:0,elbow:0,wrist:0,gaze:0,down:0,blink:0,brow:0,mouth:0};
 function layer(seq,time,factor=1){
 for(const [s,b,h,e,values] of seq){
 if(time<=s||time>=e)continue;
 const w=windowed(time,s,b,h,e)*factor;for(const k in values)a[k]+=values[k]*w
 }}
 const phase=pauses[id][0],b=(clock+phase*2)%13900;
 const breath=windowed(b,0,1670,1870,4020)+.82*windowed(b,4500,6370,6440,9120)+windowed(b,9500,11020,11300,13900);
 a.nod=-breath*.86;a.shoulder=breath*.83;a.elbow=-breath*1.1;
 if(id==='dino')a.tail=-breath*2;else a.lift=breath*.62;
 const d=duration(id,action);
 const active=action==='idle'?0:windowed(t,0,230,d-290,d);
 layer(stillness[id],clock%25000,1-active);
 if(action==='focus')layer([[0,235,525,1080,focus6[id]]],t);
 else if(action!=='idle')layer(gestures[id][action],t);
 if(action==='talking')speech[id].forEach((u,i)=>{
 const beat=windowed(t,u-140,u-35,u+25,u+165);
 a.mouth=Math.max(a.mouth,beat*([1,.62,.85,.96,.68,.89][i]));a.nod+=.6*beat
 });
 for(const start of pauses[id])a.blink=Math.max(a.blink,windowed(clock%24830,start,start+71,start+91,start+178));
 return a
}
const events5={QuestionDisplayed:'talking',AnswerSelected:'focus',CorrectAnswer:'happy',IncorrectAnswer:'sad',LessonCompleted:'celebration',AnimationCompleted:'idle'};
function blendedPose(id,action,time,clock,from){
 const pose=acting(id,action,time,clock);
 if(from){
 const k=smoothStep(time/({nandia:175,tugo:203,azaa:285,'professor-sendee':245,dino:170}[id]));
 if(k<1)for(const key of Object.keys(pose))pose[key]=from[key]+(pose[key]-from[key])*k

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

function paintActor(c,id,art,a,debug=false,original=false,opt={}){
 const m=modelArt[id],s=c.canvas.width/320;
 c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,320,320);c.save();c.translate(160,160);
 c.scale(opt.zoom||1,opt.zoom||1);const [x,y]=opt.face?m.face:[128,128];c.translate(-x,-y);
 const tip=renderRig(c,id,art,a,debug);
 c.restore();
 if(opt.mask){c.save();c.globalCompositeOperation='source-in';c.fillStyle='#29bcc2';c.fillRect(0,0,320,320);c.restore()}
 return tip
}
