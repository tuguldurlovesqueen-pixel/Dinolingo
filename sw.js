const CACHE='dinolingo-weekly-v30';
// Keep these revision keys in sync with the preload and font stylesheet.
const fontCSS='assets/fonts/dinolingo-fonts.css?v=1';
const uiFont='assets/fonts/Dinolingo-UI-Variable.woff2?v=1';
const displayFont='assets/fonts/Dinolingo-Display-Bold.woff2?v=1';
const paths=["crimson.css?v=1","crimson.js?v=1","angel.css?v=1","angel.js?v=1","competition-v2.js", "assets/ranks/bronze.svg", "assets/ranks/silver.svg", "assets/ranks/gold.svg", "assets/ranks/sapphire.svg", "assets/ranks/diamond.svg","avatar-v1.js?v=2","assets/rig6/azaa.png?v=4e756cd053f2","assets/rig6/dino.png?v=7606794eb452","assets/rig6/nandia.png?v=01481a30bf7e","assets/rig6/professor-sendee.png?v=dfdaa42caf44","assets/rig6/tugo.png?v=6f7c8ad37600","assets/0539fca080dc3527baf8.webp","assets/08187fa87778fd09da5f.webp","assets/0df13efdf73c243085eb.webp","assets/16e5f15f61b65bce3082.webp","assets/181f580a0d3a3cd9eb96.png","assets/1f406cdffb8b8e730df9.png","assets/2164de455d8435cf5045.webp","assets/27d1ce1d7af0e8817a26.webp","assets/29eb9ebe48f8ad30e2c7.webp","assets/324e2475b87b4a96dfbb.webp","assets/3447b7e740091767f863.webp","assets/3985f0912dbea31ae337.webp","assets/4742a55e0b7f464a1948.webp","assets/49c5b3cea19fd33e423b.webp","assets/4d90c85340fdafbdcc9b.webp","assets/550251eb28f5c9dea9f5.png","assets/59085972ca0671580a7f.webp","assets/5b69535df467d4780868.webp","assets/5e1bcaf23b1f396ec318.webp","assets/5e5ec9a0bd07d26960a4.wav","assets/5ed929b210db4351f3b3.webp","assets/618fa2c5005d8bc1e902.png","assets/625e75feb2ead58de160.png","assets/63693883a7ab73ae598d.webp","assets/65e6d19fe5702f8abc01.webp","assets/6823c6d710cf4c75f920.webp","assets/7ac54725a32aa0cc90ba.wav","assets/7eb2a568524b21ff5dd9.webp","assets/809560df1dfb781d9725.webp","assets/846c8b3f1d29cb83e34c.webp","assets/8ad87c0046eb0bf9599f.webp","assets/8adbd558c4b651ad034c.png","assets/8bc4c4d9945a5fbb01fc.wav","assets/8c1a1c00c49939d83473.webp","assets/9356678e2f0dba0b3731.png","assets/9755ec0b97b2163af11b.webp","assets/98004a0b04883dbf3c88.webp","assets/9a9ad95270715ebeaa4d.webp","assets/a07b834979dbaa09dd87.webp","assets/a4189b7bbdbe2a2015e8.webp","assets/a745cb5d8a2bc802ad0a.webp","assets/a99ee450bacc9884091e.webp","assets/af9d0a8161307a07c333.webp","assets/b25bc87c78d2a0624278.webp","assets/b579443c14b0676e44db.webp","assets/b6c5bb0405ebdaea8f78.webp","assets/b95abf0628c2a6a45504.webp","assets/bd6f0be41b956fcc289a.webp","assets/be6ae1086433f614b2c7.webp","assets/c1d6f02533fa86040b63.webp","assets/c2cbdf36f753f532f94d.png","assets/ca18728a1a9582d1af31.webp","assets/cb4c26a45664d3abc80a.webp","assets/cc0094fe451eebb7c99d.webp","assets/d1f35417063304c34a77.webp","assets/d760aa74f9365ce57e94.webp","assets/d8d569d26c60990db553.webp","assets/da63bfc5fee3de8a54cd.webp","assets/db242e0c696a584e2cc7.webp","assets/e40a10548f82eb37c5f0.webp","assets/e95cffbef741c6ba9848.webp","assets/f3286b005bb0e6285b3d.webp","assets/f3762dec62fa37b67161.webp","dinolingo-180.png","dinolingo-192.png","dinolingo-512.png","dinolingo-mask.png","index.html","manifest.webmanifest"];
const url=name=>new URL(name,self.registration.scope).href;
const staticFiles=new Set(paths.map(url));
const typography=new Map([[url(fontCSS),'text/css'],[url(uiFont),'font/woff2'],[url(displayFont),'font/woff2']]);
async function cacheTypography(cache,request){
 const response=await fetch(request);
 const type=(response.headers.get('Content-Type')||'').split(';')[0].trim();
 if(response.status===200 && type===typography.get(request.url)){
  await cache.put(request,response.clone()).catch(()=>{});
 }
 return response;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
 for(let i=0;i<paths.length;i+=8)await cache.addAll(paths.slice(i,i+8).map(n=>new Request(url(n),{cache:"reload"})));
 }catch(err){await caches.delete(CACHE);throw err}
 // Reuse the HTTP cache populated by the first page. Optional typography
 // must never prevent a shell upgrade. Display stays lazy.
 await Promise.allSettled([fontCSS,uiFont].map(name=>
  cacheTypography(cache,new Request(url(name),{cache:'force-cache'}))));
 // Activate only after the entire offline release has been stored.
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if((/^dinolingo-weekly-v[0-9]+$/.test(k)||k.startsWith('dinolingo-mobile-')||k.startsWith('dinolingo-map-')||k.startsWith('dinolingo-test-'))&&k!==CACHE)await caches.delete(k);
 // A welcome screen may have loaded Display before this worker controlled it.
 // Only copy a warm HTTP entry here. A miss must not trigger a download.
 const cache=await caches.open(CACHE);
 await cacheTypography(cache,new Request(url(displayFont),{
  mode:'same-origin',cache:'only-if-cached'
 })).catch(()=>{});
 await clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 // Only cache version-pinned public SDK modules, never account requests.
 if(r.method==='GET'&&u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/11.10.0/')&&u.pathname.endsWith('.js')){
  e.respondWith((async()=>{
   const c=await caches.open(CACHE),hit=await c.match(r);
   if(hit)return hit;
   const response=await fetch(r);
   if(response.ok)await c.put(r,response.clone()).catch(()=>{});
   return response;
  })());return;
 }
 if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('Range'))return;
 if(typography.has(u.href)){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   return await cache.match(r)||cacheTypography(cache,r);
  })());
  return;
 }
 const home=u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(url('index.html')).pathname;
 if(!home&&!staticFiles.has(u.href))return;
 e.respondWith((async()=>{
 const c=await caches.open(CACHE);
 if(home){
  // Keep the offline HTML paired with its precached rig sheets.
  try{
   const response=await fetch(r,{cache:'no-cache'});
   if(response.ok)return response;
   return await c.match(url('index.html'))||response;
  }catch(error){
   const offline=await c.match(url('index.html'));
   if(offline)return offline;
   throw error;
  }
 }
 return await c.match(r)||fetch(r)
 })())
});
