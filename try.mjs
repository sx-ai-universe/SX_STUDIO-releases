// Serves a page that runs the engine and tells how it went; opened in Safari on the iPhone Simulator.
import http from "node:http"; import fs from "node:fs"; import { execSync } from "node:child_process";
const H = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "require-corp", "Cache-Control": "no-store" }, P = 5199; let tell = () => {};
const work = `onmessage=async({data:{at,l}})=>{const T=Date.now(),say=m=>postMessage(((Date.now()-T)/1000).toFixed(1)+' s '+m);try{let d=0;const deep=()=>{d++;deep()};try{deep()}catch{};say('own depth '+d);
const b=new Uint8Array(await (await fetch('/'+l+'.model')).arrayBuffer()),wav=await (await fetch('/t.wav')).arrayBuffer(),make=(await import(at+'ear.js')).default,mem=new WebAssembly.Memory({initial:(l==='bn'?1024:576)*16,maximum:24576,shared:true});
const e=await make({mainScriptUrlOrBlob:new Blob(['import "'+at+'ear.js";'],{type:'text/javascript'}),wasmMemory:mem,locateFile:f=>at+f,printErr:t=>say('engine: '+t)});
e.sxSize=b.length;e.sxRead=(to,a,n)=>{const c=b.subarray(a,a+n);new Uint8Array(mem.buffer,to,c.length).set(c);return c.length};
const until=async()=>{while(e._ear_state()===1)await new Promise(r=>setTimeout(r,20));return e._ear_state()};
e._ear_start(4);e._ear_open(l==='bn'?1:0);say('open '+await until());if(e._ear_state()===2)return postMessage('END');
const s=new Int16Array(wav.slice(wav.byteLength-(wav.byteLength-4096&~1))),n=s.length,q=e._malloc(n*4),f=new Float32Array(mem.buffer,q,n);for(let i=0;i<n;i++)f[i]=s[i]/32768;
e._ear_words(q,n,l==='bn'?1:0,4);say('words '+await until()+' '+(mem.buffer.byteLength/1e6|0)+' MB: '+e.UTF8ToString(e._ear_answer()).replace(/\\n/g,' | '));postMessage('END')}catch(x){say('X '+x);postMessage('END')}}`;
const page = `<meta charset=utf8><body>test<script>const q=new URLSearchParams(location.search),log=[navigator.userAgent.slice(0,70),'sealed '+crossOriginIsolated],w=new Worker('/work.js',{type:'module'});let over=false;const done=()=>{if(over)return;over=true;fetch('/tell',{method:'POST',body:log.join('\\n')})};
w.onerror=e=>{log.push('WORKER FAULT '+e.message+' '+(e.filename||'').split('/').pop()+':'+e.lineno);setTimeout(done,800)};w.onmessage=e=>e.data==='END'?done():log.push(e.data);setTimeout(()=>{log.push('too long');done()},200000);w.postMessage({at:location.origin+'/'+q.get('e')+'/',l:q.get('l')})</script>`;
http.createServer((q, r) => { const u = q.url.split("?")[0];
  if (u === "/tell") { let b = ""; q.on("data", (x) => (b += x)); q.on("end", () => { r.writeHead(200, H).end(); tell(b); }); return; }
  if (u === "/") return r.writeHead(200, { ...H, "Content-Type": "text/html" }).end(page); if (u === "/work.js") return r.writeHead(200, { ...H, "Content-Type": "text/javascript" }).end(work);
  const f = u.startsWith("/old/") ? "site/app/ear/" + u.slice(5) : "." + u; if (!fs.existsSync(f)) return r.writeHead(404, H).end();
  r.writeHead(200, { ...H, "Content-Type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".wasm") ? "application/wasm" : "application/octet-stream", "Content-Length": fs.statSync(f).size }); fs.createReadStream(f).pipe(r); }).listen(P);
let good = true;
for (const [e, l] of [["old", "bn"], ["old", "en"], ["new", "bn"], ["new", "en"]]) {
  const t = await new Promise((res) => { tell = res; setTimeout(() => res("no answer (the page was closed?)"), 240000); execSync(`xcrun simctl openurl ${process.env.D} "http://localhost:${P}/?e=${e}&l=${l}"`); });
  console.log(`=== ${e} ${l}\n${t}\n`); if (e === "new" && !/words 0/.test(t)) good = false;
}
process.exit(good ? 0 : 1);
