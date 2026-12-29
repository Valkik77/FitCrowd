// Loads the real FitCrowd page (app/index.html) in headless Chromium and exposes its internal
// functions through window.__fc, so experiments run the exact code users run.
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const APP=path.join(__dirname,'..','app');
const HOOK=`window.__fc={CORE,PARTS,PRI,FULL,GROUPS,DEF,JOINTS,RULES,REPS,MU,
 getP:()=>P,setP:x=>{P=Object.assign({},P,x)},generate,getPlan:()=>plan,cands,reqSet,okEx,judge,suggest,
 setProg:x=>{PROG=x},setBlocked:x=>{blocked=x},setChosen:x=>{chosen=x},eqSections,isLoaded,
 lastPlan:()=>store.get('lastPlan3',null)};\n`;
function serve(){return new Promise(r=>{const s=http.createServer((q,res)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f==='/')f='/index.html';
  const p=path.join(APP,f);if(!p.startsWith(APP)||!fs.existsSync(p)){res.writeHead(404);return res.end()}
  let b=fs.readFileSync(p);if(f==='/index.html')b=Buffer.from(b.toString('utf8').replace('applyLang();route();\n}',HOOK+'applyLang();route();\n}'),'utf8');
  res.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.json')?'application/json':'image/jpeg'});res.end(b)}).listen(0,()=>r(s))})}
async function open(opts={}){const srv=await serve();const exe=process.env.CHROME||undefined;
 const browser=await chromium.launch(exe?{executablePath:exe}:{});const page=await browser.newPage({viewport:opts.viewport||{width:1280,height:900},deviceScaleFactor:opts.scale||1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(opts.noImages)await page.route('**/*.jpg',r=>r.abort());
 await page.goto(`http://localhost:${srv.address().port}/index.html${opts.hash||''}`);await page.waitForFunction(()=>window.__fc);
 return {page,errors,url:`http://localhost:${srv.address().port}/index.html`,close:async()=>{await browser.close();srv.close()}}}
// seeded RNG (mulberry32) so every run produces the same synthetic users
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
module.exports={open,rng};
