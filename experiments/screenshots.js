// Captures the screenshots used in the report, slides and README.
// NO_PHOTOS=1 blocks the exercise photos (their copyright is unclear, so the public repo ships screenshots without them).
// OUT=<dir> chooses the output folder (default ../docs/screenshots).
const {open}=require('./harness');const D=(process.env.OUT||'../docs/screenshots')+'/';const noImages=!!process.env.NO_PHOTOS;
(async()=>{let {page,close}=await open({viewport:{width:1280,height:860},noImages,scale:2});
 await page.evaluate(()=>{document.querySelector('input[name=part][value=full]').click()});
 await page.click('input[name=part][value=chest]');await page.click('input[name=part][value=forearms]');await page.click('#gen');await page.waitForTimeout(400);
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(200);await page.screenshot({path:D+'menu_desktop.png'});
 const a=await page.$eval('#partsWrap',e=>{const r=e.getBoundingClientRect();return{x:r.x,w:r.width}});const b=await page.$eval('#eq',e=>e.getBoundingClientRect().bottom+scrollY);
 const loc=await page.$eval('label[for=loc]',e=>e.getBoundingClientRect().y+scrollY);
 await page.screenshot({path:D+'equipment_by_part.png',clip:{x:a.x-12,y:loc-8,width:a.w+24,height:b-loc+16},fullPage:true});
 const pw=await page.$$('#list [data-pw]'),pr=await page.$$('#list [data-pr]');await pw[0].fill('40');await pr[0].fill('12');await page.click('#saveFb');await page.waitForTimeout(300);
 await (await page.$('#list .ex')).screenshot({path:D+'progression_row.png'});
 await page.click('#list [data-alt]');await page.waitForTimeout(300);await (await page.$('#list .ex')).screenshot({path:D+'substitutes.png'});
 await page.click('#list [data-tomy]');await page.click('[data-src=mine]');await page.waitForTimeout(600);await page.click('[data-mypart=back]');await page.waitForTimeout(150);
 let pk=await page.$$('#myPick [data-pick]');await pk[0].click();await page.waitForTimeout(150);
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(150);await page.screenshot({path:D+'my_plan.png'});
 await page.click('[data-src=auto]');
 await page.goto(page.url().split('#')[0]+'#library');await page.waitForTimeout(1200);await page.fill('#q','wrist');await page.waitForTimeout(300);await page.screenshot({path:D+'library.png'});
 await page.goto(page.url().split('#')[0]+'#crowd');await page.waitForTimeout(600);await page.click('#v-crowd details summary');await page.waitForTimeout(200);await page.screenshot({path:D+'crowd_reports.png'});
 await close();
 ({page,close}=await open({viewport:{width:400,height:860},noImages,scale:2}));
 await page.click('#gen');await page.click('#list [data-tomy]');await page.click('[data-src=mine]');await page.waitForTimeout(500);
 await page.evaluate(()=>scrollTo(0,250));await page.waitForTimeout(200);await page.screenshot({path:D+'my_plan_mobile.png'});
 await close()})();
