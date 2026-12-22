// Drain the retired single table in pages. Old clients cannot add entries.
// Preserve the old cutoff and reward formula, even for a midweek upgrade.
module.exports=async function rollover(db,root,w){
  const marker=db.doc('competition/weeklyPayout'),table=root.collection('current')
  return db.runTransaction(async t=>{
    const m=(await t.get(marker)).data()||{}
    if(m.retired)return 'done'
    if(m.before>=w)return false
    let query=table.where('w','>=',m.before||0).orderBy('w')
    if(m.cursor)query=query.startAfter(await t.get(table.doc(m.cursor)))
    const page=await t.get(query.limit(40))
    const week=m.week||page.docs[0]?.data().w
    if(!week){t.set(marker,{before:w,retired:true});return 'done'}
    if(week>=w){t.set(marker,{before:w});return false}
    const items=page.docs.filter(d=>d.data().w===week).map(d=>{
      const {xp,joinedAt}=d.data()
      return {xp,joinedAt,id:d.id}
    })
    const active=(m.active||0)+items.filter(r=>r.xp>0).length
    const top=[...(m.top||[]),...items].sort((a,b)=>b.xp-a.xp||a.joinedAt-b.joinedAt||a.id.localeCompare(b.id)).slice(0,3)
    if(items.length===40){
      t.set(marker,{before:week,week,active,top,cursor:items.at(-1).id})
      return true
    }
    if(active>=3){
      const refs=top.map(r=>root.collection('balances').doc(r.id))
      const wallets=await t.getAll(...refs)
      wallets.forEach((d,i)=>{
        const amount=Math.min([150,100,75][i],[30,20,10][i]+active*(i?1:2))
        const issued=(d.data()?.issued||0)+1
        t.set(d.ref,{issued,gems:(d.data()?.gems||0)+amount},{merge:true})
        t.create(d.ref.collection('inbox').doc(String(issued)),{kind:'gems',amount,rank:i+1,source:'weekly'})
      })
    }
    t.set(marker,{before:week+604800000})
    return true
  })
}
