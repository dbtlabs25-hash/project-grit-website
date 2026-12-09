const { chromium } = require('playwright');
const fs=require('fs');
const pages=['index.html','app.html','events.html','founders.html','faq.html','help.html','privacy.html','terms.html','404.html'];
const widths=[375,390,430,768,1024,1440];
(async()=>{const b=await chromium.launch(); let fails=[];
 for(const p of pages){ for(const w of widths){
  const pg=await b.newPage({viewport:{width:w,height:900}}); const errs=[];
  pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto('http://localhost:8765/'+p); await pg.waitForTimeout(300);
  const H=await pg.evaluate(()=>document.body.scrollHeight);
  for(let y=0;y<H;y+=700){await pg.evaluate(y=>scrollTo(0,y),y);await pg.waitForTimeout(15);}
  await pg.waitForTimeout(400);
  const r=await pg.evaluate((w)=>{
    const txt=document.body.innerText;
    const ph=(txt.match(/\[[A-Z][^\]]*\]/g)||[]);
    const over=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);if(s.position==='fixed')return false;const r=e.getBoundingClientRect();return r.width>0&&r.right>w+1&&!e.closest('.hero,.manifesto,footer,.final')}).slice(0,3).map(e=>e.tagName+'.'+e.className);
    const sx=(()=>{scrollTo(500,scrollY);const v=scrollX;scrollTo(0,scrollY);return v})();
    const imgsNoAlt=[...document.images].filter(i=>!i.hasAttribute('alt')).length;
    const h1=document.querySelectorAll('h1').length;
    const cd=document.getElementById('countdown'); 
    const emptyNum=[...document.querySelectorAll('#countdown,#nextShort,#total')].filter(e=>/^\s*(--)?\s*$/.test(e.textContent)).length;
    const inputsNoLabel=[...document.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([name=company]),select')].filter(i=>!(i.id&&document.querySelector('label[for="'+i.id+'"]'))&&!i.closest('label')).length;
    const smallTargets=[...document.querySelectorAll('a.btn,button,.pick span,.opt span,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.height<40}).map(e=>e.textContent.trim().slice(0,20)).slice(0,3);
    return {ph,over,sx,imgsNoAlt,h1,emptyNum,inputsNoLabel,smallTargets};
  },w);
  const bad=r.ph.length||r.sx||errs.length||r.h1!==1||r.emptyNum||r.inputsNoLabel||r.imgsNoAlt;
  if(bad||r.smallTargets.length) fails.push(p+'@'+w+' '+JSON.stringify({...r,errs}));
  if(w===390||w===1440) await pg.screenshot({path:`/home/claude/scratch/qa-${p}-${w}.png`,fullPage:true});
  await pg.close();
 }}
 console.log(fails.length?fails.join('\n'):'ALL CLEAN'); await b.close();})();
