// Deterministic browser clock. No network or student data.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const source=require('node:fs').readFileSync(require.resolve('../competition-v2'),'utf8')
const cutoff=Date.parse('2026-06-07T16:00:00Z')
const storage=new Map(),calls=[],timers=new Map(),events=new EventTarget()
let now=cutoff-3600000,seq=0,uid='A',failure=false
const account={
  get isGoogle(){return !!uid},
  pending:()=>[...storage.keys()].filter(k=>k.startsWith(uid+':xp-')).map(k=>k.slice(2)),
  change(k,v){if(v==null)storage.delete(uid+':'+k);else storage.set(uid+':'+k,v)},
  read:k=>storage.get(uid+':'+k),warn:()=>{},
  async weekly(b){
    assert.equal(b.action,'sync')
    assert(b.events.length)
    calls.push(b.events.map(e=>e.key).join(','))
    if(failure)throw Error('offline')
    return {accepted:b.events.map(e=>e.key),rejected:[]}
  }
}
const navigator={onLine:true}
const ctx={account,navigator,document:events,crypto:require('node:crypto'),Date:{now:()=>now},
  addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),
  setTimeout(fn,ms){timers.set(++seq,{fn,at:now+ms});return seq},clearTimeout:id=>timers.delete(id)}
async function advance(ms){
  const until=now+ms
  for(;;){
    const pair=[...timers.entries()].sort((a,b)=>a[1].at-b[1].at)[0]
    if(!pair||pair[1].at>until)break
    timers.delete(pair[0]);now=pair[1].at
    await pair[1].fn()
    await new Promise(resolve=>setImmediate(resolve))
  }
  now=until
}
async function test(){
 const load=()=>vm.runInNewContext(source+'\ncontest',{...ctx})
 let client=load(),stop=client.start()
 await advance(600000)
 assert.equal(calls.length,0)
 client.queue('first',[],'A')
 client.queue('second',[],'A')
 await advance(179999)
 assert.equal(calls.length,0)
 failure=true
 await advance(1)
 assert.equal(calls.length,1)
 failure=false
 await advance(5000)
 assert.equal(calls.length,2)
 assert.equal(calls[0],calls[1])
 assert.equal(calls[0].split(',').length,2)
 navigator.onLine=false
 client.queue('third',[],'A')
 stop()
 uid='B';navigator.onLine=true
 stop=load().start()
 await advance(500000)
 assert.equal(calls.length,2)
 stop();uid='A'
 client=load();stop=client.start()
 await advance(0)
 assert.equal(calls.length,3)
 stop();uid=null
 client.queue('guest',[],null)
 assert.equal(storage.size,0)
 uid='A';now=cutoff-45000
 client=load();stop=client.start()
 await advance(0)
 client.queue('fourth',[],'A')
 await advance(20000)
 assert.equal(calls.length,4)
 await advance(600000)
 assert.equal(calls.length,4)
 stop()
 console.log('OK idle, batching, backoff, retry keys, offline reopen, accounts, guest and cutoff')
}
test().catch(e=>{console.error(e);process.exitCode=1})
