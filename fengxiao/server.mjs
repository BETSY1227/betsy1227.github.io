// Optional local launcher. The upstream URL and credentials never come from the browser.
import http from 'node:http'
import {readFile} from 'node:fs/promises'
const host='127.0.0.1',port=Number(process.env.PORT||17641)
const files={'/':'index.html','/app.js':'app.js','/engine.js':'engine.js','/style.css':'style.css','/bee.svg':'bee.svg'}
const types={js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml'}
function upstream(prefix){
 const value=process.env[prefix+'_URL']
 const url=value&&new URL(value)
if(url&&!(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)))throw Error('请配置 HTTPS 或本机上游。')
 return {url,key:process.env[prefix+'_KEY'],auth:process.env[prefix+'_AUTH']}
}
const endpoints=new Map([['/agent',upstream('AGENT')],['/judge',upstream('JUDGE')]])
http.createServer(async(req,res)=>{
 const end=(code,body='')=>{res.writeHead(code);res.end(body)}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.headers.host!==host+':'+port)return end(403)
 try{
  if(req.method==='GET'&&Object.hasOwn(files,req.url)){
   const file=files[req.url]
   res.setHeader('Content-Type',types[file.split('.').pop()]+'; charset=utf-8')
   return end(200,await readFile(new URL(file,import.meta.url)))
  }
  const {url,key,auth}=endpoints.get(req.url)||{}
  if(req.method!=='POST'||!url)return end(404)
  if(req.headers.origin!=='http://'+host+':'+port||req.headers['content-type']!=='application/json')return end(403)
  const buffers=[]
  let size=0
  for await(const b of req){size+=b.length;if(size>65536)return end(413);buffers.push(b)}
  const headers={'Content-Type':'application/json'}
  if(key)headers[auth==='X-API-Key'?'X-API-Key':'Authorization']=(auth==='X-API-Key'?'':'Bearer ')+key
  const r=await fetch(url,{method:'POST',redirect:'error',headers,body:Buffer.concat(buffers),signal:AbortSignal.timeout(59000)})
  if(!r.ok)return end(r.status)
  const body=JSON.stringify(await r.json())
  res.setHeader('Content-Type','application/json')
  end(200,key?body.replaceAll(key,'[redacted]'):body)
 }catch{end(502)}
}).listen(port,host,()=>console.log('http://'+host+':'+port))
