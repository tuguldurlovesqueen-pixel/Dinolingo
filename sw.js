const CACHE='dinolingo-mobile-quiz-motion-v1',paths=["assets/0539fca080dc3527baf8.webp", "assets/08187fa87778fd09da5f.webp", "assets/0a95d0fdef408290e860.webp", "assets/0bc6731eed6ae462dbcc.webp", "assets/0df13efdf73c243085eb.webp", "assets/16e5f15f61b65bce3082.webp", "assets/181f580a0d3a3cd9eb96.png", "assets/1f406cdffb8b8e730df9.png", "assets/2164de455d8435cf5045.webp", "assets/27d1ce1d7af0e8817a26.webp", "assets/29cae02adb04de29222f.webp", "assets/29eb9ebe48f8ad30e2c7.webp", "assets/2a132296b0d07e75cff9.webp", "assets/2d2faa7b4150efa8f176.webp", "assets/312f3e3c1b92b67557ff.webp", "assets/324e2475b87b4a96dfbb.webp", "assets/3447b7e740091767f863.webp", "assets/354426123a4e14080707.webp", "assets/372b828f33c61b109cf1.webp", "assets/3985f0912dbea31ae337.webp", "assets/4742a55e0b7f464a1948.webp", "assets/49c5b3cea19fd33e423b.webp", "assets/4d90c85340fdafbdcc9b.webp", "assets/51cc55128ce8ef4210de.webp", "assets/550251eb28f5c9dea9f5.png", "assets/59085972ca0671580a7f.webp", "assets/5b69535df467d4780868.webp", "assets/5c084da16b0124353b89.webp", "assets/5e1bcaf23b1f396ec318.webp", "assets/5e5ec9a0bd07d26960a4.wav", "assets/5ed929b210db4351f3b3.webp", "assets/618fa2c5005d8bc1e902.png", "assets/625e75feb2ead58de160.png", "assets/63693883a7ab73ae598d.webp", "assets/6457304008a4b75955c4.webp", "assets/65e6d19fe5702f8abc01.webp", "assets/662e70739582aa4dd99b.webp", "assets/6823c6d710cf4c75f920.webp", "assets/6e7461ea2d9c3f692e0a.webp", "assets/72aa9332711b7443df11.webp", "assets/7ac54725a32aa0cc90ba.wav", "assets/7e753c037dc301762288.webp", "assets/7eb2a568524b21ff5dd9.webp", "assets/809560df1dfb781d9725.webp", "assets/846c8b3f1d29cb83e34c.webp", "assets/8ad87c0046eb0bf9599f.webp", "assets/8adbd558c4b651ad034c.png", "assets/8bc4c4d9945a5fbb01fc.wav", "assets/8c1a1c00c49939d83473.webp", "assets/9356678e2f0dba0b3731.png", "assets/9755ec0b97b2163af11b.webp", "assets/98004a0b04883dbf3c88.webp", "assets/9a9ad95270715ebeaa4d.webp", "assets/a07b834979dbaa09dd87.webp", "assets/a4189b7bbdbe2a2015e8.webp", "assets/a745cb5d8a2bc802ad0a.webp", "assets/a99ee450bacc9884091e.webp", "assets/af9d0a8161307a07c333.webp", "assets/b25bc87c78d2a0624278.webp", "assets/b579443c14b0676e44db.webp", "assets/b6c5bb0405ebdaea8f78.webp", "assets/b93635e4e336ce18585c.webp", "assets/b95abf0628c2a6a45504.webp", "assets/bd6f0be41b956fcc289a.webp", "assets/be6ae1086433f614b2c7.webp", "assets/c1d6f02533fa86040b63.webp", "assets/c2cbdf36f753f532f94d.png", "assets/c2d59c9853c2dbe180e2.webp", "assets/c38629f4e367e4668b2f.webp", "assets/ca18728a1a9582d1af31.webp", "assets/cb4c26a45664d3abc80a.webp", "assets/cc0094fe451eebb7c99d.webp", "assets/d0084961c2dad1768b87.webp", "assets/d1f35417063304c34a77.webp", "assets/d760aa74f9365ce57e94.webp", "assets/d8d569d26c60990db553.webp", "assets/da63bfc5fee3de8a54cd.webp", "assets/db242e0c696a584e2cc7.webp", "assets/e2b89da3427b18039b52.webp", "assets/e40a10548f82eb37c5f0.webp", "assets/e95cffbef741c6ba9848.webp", "assets/ea4e728c84e8f6233f76.webp", "assets/edfa8cfb76cbd7c87913.webp", "assets/f3286b005bb0e6285b3d.webp", "assets/f3762dec62fa37b67161.webp", "assets/f9ffa1ea8f0619b63cf5.webp", "assets/fdcae86ad6feed8381df.webp", "dinolingo-180.png", "dinolingo-192.png", "dinolingo-512.png", "index.html", "manifest.webmanifest", "dinolingo-mask.png"];
const url=name=>new URL(name,self.registration.scope).href;
const staticFiles=new Set(paths.map(url));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{
 for(let i=0;i<paths.length;i+=8)await cache.addAll(paths.slice(i,i+8).map(n=>new Request(url(n),{cache:"reload"})));
 }catch(err){await caches.delete(CACHE);throw err}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('dinolingo-mobile-')&&k!==CACHE)await caches.delete(k);
 await clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('Range'))return;
 const home=r.mode==='navigate'&&(u.pathname===new URL(self.registration.scope).pathname||u.pathname===new URL(url('index.html')).pathname);
 if(!home&&!staticFiles.has(u.href))return;
 e.respondWith((async()=>{
 const c=await caches.open(CACHE);
 return await c.match(home?url('index.html'):r)||fetch(r)
 })())
});
