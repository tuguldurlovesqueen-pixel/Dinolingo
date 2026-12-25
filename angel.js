// Presentation only. The weekly service supplies the permitted choices.
window.DinoAngel=function(R){
 const h=R.createElement
 const path=(d,props)=>h('path',{d,...props})
 const svg=(className,viewBox,...children)=>h('svg',{className,viewBox,'aria-hidden':true},...children)
 const star=(x,y,s=1)=>h('g',{transform:'translate('+x+' '+y+') scale('+s+')'},
  path('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10Z',{className:'aStar',fill:'#fffef2',stroke:'#ffac09',strokeWidth:1.5,strokeLinejoin:'round'}))
 function ring(){
  return h('g',{className:'aRing'},h('g',{transform:'rotate(-9 100 15)'},
   h('ellipse',{cx:100,cy:15,rx:30,ry:6,fill:'none',stroke:'#ffad0b',strokeWidth:4}),
   path('M71 14Q82 7 127 13',{fill:'none',stroke:'#ffe97a',strokeWidth:1.8}),star(124,11,.81)))
 }
 function wing(right,badge=false){
  return h('g',{transform:right?'translate(200 0) scale(-1 1)':undefined},
   path(badge?'M25 30C12 30 6 18 4 24Q1 33 13 37C1 35 7 45 16 45Q8 49 23 52L29 42Z':
    'M62 83C44 87 23 84 34 76C16 77 11 67 23 66C8 62 0 48 7 44C13 40 18 51 36 53C56 56 54 69 62 83Z',
    {className:'aWing',stroke:badge?'#ffcfde':'#ff8fb0',strokeWidth:badge ? .85 : 2,fill:'#fff',strokeLinejoin:'round'}))
 }
 function Badge({kind,compact}){
  if(kind==='butter_chicken_slayer')return h('img',{className:'slayerBadge'+(compact?' compact':''),
   src:'./assets/badges/butter-chicken-slayer.webp',width:88,height:36,alt:'Butter Chicken Slayer',draggable:false})
  if(kind==='developer')return h('small',{className:'ownerBadge'},'Developer')
  if(kind!=='angel')return null
  return h('span',{className:'angelBadge'+(compact?' compact':''),role:'img','aria-label':'Angel'},
   svg('aSeal','0 0 200 70',wing(false,true),wing(true,true),
    h('rect',{x:15,y:19,width:170,height:45,rx:23,fill:'#b00846',stroke:'white',strokeWidth:3}),
    h('rect',{x:16.5,y:20.5,width:167,height:40,rx:20,fill:'#df4073'}),
    h('g',{stroke:'white',strokeWidth:6.5,strokeLinecap:'round',strokeLinejoin:'round',fill:'none'},
     path('M49 48L59 28L69 48M53 42H65 M77 48V35M77 41C77 32 90 32 90 41V48 M113 35V49Q112 59 100 54 M146 28V44Q146 48 150 48'),
     path('M123 40H137C137 30 122 30 122 41Q122 52 135 47',{strokeWidth:5.2}),
     h('circle',{cx:105.5,cy:41,r:7})),
    h('g',{transform:'translate(30 3) scale(.7)'},ring())))
 }
 function Regalia(){
  return h(R.Fragment,null,
   svg('aWings','0 0 200 100',wing(false),wing(true)),
   svg('aHalo','0 0 200 100',ring()))
 }
 function Sky({map=false}){
  const upper=side=>svg('aCloud high '+side,'0 0 195 110',
   path('M-5 2Q36 -2 54 34Q90 19 107 59Q124 54 135 71Q155 81 179 78Q159 99 126 95Q96 119 55 99Q24 115 -5 105Z',{fill:'#ffdae2'}),
   path('M-5 2Q36 -2 54 34Q90 19 107 59Q124 54 135 71Q155 81 179 78Q163 90 130 84Q114 98 90 80Q62 89 40 65Q26 75 -5 68Z',{fill:'#fff3e4',stroke:'#fffdf6',strokeWidth:3}))
  const cloud=side=>svg('aCloud '+side,'0 0 360 138',
   path('M-10 8Q43 1 70 47Q111 33 130 67Q175 52 205 95Q248 76 286 113Q325 99 354 141H-10Z',{fill:'var(--cloud-back)',stroke:'#fffaf5',strokeWidth:5}),
   path('M-8 50Q48 41 75 89Q116 67 145 110Q197 75 238 124Q295 107 311 145H-8Z',{fill:'var(--cloud-front)',stroke:'white',strokeWidth:4}))
  const feather=side=>svg('aFeather '+side,'0 0 60 40',path('M2 36Q19 34 29 24L43 13Q35 22 19 32Q37 33 47 22L40 24Q55 17 54 5Q50 -1 35 9L28 18L30 12Q15 22 14 31L2 34Z',{fill:'white'}))
  return h('div',{className:'aSky'+(map?' aMap':''),'aria-hidden':true},
   cloud('left'),cloud('right'),map&&upper('left'),map&&upper('right'),
   map?svg('aLights','0 0 1000 300',star(205,62,1.4),star(804,126,1.5),star(358,253,1.4)):svg('aLights','0 0 1000 250',star(159,65,1.6),star(280,118),star(765,63,1.7),star(834,140)),
   map&&feather('left'),map&&feather('right'),map&&feather('low'))
 }
 function Preview({ui=false}){
  return h('div',{className:'angelPreview'+(ui?' miniUI':''),'aria-hidden':true},h(Sky),h(Regalia))
 }
 function GiftPortrait({children,studio=false}){
  const p=children.props.p
  const tall=p&&(p[14]>=10||(!p[14]&&[3,13,17,18,20,22,23,47,53,54,55,59,65].includes(p[5])))
  return h('div',{className:'aScene'+(studio?' studio':'')+(tall?' tall':'')},h(Sky),
   h('div',{className:'aFigure'},h(Regalia),children))
 }
 return {Badge,Regalia,Sky,Preview,GiftPortrait}
}
