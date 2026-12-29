const {open}=require('./harness');(async()=>{const {page,close}=await open({viewport:{width:1280,height:1400}});
 await page.evaluate(()=>{document.querySelector('input[name=part][value=full]').click()});await page.click('input[name=part][value=chest]');await page.click('input[name=part][value=forearms]');await page.waitForTimeout(300);
 const a=await page.$eval('#partsWrap',e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y+scrollY,w:r.width}});const b=await page.$eval('#eq',e=>{const r=e.getBoundingClientRect();return{y:r.bottom+scrollY}});
 const loc=await page.$eval('label[for=loc]',e=>e.getBoundingClientRect().y+scrollY);
 await page.screenshot({path:'../docs/screenshots/equipment_by_part.png',clip:{x:a.x-12,y:loc-8,width:a.w+24,height:b.y-loc+16},fullPage:true});await close()})();
