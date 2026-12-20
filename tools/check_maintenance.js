const assert=require('node:assert/strict')
const {change,decode}=require('../lib/maintenance')
const api=require('../api/developer')
async function main(){
 let state=decode({exists:false})
 assert.deepEqual(state,{enabled:true,version:0,emails:[]})
 state=change(state,{action:'add',email:' Test@Gmail.com ',version:0})
 assert.deepEqual(state.emails,['test@gmail.com'])
 assert.throws(()=>change(state,{action:'switch',enabled:false,version:0}),{status:409})
 assert.throws(()=>change(state,{action:'add',email:'invalid',version:1}),{status:400})
 state=change(state,{action:'switch',enabled:false,version:1})
 assert.equal(state.enabled,false)
 state=change(state,{action:'remove',email:'test@gmail.com',version:2})
 assert.deepEqual(state.emails,[])
 for(const action of ['settings','switch','add','remove']){
   const res={setHeader(){},status(n){this.code=n;return this},json(){}}
   await api({method:'POST',headers:{},body:{action}},res)
   assert.equal(res.code,401)
 }
 console.log('OK defaults, list, switch, stale version, validation and access checks')
}
main().catch(e=>{console.error(e);process.exitCode=1})
