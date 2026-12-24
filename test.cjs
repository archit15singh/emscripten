const assert = require('node:assert/strict')
async function test(n) {
 const m=await require('./'+n+'.js')()
 const pool=m.PThread.unusedWorkers
 console.log(n,'initial',pool.length)
 assert.equal(pool.length,n==='one'?1:0)
 let first=pool[0]
 for (let i=1;i<=3;i++){
   assert.equal(m._start(),0)
   const running=Object.values(m.PThread.pthreads)[0]
   assert.ok(running)
   first??=running
   assert.equal(running,first)
   for(let t=0;t<500 && !pool.length;t++)await new Promise(r=>setTimeout(r,10))
   assert.equal(m._count(),i)
   assert.equal(pool.length,1)
   assert.equal(pool[0],first)
   console.log(n,i,'completed, original worker idle')
 }
 m.PThread.terminateAllThreads()
 assert.equal(m.PThread.unusedWorkers.length,0)
}
test('default').then(()=>test('one')).catch(e=>{console.error(e);process.exit(1)})
