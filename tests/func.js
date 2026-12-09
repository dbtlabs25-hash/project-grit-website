const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const out=[]; const ok=(n,c,x='')=>out.push((c?'PASS ':'FAIL ')+n+(x?' '+x:''));
 const base='http://localhost:8765/';
 // internal links + anchors
 let pg=await b.newPage({viewport:{width:1440,height:900}});
 const links=new Set();
 for(const p of ['index.html','events.html','founders.html','faq.html','help.html','privacy.html','terms.html','404.html']){
   await pg.goto(base+p); (await pg.$$eval('a[href]',as=>as.map(a=>a.getAttribute('href')))).forEach(h=>links.add(p+'|'+h));
 }
 let broken=[];
 for(const e of links){const [p,h]=e.split('|'); if(/^(mailto|tel|sms|https?):/.test(h)) continue;
   const [file,hash]=h.split('#'); const target=file||p;
   const r=await pg.goto(base+target); if(!r.ok()){broken.push(e);continue;}
   if(hash){const has=await pg.$('#'+hash); if(!has) broken.push(e);} }
 ok('internal links and anchors',broken.length===0,broken.join(', '));
 // scorecard
 await pg.goto(base+'index.html');
 const t0=await pg.textContent('#total'); await pg.waitForTimeout(700);
 ok('scorecard default shows example',(await pg.textContent('#total'))==='57');
 for(const [k,v] of Object.entries({body:7,faith:7,money:15,rel:4,disc:6})) await pg.check(`input[name=${k}][value="${v}"]`,{force:true});
 await pg.waitForTimeout(700); ok('scorecard all max = 100',(await pg.textContent('#total'))==='100', await pg.textContent('#verdict'));
 for(const [k,v] of Object.entries({body:0,faith:0,money:0,rel:0,disc:0})) await pg.check(`input[name=${k}][value="${v}"]`,{force:true});
 await pg.waitForTimeout(700); ok('scorecard all zero = 0',(await pg.textContent('#total'))==='0', await pg.textContent('#verdict'));
 // keyboard on picks
 await pg.focus('input[name=body][value="0"]'); await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(600);
 ok('keyboard arrow changes answer',(await pg.textContent('#p-body'))==='2');
 // plan picker
 await pg.click('a.lg[data-plan=monthly]'); ok('monthly row sets plan',(await pg.inputValue('#wl-plan'))==='monthly');
 await pg.click('a.lg[data-plan=annual]'); ok('annual row sets plan',(await pg.inputValue('#wl-plan'))==='annual');
 // validation: empty submit should not post
 let posted=0; pg.on('request',r=>{if(r.method()==='POST')posted++});
 await pg.click('form[name=waitlist] button[type=submit]'); await pg.waitForTimeout(400);
 ok('empty waitlist does not submit',posted===0);
 ok('inline errors shown',(await pg.$$eval('form[name=waitlist] .err',e=>e.length))>=3);
 ok('focus moves to first bad field',await pg.evaluate(()=>document.activeElement.id)==='wl-first');
 // fill but no 18+ box
 await pg.fill('#wl-first','Test');await pg.fill('#wl-last','Man');await pg.fill('#wl-email','t@example.com');
 await pg.click('form[name=waitlist] button[type=submit]'); await pg.waitForTimeout(400);
 ok('18+ box required',posted===0);
 ok('18+ error text',/Check this box/.test(await pg.textContent('form[name=waitlist]')));
 // with 18+, local server rejects POST -> must show error, not success
 await pg.check('input[name=age_18]'); await pg.click('form[name=waitlist] button[type=submit]'); await pg.waitForTimeout(800);
 const msg=await pg.textContent('form[name=waitlist] .form-msg');
 ok('failed POST shows error, not success',/did not go through/.test(msg),msg);
 // FAQ toggle
 await pg.click('#faq details summary'); ok('FAQ opens',await pg.$eval('#faq details',d=>d.open));
 // countdown populated
 const cd=await pg.textContent('#countdown'); ok('countdown live',/^\d+d \d\dh/.test(cd),cd);
 // countdown correctness: compare to Chicago midnight
 const ms=await pg.evaluate(()=>Date.UTC(2027,0,1,6)-Date.now()); ok('countdown target = Jan 1 00:00 Chicago', Math.abs(+cd.split('d')[0]-Math.floor(ms/864e5))<=1);
 // meetup dates
 ok('ruler first meetup',(await pg.textContent('#nextShort')).replace(/\u00a0/g,' ')==='Feb 26, 2027');
 const dts=await pg.$$eval('#dates span',s=>s.map(x=>x.textContent)); ok('dates start Feb 26',dts[0]==='Feb 26'&&dts.length===6,dts.join(' '));
 // mobile menu
 const m=await b.newPage({viewport:{width:390,height:844}}); await m.goto(base+'index.html');
 await m.click('#menuToggle'); ok('mobile menu opens',await m.isVisible('#mobileMenu'));
 await m.keyboard.press('Escape'); ok('escape closes menu',!(await m.isVisible('#mobileMenu')));
 await m.click('#menuToggle'); await m.click('#mobileMenu a[href="events.html"]'); await m.waitForLoadState();
 ok('menu link navigates',m.url().endsWith('events.html'));
 const ed=await m.$$eval('#dateList b',s=>s.map(x=>x.textContent)); ok('events list starts Feb 26',ed[0]==='Feb 26',ed.join(' '));
 ok('events next label',/First meetup/.test(await m.textContent('#nextDate')));
 // joinbar
 await m.goto(base+'index.html'); await m.evaluate(()=>scrollTo(0,2500)); await m.waitForTimeout(700);
 ok('mobile join bar appears after hero',await m.$eval('#joinbar',e=>e.classList.contains('show')));

 // joinbar hides at the form
 await m.evaluate(()=>document.getElementById('waitlist').scrollIntoView({behavior:'instant'})); await m.waitForTimeout(600);
 ok('join bar hides at the form',!(await m.$eval('#joinbar',e=>e.classList.contains('show'))));

 // menu focus trap
 await m.goto(base+'index.html'); await m.click('#menuToggle'); await m.waitForTimeout(100);
 ok('menu focuses first link',await m.evaluate(()=>document.activeElement.closest('#mobileMenu')!==null));
 for(let i=0;i<8;i++) await m.keyboard.press('Tab');
 ok('focus stays in menu',await m.evaluate(()=>!!(document.activeElement.closest('#mobileMenu')||document.activeElement.id==='menuToggle')));
 console.log(out.join('\n')); await b.close();})();
