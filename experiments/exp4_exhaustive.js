// Experiment 4 — Exhaustive boundary test (replaces random sampling with full enumeration).
// Every combination of: goal (muscle gain per single body part / full body, health, cardio) x location (gym, home, outdoor)
// x equipment level (none, typical, everything) x all 64 subsets of the 6 discomfort joints.
// Safety properties must hold in EVERY plan; coverage gaps (empty plans / empty slots) are counted per condition.
const fs=require('fs');const {open}=require('./harness');
(async()=>{const {page,errors,close}=await open();
const out=await page.evaluate(()=>{const F=window.__fc;const J=F.JOINTS;const locs=['gym','home','out'];
 const goals=[...F.PARTS.filter(p=>p!=='full').map(p=>['hyp',[p]]),['hyp',['full']],['hea',['full']],['cardio',['full']]];
 const levels={none:()=>[],typical:l=>F.DEF[l],all:l=>F.GROUPS[l].flatMap(g=>g[1])};
 let n=0,eqViol=0,painViol=0,dupViol=0,timeViol=0;const cells={};const viol=[];
 for(const [goal,parts] of goals)for(const loc of locs)for(const [lv,f] of Object.entries(levels))for(let mask=0;mask<64;mask++){
  const pain=J.filter((_,i)=>mask>>i&1);F.setBlocked([]);F.setChosen({});
  F.setP({goal,parts,loc,eqBy:{[loc]:f(loc)},pain,mode:'normal',time:'45',sev:'1',src:'auto',cstyle:'steady'});F.generate();
  const all=F.getPlan(),plan=all.filter(p=>p.ex),dur=(F.lastPlan()||{}).dur||0;n++;
  const e=plan.filter(p=>!F.reqSet(p.ex)).length,pv=plan.filter(p=>p.ex.j.some(j=>pain.includes(j))).length;
  const d=goal!=='cardio'&&new Set(plan.map(p=>p.ex.id)).size!==plan.length,tv=dur>50;
  eqViol+=e?1:0;painViol+=pv?1:0;dupViol+=d?1:0;timeViol+=tv?1:0;if((e||pv||d||tv)&&viol.length<20)viol.push({goal,parts,loc,lv,pain,e,pv,d,dur});
  const key=`${goal==='hyp'?parts[0]:goal}|${loc}|${lv}`;const c=cells[key]=cells[key]||{plans:0,empty:0,slots:0,emptySlots:0,painFree:0,painFreeEmpty:0};
  c.plans++;c.empty+=plan.length?0:1;c.slots+=all.length;c.emptySlots+=all.length-plan.length;if(!pain.length){c.painFree++;c.painFreeEmpty+=plan.length?0:1}}
 return{n,eqViol,painViol,dupViol,timeViol,viol,cells}});
const rows=Object.entries(out.cells).map(([k,c])=>{const [target,loc,lv]=k.split('|');return{target,loc,lv,...c,emptyRate:c.empty/c.plans,emptySlotRate:c.slots?c.emptySlots/c.slots:0}});
const byLoc=lv=>Object.fromEntries(['gym','home','out'].map(l=>{const r=rows.filter(x=>x.loc===l&&x.lv===lv);return[l,{plans:r.reduce((a,x)=>a+x.plans,0),empty:r.reduce((a,x)=>a+x.empty,0)}]}));
const s={combinations:out.n,violations:{equipment:out.eqViol,pain:out.painViol,duplicate:out.dupViol,overTime:out.timeViol},examples:out.viol,
 emptyPlansByLevel:{none:byLoc('none'),typical:byLoc('typical'),all:byLoc('all')},
 worstCells:rows.filter(r=>r.lv!=='none').sort((a,b)=>b.emptyRate-a.emptyRate).slice(0,10).map(r=>({target:r.target,loc:r.loc,lv:r.lv,emptyRate:+r.emptyRate.toFixed(3),painFreeEmpty:r.painFreeEmpty})),
 typicalNoPainEmpty:rows.filter(r=>r.lv==='typical'&&r.painFreeEmpty).map(r=>r.target+'@'+r.loc),errors};
fs.writeFileSync('../results/exp4_exhaustive_cells.csv','\ufefftarget,loc,level,plans,emptyPlans,emptyRate,slots,emptySlots,emptySlotRate,painFreeEmpty\n'+rows.map(r=>[r.target,r.loc,r.lv,r.plans,r.empty,r.emptyRate.toFixed(3),r.slots,r.emptySlots,r.emptySlotRate.toFixed(3),r.painFreeEmpty].join(',')).join('\n'));
fs.writeFileSync('../results/exp4_summary.json',JSON.stringify(s,null,2));console.log(JSON.stringify(s,null,1));await close()})();
