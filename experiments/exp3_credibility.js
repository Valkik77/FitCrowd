// Experiment 3 — Credibility check accuracy.
// 60 fitness claims (30 correct, 30 common misconceptions; labels prepared from WHO / ISSN / NSCA / ACSM sources —
// the author should review the labels). Each claim is passed to FitCrowd's real judge() as a crowd report with strong
// agreement (k=5), expert reporter and 1 day old, so only the guideline check decides. A claim is "flagged" when the
// verdict is not "accepted". Positive class = misconception.
const fs=require('fs');const {open}=require('./harness');
const rows=fs.readFileSync(__dirname+'/claims.csv','utf8').trim().split('\n').slice(1).map(l=>{const [id,label,source,...t]=l.split(',');return{id,label,source,text:t.join(',')}});
(async()=>{const {page,close}=await open();
const pred=await page.evaluate(rows=>rows.map(r=>{const j=window.__fc.judge({ty:4,tx:r.text,k:5,exp:2,days:1});return{...r,verdict:j.v,flagged:j.v!=='ok',why:j.c[0][2]}}),rows);
const tp=pred.filter(p=>p.label==='misconception'&&p.flagged).length,fn=pred.filter(p=>p.label==='misconception'&&!p.flagged).length,
 fp=pred.filter(p=>p.label==='correct'&&p.flagged).length,tn=pred.filter(p=>p.label==='correct'&&!p.flagged).length;
const s={n:pred.length,tp,fn,fp,tn,accuracy:(tp+tn)/pred.length,precision:tp/(tp+fp||1),recall:tp/(tp+fn),
 caught:pred.filter(p=>p.flagged).map(p=>p.id+' '+p.text),missedExamples:pred.filter(p=>p.label==='misconception'&&!p.flagged).map(p=>p.id+' '+p.text)};
fs.writeFileSync('../results/exp3_credibility.csv','\ufeffid,label,source,text,verdict,flagged\n'+pred.map(p=>[p.id,p.label,p.source,p.text,p.verdict,p.flagged].join(',')).join('\n'));
fs.writeFileSync('../results/exp3_summary.json',JSON.stringify(s,null,2));console.log(JSON.stringify(s,null,1));await close()})();
