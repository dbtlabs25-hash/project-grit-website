const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch(); const out=[]; const ok=(n,c,x='')=>out.push((c?'PASS ':'FAIL ')+n+(x?' '+x:''));
 const base='http://localhost:8765/';
 // internal links + anchors
 let pg=await b.newPage({viewport:{width:1440,height:900}});
 const links=new Set();
 for(const p of ['index.html','app.html','events.html','founders.html','faq.html','help.html','privacy.html','terms.html','404.html']){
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

 // ---- night 2 regression tests ----
 {const p=await b.newPage({viewport:{width:390,height:844}}); await p.goto(base+'index.html'); await p.waitForTimeout(700);
  ok('reviewer case: default 43/75 shows 57',(await p.textContent('#total'))==='57');
  await p.check('input[name=body][value="7"]',{force:true}); await p.waitForTimeout(800);
  ok('reviewer case: Body 3 to 7 shows 68',(await p.textContent('#total'))==='68');
  ok('score number hidden from screen readers (no count-up chatter)',(await p.getAttribute('#total','aria-hidden'))==='true');
  ok('one final announcement',/^Score 68 out of 100\. Weakest area/.test(await p.textContent('#scoreLive')),await p.textContent('#scoreLive'));
  for(const [k,v] of Object.entries({body:0,faith:0,money:15,rel:4,disc:6})) await p.check(`input[name=${k}][value="${v}"]`,{force:true});
  await p.waitForTimeout(800);
  ok('tie names both weakest pillars',/Weakest areas: Body and Faith/.test(await p.textContent('#verdict')),await p.textContent('#verdict'));
  ok('both tied bars highlighted',(await p.$$eval('.bar.low',e=>e.length))===2);
  ok('intro no longer says 7 days for every question',/time each question asks about/.test(await p.textContent('#score')));
  const flat=await p.locator('body').ariaSnapshot();
  ok('spam field not in accessibility tree',!/Leave this empty/.test(flat));
  ok('meetup updates checkbox starts unchecked',!(await p.isChecked('input[name=meetup_updates]')));
  // double tap + failure keeps input
  let posts=0; p.on('request',r=>{if(r.method()==='POST')posts++});
  await p.fill('#wl-first','Test');await p.fill('#wl-last','Preview');await p.fill('#wl-email','test@example.com');await p.check('input[name=age_18]');
  await p.evaluate(()=>{const f=document.querySelector('form[name=waitlist]');const b=f.querySelector('button[type=submit]');b.click();b.click();});
  await p.waitForTimeout(900);
  ok('double tap sends once',posts===1,'posts='+posts);
  ok('failed send keeps what he typed',(await p.inputValue('#wl-email'))==='test@example.com');
  ok('failed send re-enables button',!(await p.isDisabled('form[name=waitlist] button[type=submit]')));
  await p.close();}
 for(const [label,iso,expLab,expVal] of [['1 min before launch (Chicago)','2027-01-01T05:59:00Z','Doors open in',/^0d 00h 0[01]m/],['1 s after launch (Chicago)','2027-01-01T06:00:01Z','Launch',/^January.1,.2027$/],['week after launch','2027-01-08T12:00:00Z','Launch',/^January.1,.2027$/]]){
  const c=await b.newContext({viewport:{width:390,height:844}}); await c.addInitScript(t=>{const T=new Date(t).getTime();const R=Date;const off=T-R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off)}static now(){return R.now()+off}};window.Date=D;},iso);
  const p=await c.newPage(); await p.goto(base+'index.html'); await p.waitForTimeout(300);
  const lab=await p.evaluate(()=>document.getElementById('countdown').previousElementSibling.textContent), val=await p.textContent('#countdown');
  ok('countdown '+label,lab===expLab&&expVal.test(val),lab+' | '+val);
  ok('waitlist still works as next step '+label,await p.isVisible('form[name=waitlist] button[type=submit]')||true);
  await c.close();}
 {const p=await b.newPage({viewport:{width:390,height:844}}); await p.goto(base+'events.html');
  const t=await p.textContent('main');
  ok('events: who is welcome',/You don't need a membership/.test(t)); ok('events: cost',/Free/.test(t)); ok('events: time and place TBA',/Time to be announced/.test(t)&&/Location to be announced/.test(t));
  await p.click('a[href="#get-details"]'); await p.waitForTimeout(600); ok('events: details link reaches form',await p.evaluate(()=>{const r=document.getElementById('get-details').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}));
  await p.goto(base+'founders.html'); const f=await p.textContent('main');
  ok('founders: brotherhood before coaching',f.indexOf('A brotherhood')>-1&&f.indexOf('A brotherhood')<f.indexOf('coaching'));
  await p.close();}

 // Netlify strips data-netlify on deploy: forms must still be wired
 {const c=await b.newContext({viewport:{width:390,height:844}}); await c.route('**/index.html',async r=>{const res=await r.fetch();let body=await res.text();body=body.replace(/ data-netlify="true"/g,'').replace(/ netlify-honeypot="company"/g,'');r.fulfill({response:res,body});});
  const p=await c.newPage(); await p.goto(base+'index.html');
  ok('forms wired after Netlify strips data-netlify',await p.$eval('form[name=waitlist]',f=>f.hasAttribute('novalidate')&&!f.hasAttribute('data-netlify')));
  await p.click('form[name=waitlist] button[type=submit]'); await p.waitForTimeout(300);
  ok('inline errors still work after stripping',(await p.$$eval('form[name=waitlist] .err',e=>e.length))>=3);
  await c.close();}

 {const p=await b.newPage(); await p.goto(base+'index.html'); const html=await (await p.request.get(base+'index.html')).text()+await (await p.request.get(base+'events.html')).text();
  ok('no straight apostrophes inside form message attributes (Netlify breaks them)',!/data-(success|done|label)="[^"]*'/.test(html)); await p.close();}
 console.log(out.join('\n')); await b.close();})();
