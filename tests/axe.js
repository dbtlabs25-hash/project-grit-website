const { chromium } = require('playwright'); const fs=require('fs');
const src=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch(); const all={};
for(const w of [390,1440]) for(const p of ['index.html','app.html','events.html','founders.html','faq.html','help.html','privacy.html','terms.html','404.html']){
 const pg=await b.newPage({viewport:{width:w,height:900}}); await pg.goto('http://localhost:8765/'+p);
 const H=await pg.evaluate(()=>document.body.scrollHeight); for(let y=0;y<H;y+=700){await pg.evaluate(y=>scrollTo(0,y),y);await pg.waitForTimeout(10);} await pg.waitForTimeout(1200);
 await pg.addScriptTag({content:src});
 const r=await pg.evaluate(async()=>{const r=await axe.run(document,{resultTypes:['violations']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,2).map(x=>x.target.join(' ')+' :: '+(x.failureSummary||'').split('\n')[1])}))});
 r.forEach(v=>{const k=v.id; all[k]=all[k]||{impact:v.impact,pages:new Set(),ex:v.ex}; all[k].pages.add(p+'@'+w);});
 await pg.close();}
for(const [k,v] of Object.entries(all)) console.log(k,v.impact,[...v.pages].join(','),'\n   ',v.ex.join('\n    '));
if(!Object.keys(all).length) console.log('NO VIOLATIONS');
await b.close();})();
