const {version,item,unpaid,read}=require('../avatar-v1')
function check(ok,status=400){
  if(!ok)throw Object.assign(Error('Invalid cosmetic request'),{status})
}

// Only the old Admin-written portrait can seed ownership. Never use the
// replacement look, guest storage or a leaderboard copy as migration input.
function inventory(wallet,portrait){
  if(wallet.cosmeticSchema===1){
    check(Array.isArray(wallet.ownedCosmetics),503)
    return wallet.ownedCosmetics
  }
  check(wallet.cosmeticSchema===undefined,503)
  const p=read(portrait)
  check(!portrait||p,503)
  return p?unpaid(p,new Set()).map(x=>x.id):[]
}

async function purchase(db,uid,b){
  check(uid,403)
  check(Object.keys(b).length===3&&b.action==='purchase'&&typeof b.itemId==='string')
  check(b.catalogVersion===version,412)
  const x=item(b.itemId)
  check(x?.price>0)
  const ref=db.doc('competition/state/balances/'+uid)
  return db.runTransaction(async t=>{
    const a=(await t.get(ref)).data()||{}
    // A new session must first initialize its portrait and migration.
    check(a.cosmeticSchema===1,409)
    const ownedCosmetics=inventory(a)
    let gems=a.gems??0
    check(Number.isSafeInteger(gems)&&gems>=0,503)
    if(ownedCosmetics.includes(x.id))return {gems,ownedCosmetics,owned:true}
    if(gems<x.price)return {gems,ownedCosmetics,owned:false}
    gems-=x.price
    const updated=[...ownedCosmetics,x.id]
    t.update(ref,{gems,ownedCosmetics:updated})
    return {gems,ownedCosmetics:updated,owned:true}
  })
}
module.exports={purchase,inventory}
