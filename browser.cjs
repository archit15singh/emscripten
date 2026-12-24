const {chromium}=require('./tools/node_modules/playwright'),http=require('node:http'),fs=require('node:fs')
const s=http.createServer((req,res)=>{
 const f=req.url.slice(1)
 res.setHeader('Cross-Origin-Opener-Policy','same-origin')
 res.setHeader('Cross-Origin-Embedder-Policy','require-corp')
 if(!f){res.setHeader('Content-Type','text/html');return res.end('<body>')}
 if(!/^(one|default)\.(wasm|js)$/.test(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',f.endsWith('js')?'application/javascript':'application/wasm')
 res.end(fs.readFileSync(f))
})
s.listen(0,'127.0.0.1',async()=>{
 let b
 try{
 b=await chromium.launch()
 console.log(b.version())
 for(const n of ['default','one']){
 const p=await b.newPage()
 p.on('console',m=>console.log(m.text()))
 p.on('pageerror',m=>console.log(m.message))
 await p.goto('http://127.0.0.1:'+s.address().port)
 await p.addScriptTag({url:'/'+n+'.js'})
 const fn=fs.readFileSync('test.cjs','utf8').split('async function')[1].split("test('default')")[0].replace(/await require.*\n/,'await makeApp()\n')
 await p.evaluate("(async ()=>{const assert={equal(a,b){if(a!==b)throw Error('mismatch')},ok(x){if(!x)throw Error('missing')}};async function"+fn+";await test('"+n+"')})()")
 await p.close()
 }
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();s.close()}
})
