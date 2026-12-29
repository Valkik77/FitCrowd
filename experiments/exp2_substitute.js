// Experiment 2 — Equipment substitution: Precision@3.
// Case: the user marks one exercise as "equipment taken". The system returns up to 3 substitutes (same body part +
// same movement pattern, available equipment, ranked by crowd rating). Relevance label is independent of FitCrowd's
// hand-made pattern labels: a substitute counts as relevant if it shares at least one PRIMARY muscle with the
// original in free-exercise-db. Two baselines: B1 = 3 random exercises of the same body part, B2 = 3 random exercises.
const fs=require('fs');const {open}=require('./harness');
(async()=>{const {page,close}=await open();
const out=await page.evaluate(()=>{const F=window.__fc;let s=7;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const rel=(a,b)=>a.mu.some(m=>b.mu.includes(m));
 const scen={gym:{loc:'gym',eq:F.DEF.gym},home:{loc:'home',eq:F.DEF.home.concat(['band','dumbbell','pullbar'])}};const result={};
 for(const [name,sc] of Object.entries(scen)){
  F.setBlocked([]);F.setP({loc:sc.loc,eqBy:{[sc.loc]:sc.eq},pain:[]});
  const pool=F.CORE.filter(e=>e.g!=='cardio'&&F.okEx(e));const cases=[];
  for(const e of pool){
   const sys=F.cands(e.g,e.p).filter(x=>x.id!==e.id).slice(0,3);if(!sys.length){cases.push({id:e.id,g:e.g,p:e.p,sys:[],noSub:true});continue}
   const b1=shuffle(pool.filter(x=>x.g===e.g&&x.id!==e.id)).slice(0,3),b2=shuffle(pool.filter(x=>x.id!==e.id)).slice(0,3);
   const P=l=>l.length?l.filter(x=>rel(e,x)).length/l.length:null;
   cases.push({id:e.id,g:e.g,p:e.p,sys:sys.map(x=>x.id),pSys:P(sys),pB1:P(b1),pB2:P(b2),hit:sys.some(x=>rel(e,x))})}
  const ok=cases.filter(c=>!c.noSub);const mean=k=>ok.reduce((a,c)=>a+c[k],0)/ok.length;
  result[name]={cases:cases.length,withSubstitute:ok.length,noSubstitute:cases.filter(c=>c.noSub).map(c=>c.id),
   precisionAt3:{system:mean('pSys'),sameBodyPartRandom:mean('pB1'),random:mean('pB2')},hitRate:ok.filter(c=>c.hit).length/ok.length,
   byPart:Object.fromEntries([...new Set(ok.map(c=>c.g))].map(g=>{const c=ok.filter(x=>x.g===g);return[g,{n:c.length,system:c.reduce((a,x)=>a+x.pSys,0)/c.length,b1:c.reduce((a,x)=>a+x.pB1,0)/c.length}]})),
   detail:cases}}
 return result});
fs.writeFileSync('../results/exp2_substitution.json',JSON.stringify(out,null,2));
for(const [k,v] of Object.entries(out))console.log(k,v.cases,v.withSubstitute,JSON.stringify(v.precisionAt3),v.hitRate.toFixed(3),'noSub',v.noSubstitute.length,JSON.stringify(Object.fromEntries(Object.entries(v.byPart).map(([g,x])=>[g,x.n+':'+x.system.toFixed(2)+'/'+x.b1.toFixed(2)]))));
await close()})();
