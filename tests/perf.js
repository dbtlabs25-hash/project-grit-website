const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const p of ['index.html','events.html','faq.html']){
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:3});const pg=await ctx.newPage();
const cdp=await ctx.newCDPSession(pg);
await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});
await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
await pg.addInitScript(()=>{window.__lcp=0;window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});});
await pg.goto('http://localhost:8765/'+p,{waitUntil:'load'});await pg.waitForTimeout(2500);
const r=await pg.evaluate(()=>({lcp:Math.round(window.__lcp),cls:window.__cls.toFixed(3),fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),bytes:performance.getEntriesByType('resource').reduce((a,e)=>a+(e.transferSize||e.encodedBodySize||0),0)}));
console.log(p,JSON.stringify(r));await ctx.close();}
await b.close();})();
