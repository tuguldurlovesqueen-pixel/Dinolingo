// Loaded after the account adapter. Local keys are scoped by its Google UID.
const contest=(()=>{
  const period=180000,week=604800000
  let mine=null,checked=0,pendingStatus,offset=0,flushing,timer,failures=0
  const now=()=>Date.now()+offset
  const pending=()=>account.pending().map(k=>JSON.parse(account.read(k)))
  function remember(s){
    if(!s||mine?.now>s.now)return
    offset=s.now-Date.now()
    checked=Date.now()
    mine=s
    account.change('league-ticket',s.enrollment?.ticket||null)
    dispatchEvent(new Event('league-status'))
  }
  async function personal(force=false){
    if(!account.isGoogle)return null
    if(!force&&mine?.end>now()&&Date.now()-checked<period)return mine
    if(!pendingStatus)pendingStatus=account.weekly({action:'status'}).then(remember).finally(()=>pendingStatus=null)
    await pendingStatus
    return mine
  }
  function plan(){
    clearTimeout(timer)
    if(!account.isGoogle||!navigator.onLine||failures>=5||!pending().length)return
    const remaining=week-((now()-316800000)%week)
    const delay=failures?Math.min(period,5000*2**(failures-1)):period
    timer=setTimeout(flush,Math.min(delay,Math.max(0,remaining-25000)+(failures?4000:0)))
  }
  function queue(id,answers,ticket,firstAnswers){
    if(!account.isGoogle)return
    const key=crypto.randomUUID()
    try{
      account.change('xp-'+key,JSON.stringify({id,answers,ticket,key,firstAnswers}))
      if(!timer||failures){failures=0;plan()}
    }catch{account.warn('XP-г илгээхэд хадгалах зай хүрэлцэхгүй байна.')}
  }
  // A single immutable key per submission avoids cross-tab lost appends.
  // Server-side course IDs also deduplicate across devices without Web Locks.
  async function send(){
    if(!navigator.onLine)return
    const events=pending().slice(0,20)
    if(!events.length)return
    const r=await account.weekly({action:'sync',events})
    for(const key of [...r.accepted,...r.rejected])account.change('xp-'+key,null)
    if(r.rejected.length)account.warn('Хичээлийн хариуг баталгаажуулж чадсангүй. Энэ XP зөвхөн төхөөрөмж дээр үлдэнэ.')
    if(r.weekly!=null&&mine?.enrollment){
      mine={...mine,xp:r.weekly}
      dispatchEvent(new Event('league-status'))
    }
    failures=0
  }
  function flush(){
    if(flushing)return flushing
    clearTimeout(timer);timer=null
    const run=()=>navigator.locks?navigator.locks.request(account.queueKey,send):send()
    flushing=Promise.resolve().then(run).catch(()=>{failures++}).finally(()=>{flushing=null;plan()})
    return flushing
  }
  async function join(){
    await flush()
    const s=await account.weekly({action:'join',tier:mine.tier,w:mine.w})
    remember(s)
    dispatchEvent(new Event('dl-rewards'))
    return s
  }
  const cache=new Map()
  async function board(tier,group){
    const k=tier+'-'+group
    const old=cache.get(k)
    if(old?.end>now()&&old.at+period>now()&&!old.stale)return old
    const r=await fetch('/api/weekly?action=view&tier='+tier+'&group='+group,{
      credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)
    })
    const data=r.status===403&&account.isGoogle?await account.weekly({action:'view',tier,group}):
      r.ok?await r.json():null
    if(!data||data.tier!==tier||data.group!==group)throw Error()
    if(!account.isGoogle)offset=data.now+Number(r.headers.get('age')||0)*1000-Date.now()
    if(cache.size>=20)cache.delete(cache.keys().next().value)
    cache.set(k,data)
    return data
  }
  function start(){
    const resume=()=>{if(navigator.onLine){failures=0;flush()}}
    const visible=()=>{if(!document.hidden&&pending().length)resume()}
    const changed=e=>{
      if(e.key===account.ticketKey)checked=0
      if(e.key?.startsWith('dl-test-v1:xp-')&&pending().length&&e.newValue&&!timer)plan()
    }
    addEventListener('online',resume)
    addEventListener('storage',changed)
    document.addEventListener('visibilitychange',visible)
    const initial=setTimeout(resume,0)
    return ()=>{clearTimeout(initial);clearTimeout(timer);removeEventListener('online',resume);removeEventListener('storage',changed);document.removeEventListener('visibilitychange',visible)}
  }
  return {now,personal,remember,join,board,queue,flush,start,get mine(){return mine}}
})()
