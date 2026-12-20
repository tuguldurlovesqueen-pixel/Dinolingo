// Shared wire format for weekly API and browser. Keep indices stable across releases.
(function(){
  const limits=Object.freeze({skin:15,body:6,eyes:13,mood:57,dye:16,hair:72,
    frameTint:8,frames:7,detail:3,ear:7,nose:4,facialTint:13,beard:7,
    cap:9,hat:12,fabric:9,bg:24,shirt:5,extra:3})
  const sizes=Object.values(limits)
  const legacy=[8,4,6,6,8,10,4,4,5,4,5,8,10,10,4]
  function valid(a){
    if(!a||Object.getPrototypeOf(a)!==Object.prototype||Object.keys(a).length!==2||
      !Object.hasOwn(a,'v')||!Object.hasOwn(a,'p'))return false
    if(a.v===1)return typeof a.p==='string' && a.p.length===legacy.length &&
      legacy.every((n,i)=>a.p.charCodeAt(i)>=48 && a.p.charCodeAt(i)<48+n)
    return a.v===2 && Array.isArray(a.p) && a.p.length===sizes.length &&
      sizes.every((n,i)=>Number.isInteger(a.p[i]) && a.p[i]>=0 && a.p[i]<n)
  }
  // Map existing portraits without writing to the account until its owner saves.
  function read(a){
    if(!valid(a))return null
    if(a.v===2)return a.p
    const [s,b,e,m,f,d,g,r,t,c,x,y,u,v,q]=Array.from(a.p,Number)
    const fabric=[2,1,0,6,5,4,2,8,8,7],cap=[2,1,0,6,5,4,2,8,8,7]
    return [[14,13,10,8,6,5,1,0][s],[0,2,3,5][b],[0,4,5,3,7,6][e],
      [6,8,20,28,11,54][m],[0,1,7,8,10,5,12,13,14,15][d],
      [0,10,14,33,43,40,31,12][f],7,[0,3,2,4][g],[0,2,2,1][q],
      [0,1,4,0,0][x],0,[0,1,5,6,8,4,3,10,11,12][d],[0,1,2,3][r],
      cap[v],[0,1,5,6,2][t],fabric[u],[7,9,13,15,16,21,4,6][y],c+1,[0,0,0,1,2][x]]
  }
  const schema=Object.freeze({limits,valid,read})
  if(typeof module==='object'&&module.exports)module.exports=schema
  else window.DinoAvatar=schema
})()
