// Experiment 5 — Functional tests: progression rule (suggest()), equipment grouping by body part, and the My plan UI.
const fs=require('fs');const {open}=require('./harness');
(async()=>{const {page,close}=await open();
const out=await page.evaluate(()=>{const F=window.__fc;F.setP({loc:'gym',eqBy:{gym:F.DEF.gym},pain:[],goal:'hyp',mode:'normal'});
 const B=F.CORE.find(e=>e.id==='Barbell_Bench_Press_-_Medium_Grip'),D=F.CORE.find(e=>e.id==='Dumbbell_Bench_Press'),PU=F.CORE.find(e=>e.id==='Pushups');
 const T=[ // [name, exercise, history, slot reps, expected weight or null, expected text fragment]
  ['無紀錄 → 提示先記錄',B,[], '8–12',undefined,'第一次'],
  ['槓鈴 40 kg 12 下（達上限）→ +2.5 kg',B,[{w:40,r:12,rpe:7}],'8–12',42.5,'42.5'],
  ['槓鈴 10 下（範圍內）→ 同重量多 1 下',B,[{w:40,r:10,rpe:7}],'8–12',40,'多做 1 下'],
  ['槓鈴 6 下（低於下限）→ 約 −10%',B,[{w:40,r:6,rpe:8}],'8–12',35,'35'],
  ['RPE 9 → 維持',B,[{w:40,r:12,rpe:9}],'8–12',40,'維持'],
  ['啞鈴 15 下（10–15 上限）→ 約 +5%，取 1 kg 單位',D,[{w:14,r:15,rpe:7}],'10–15',15,'15'],
  ['槓鈴 100 kg 12 下 → +5 kg',B,[{w:100,r:12,rpe:7}],'8–12',105,'105'],
  ['徒手 15 下 → 多 1 下',PU,[{w:0,r:15,rpe:7}],'8–12',undefined,'16'],
  ['忙碌模式 6–10，10 下 → +2.5 kg',B,[{w:50,r:10,rpe:8}],'6–10',52.5,'52.5']];
 const prog=T.map(([name,e,h,reps,w,frag])=>{F.setProg(h.length?{[e.id]:h}:{});const s=F.suggest(e,{reps});return{name,expectW:w??null,gotW:s.w??null,text:s.txt,pass:(s.w??undefined)===w&&s.txt.includes(frag)}});
 const eq=['chest','back','legs','forearms'].map(g=>{F.setP({goal:'hyp',mode:'normal',parts:[g],loc:'gym'});const sec=F.eqSections();
  const used=new Set(F.CORE.filter(e=>e.g===g).flatMap(e=>e.req.flatMap(r=>r.r)));const keys=sec.flatMap(x=>x[1]);
  return{part:g,sections:sec.length,keys,allUsedByPart:keys.every(k=>used.has(k)),gymKeysTotal:F.GROUPS.gym.flatMap(x=>x[1]).length}});
 return{prog,eq}});
// My plan UI: drive the real buttons a user taps
const ui=[];const chk=(name,ok)=>ui.push({name,pass:!!ok});
await page.evaluate(()=>{localStorage.clear()});await page.reload();await page.waitForFunction(()=>window.__fc);
await page.click('#gen');await page.waitForTimeout(200);
await page.click('#list [data-tomy]');await page.waitForTimeout(100);
chk('推薦菜單按「＋ 我的菜單」後按鈕變為已加入',await page.$eval('#list [data-tomy]',b=>b.disabled));
await page.click('[data-src=mine]');await page.waitForTimeout(300);
chk('切到我的菜單後顯示 1 個動作',(await page.$$('#list .ex')).length===1);
await page.click('[data-mypart=back]');await page.waitForTimeout(100);
let pk=await page.$$('#myPick [data-pick]');await pk[0].click();await page.waitForTimeout(100);pk=await page.$$('#myPick [data-pick]');await pk[1].click();await page.waitForTimeout(100);
chk('選部位按兩次「＋」後共 3 個動作',(await page.$$('#list .ex')).length===3);
pk=await page.$$('#myPick [data-pick]');await pk[1].click();await page.waitForTimeout(100);
chk('再按一次取消後剩 2 個動作',(await page.$$('#list .ex')).length===2);
await page.click('#list [data-sp]');await page.waitForTimeout(100);
chk('組數「＋」由 3 變 4',(await page.$eval('#list .step .num',e=>e.textContent))==='4');
await page.selectOption('#list select[data-mr]','10–15');await page.waitForTimeout(100);
chk('次數下拉改成 10–15 後保留',await page.$eval('#list select[data-mr]',e=>e.value)==='10–15');
await page.reload();await page.waitForFunction(()=>window.__fc);await page.waitForTimeout(200);
chk('重新整理後我的菜單仍在（本機儲存）',(await page.$$('#list .ex')).length===2);
// Logging UI: back-dated entry, per-set weights/reps, strength + cardio in one plan
const lg=[];const lchk=(name,ok)=>lg.push({name,pass:!!ok});
await page.evaluate(()=>{localStorage.clear()});await page.reload();await page.waitForFunction(()=>window.__fc);
await page.evaluate(()=>{document.querySelector('input[name=part][value=full]').click()});await page.click('input[name=part][value=chest]');
await page.check('#addC');await page.selectOption('#cmin','20');await page.waitForTimeout(150);
const metas=await page.$$eval('#list .meta',e=>e.map(x=>x.textContent));lchk('勾「練完加有氧」後同一份菜單有胸與有氧',metas.some(x=>x.includes('有氧'))&&metas.some(x=>x.includes('胸')));
lchk('肌力動作依組數出現每組輸入列',(await page.$$('#list .ex:first-child .setrow')).length===3);
await page.fill('#list .ex:first-child [data-f=w0]','40');await page.fill('#list .ex:first-child [data-f=r0]','12');
await page.fill('#list .ex:first-child [data-f=w1]','40');await page.fill('#list .ex:first-child [data-f=r1]','10');
await page.click('#list .ex:first-child [data-addset]');await page.waitForTimeout(100);
lchk('「＋ 加一組」後多一列且已填數值保留',(await page.$$('#list .ex:first-child .setrow')).length===4&&await page.$eval('#list .ex:first-child [data-f=r1]',e=>e.value)==='10');
await page.fill('#list .ex:first-child [data-f=w3]','37.5');await page.fill('#list .ex:first-child [data-f=r3]','9');
await page.fill('#list .ex:last-child [data-f=spd]','9.5');
await page.fill('#logDate','2026-12-27');await page.click('#saveFb');await page.waitForTimeout(200);
const L=await page.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('log2'))))[0]);
lchk('補登日期存為 12/27',new Date(L.t).getDate()===27&&new Date(L.t).getMonth()===11);
lchk('只記錄有填次數的組（3 組）',L.prog[0].sets.length===3&&L.prog[0].sets[2].w===37.5);
lchk('有氧記錄速度與分鐘',L.cardio[0].spd===9.5&&L.cardio[0].min===20);
const s={loggingUI:{n:lg.length,pass:lg.filter(x=>x.pass).length,cases:lg},progression:{n:out.prog.length,pass:out.prog.filter(x=>x.pass).length,cases:out.prog},equipmentByPart:out.eq,myPlanUI:{n:ui.length,pass:ui.filter(x=>x.pass).length,cases:ui}};
fs.writeFileSync('../results/exp5_functional.json',JSON.stringify(s,null,2));console.log(JSON.stringify(s,null,1));await close()})();
