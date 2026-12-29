// Experiment 1 — Plan quality: rule pass rate on 50 synthetic users.
// Each synthetic user has a random goal, body parts, time, location, equipment subset, discomfort joints and mode.
// The real generate() builds the plan; we then check it against the safety/feasibility rules from the proposal.
const fs=require('fs');const {open,rng}=require('./harness');
(async()=>{const {page,errors,close}=await open();
const res=await page.evaluate(({seed})=>{
 const F=window.__fc;let s=seed;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const pick=a=>a[Math.floor(R()*a.length)];const users=[],rows=[];
 for(let u=0;u<50;u++){
  const x=R();const goal=x<.6?'hyp':x<.8?'hea':'cardio';
  const loc=(y=>y<.6?'gym':y<.85?'home':'out')(R());
  const keys=F.GROUPS[loc].flatMap(g=>g[1]);const eq=keys.filter(()=>R()<(loc==='gym'?.6:.5));
  const partPool=F.PARTS.filter(p=>p!=='full');let parts;
  if(R()<.15)parts=['full'];else{parts=[];const n=1+Math.floor(R()*3);while(parts.length<n){const p=pick(partPool);if(!parts.includes(p))parts.push(p)}}
  const pain=[];const np=R()<.4?0:1+Math.floor(R()*2);while(pain.length<np){const j=pick(F.JOINTS);if(!pain.includes(j))pain.push(j)}
  const m=R();const mode=m<.8?'normal':m<.9?'busy':'back';const time=pick(['20','30','45','60','75','90']);
  const prof={goal,loc,parts,pain,mode,time,sev:'1',off:6,cstyle:R()<.5?'steady':'int',src:'auto',eqBy:{[loc]:eq}};
  F.setBlocked([]);F.setChosen({});F.setP(prof);F.generate();
  const plan=F.getPlan().filter(p=>p.ex);const empty=F.getPlan().filter(p=>!p.ex).length;const dur=(F.lastPlan()||{}).dur||0;
  const ids=plan.map(p=>p.ex.id+'|'+(p.i||''));
  const c={
   nonEmpty:plan.length>0,
   equipment:plan.every(p=>F.reqSet(p.ex)),
   pain:plan.every(p=>!p.ex.j.some(j=>pain.includes(j))),
   timeOK:mode==='busy'||dur<=+time+5,
   noDup:goal==='cardio'||new Set(plan.map(p=>p.ex.id)).size===plan.length,
   coverage:goal!=='hyp'||mode==='busy'||parts.includes('full')||parts.every(g=>plan.some(p=>p.g===g))
  };
  rows.push({u:u+1,goal,loc,mode,time:+time,parts:parts.join('+'),pain:pain.join('+'),nEq:eq.length,nEx:plan.length,empty,dur,...c,
   plan:plan.map(p=>p.ex.id+(p.min!=null?`(${p.min}min)`:`(${p.sets}x${p.reps})`)).join('; ')})}
 return rows},{seed:20261229});
const checks=['nonEmpty','equipment','pain','timeOK','noDup','coverage'];
const summary={n:res.length,checks:Object.fromEntries(checks.map(k=>[k,res.filter(r=>r[k]).length])),allPass:res.filter(r=>checks.every(k=>r[k])).length,
 emptySlots:res.reduce((a,r)=>a+r.empty,0),usersWithEmptySlots:res.filter(r=>r.empty).length,
 byGoal:Object.fromEntries(['hyp','hea','cardio'].map(g=>[g,res.filter(r=>r.goal===g).length])),
 byLoc:Object.fromEntries(['gym','home','out'].map(g=>[g,res.filter(r=>r.loc===g).length])),
 failures:res.filter(r=>!checks.every(k=>r[k])).map(r=>({u:r.u,goal:r.goal,loc:r.loc,parts:r.parts,nEq:r.nEq,failed:checks.filter(k=>!r[k]),dur:r.dur,time:r.time})),errors};
fs.mkdirSync('../results',{recursive:true});
const cols=Object.keys(res[0]);fs.writeFileSync('../results/exp1_synthetic_users.csv','\ufeff'+cols.join(',')+'\n'+res.map(r=>cols.map(c=>JSON.stringify(r[c]??'')).join(',')).join('\n'));
fs.writeFileSync('../results/exp1_summary.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary,null,1));await close()})();
