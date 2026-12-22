/* ---- simple visit counter (our own, no cookies, no third party) ----
   Counts page views, clicks on links and buttons, and form sign-ups into our
   own database so the founders can see visits and what people tap. Stores a
   random id for this browser, the page, the button text and where the visit
   came from (instagram, google, direct...). No IP address, name or email.
   Only runs on projgrit.com, and skips bots and automated browsers.
   Never counts the help page or taps on crisis lines: nobody tracks who looks for help. */
var gritTrack=(function(){
  var noop=function(){};
  try{
    if(!/^(www\.)?projgrit\.com$/.test(location.hostname)) return noop;
    var ua=navigator.userAgent||'';
    if(navigator.webdriver||/bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|embedly|whatsapp/i.test(ua)) return noop;
    var U='https://pouqsvxszvwthndyptwd.supabase.co/rest/v1/rpc/track_site_event', K='sb_publishable_LTK597sbpnG-Rxg4_ft3pA_RcqblNis';
    var rid=function(){var a=new Uint8Array(12);crypto.getRandomValues(a);return [].map.call(a,function(b){return ('0'+b.toString(36)).slice(-2);}).join('').replace(/[^a-z0-9]/g,'0');};
    var keep=function(store,k){try{var v=store.getItem(k);if(!v||!/^[a-z0-9]{12,40}$/.test(v)){v=rid();store.setItem(k,v);}return v;}catch(_){return rid();}};
    var visitor=keep(localStorage,'grit_v'), session=keep(sessionStorage,'grit_s');
    var source=(function(){
      try{
        var q=new URLSearchParams(location.search), utm=q.get('utm_source')||q.get('ref');
        var saved=sessionStorage.getItem('grit_src'); if(saved&&!utm) return saved;
        var r='', h=''; if(document.referrer){h=new URL(document.referrer).hostname.replace(/^www\./,'');}
        if(utm) r=utm;
        else if(!h||/projgrit\.com$/.test(h)) r='direct';
        else if(/instagram/.test(h)) r='instagram';
        else if(/facebook|fb\.com|fb\.me/.test(h)) r='facebook';
        else if(/tiktok/.test(h)) r='tiktok';
        else if(/google\./.test(h)) r='google';
        else if(/bing\.|duckduckgo|yahoo\./.test(h)) r='search';
        else if(/^t\.co$|twitter|x\.com/.test(h)) r='x';
        else if(/youtube|youtu\.be/.test(h)) r='youtube';
        else if(/linkedin|lnkd/.test(h)) r='linkedin';
        else r=h;
        r=String(r).toLowerCase().slice(0,40); sessionStorage.setItem('grit_src',r); return r;
      }catch(_){return 'direct';}
    })();
    var w=Math.min(screen.width||innerWidth,innerWidth||9999);
    var device=/iPad|Tablet/i.test(ua)||(w>=700&&w<1024&&'ontouchstart' in window)?'tablet':(w<700?'phone':'desktop');
    var page=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')||'/';
    if(/^\/help/.test(page)) return noop;
    var send=function(kind,label){
      try{fetch(U,{method:'POST',keepalive:true,headers:{apikey:K,'Content-Type':'application/json'},
        body:JSON.stringify({p_visitor:visitor,p_session:session,p_kind:kind,p_path:page,p_label:label||null,p_source:source,p_device:device})}).catch(noop);}catch(_){}
    };
    send('view');
    document.addEventListener('click',function(e){
      var el=e.target&&e.target.closest&&e.target.closest('a,button,[data-track]'); if(!el) return;
      if(el.matches('button[type=submit]')) return; // sign-ups count when they go through
      var label=el.getAttribute('data-track')||el.getAttribute('aria-label')||(el.textContent||'').replace(/\s+/g,' ').trim();
      var href=el.getAttribute('href')||'';
      if(/app\.projgrit\.com/.test(href)&&!el.getAttribute('data-track')) label='App: '+label;
      if(/^(tel:|sms:)|988|help(\.html)?($|#)|crisistextline|samhsa|veteranscrisisline/i.test(href)) return;
      send('click',label.slice(0,60)||href.slice(0,60)||'(no label)');
    },{capture:true,passive:true});
    return send;
  }catch(_){return noop;}
})();

(function(){
  var root=document.documentElement; root.classList.add('js');
  /* Lock the screen-height unit once. Phone browsers grow and shrink the screen as their toolbar hides and shows;
     sizes tied to it made the whole page change length mid-scroll, which threw you up or down the page. */
  var vhW=innerWidth; root.style.setProperty('--vh',(innerHeight/100)+'px');
  addEventListener('resize',function(){ if(innerWidth!==vhW){ vhW=innerWidth; root.style.setProperty('--vh',(innerHeight/100)+'px'); } });
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id){return document.getElementById(id)}

  /* ---- mobile menu: opens, closes on Escape or link tap, keeps keyboard focus inside while open ---- */
  var mt=$('menuToggle'), mm=$('mobileMenu');
  if(mt&&mm){
    var setMenu=function(open,refocus){
      if(open){mm.removeAttribute('hidden');}else{mm.setAttribute('hidden','');}
      mt.setAttribute('aria-expanded',open?'true':'false');mt.setAttribute('aria-label',open?'Close menu':'Open menu');
      document.body.classList.toggle('menu-open',open);
      var ic=mt.querySelector('path'); if(ic) ic.setAttribute('d',open?'M6 6l12 12M18 6L6 18':'M4 8h16M4 16h16');
      if(open){var first=mm.querySelector('a'); if(first) first.focus();}
      else if(refocus){mt.focus();}
    };
    mt.addEventListener('click',function(){setMenu(mm.hasAttribute('hidden'),true);});
    mm.addEventListener('click',function(e){if(e.target.closest('a')) setMenu(false,false);});
    addEventListener('keydown',function(e){
      if(mm.hasAttribute('hidden')) return;
      if(e.key==='Escape'){setMenu(false,true);return;}
      if(e.key==='Tab'){
        var items=[mt].concat([].slice.call(mm.querySelectorAll('a')));
        var i=items.indexOf(document.activeElement);
        if(e.shiftKey&&i<=0){e.preventDefault();items[items.length-1].focus();}
        else if(!e.shiftKey&&i===items.length-1){e.preventDefault();items[0].focus();}
        else if(i===-1){e.preventDefault();items[0].focus();}
      }
    });
  }

  /* ---- page ready: hero type entrance, nav state ---- */
  requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.add('ready')})});
  var navEl=document.querySelector('.nav');
  if(navEl){var navCheck=function(){navEl.classList.toggle('solid',scrollY>40)};addEventListener('scroll',navCheck,{passive:true});navCheck();}

  /* ---- roster of 100 ---- */
  var ro=$('roster'); if(ro){var h='';for(var r=0;r<100;r++)h+='<i></i>';ro.innerHTML=h;}

  /* ---- reveal on scroll ---- */
  var rises=[].slice.call(document.querySelectorAll('.rise,.final-h'));
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{rootMargin:'0px 0px -8% 0px'});
    rises.forEach(function(el){var r=el.getBoundingClientRect(); if(r.top<innerHeight) el.classList.add('in'); else io.observe(el);});
  } else rises.forEach(function(el){el.classList.add('in')});
  setTimeout(function(){rises.forEach(function(el){el.classList.add('in')})},4000);

  /* ---- GRIT sequence: the word nearest the middle of the screen lights its letter ---- */
  var words=[].slice.call(document.querySelectorAll('#acro li'));
  var letters=[].slice.call(document.querySelectorAll('.m-stage span'));
  if(words.length){
    var cur=-1;
    var seq=function(){
      var mid=innerHeight*0.5, best=0, bd=1e9;
      words.forEach(function(li,i){var r=li.getBoundingClientRect(), d=Math.abs(r.top+r.height/2-mid); if(d<bd){bd=d;best=i;}});
      if(best!==cur){cur=best;
        words.forEach(function(li,i){li.classList.toggle('on',i===best)});
        letters.forEach(function(sp,i){sp.classList.toggle('on',i===best)});}
    };
    var seqQ=0; addEventListener('scroll',function(){if(!seqQ){seqQ=1;requestAnimationFrame(function(){seqQ=0;seq();});}},{passive:true}); addEventListener('resize',seq); seq();
  }

  /* ---- timeline line fills as you read it ---- */
  var tl=$('tl');
  if(tl){
    var tlFill=function(){var r=tl.getBoundingClientRect(), p=(innerHeight*0.6-r.top)/r.height; tl.style.setProperty('--fill',Math.max(0,Math.min(1,p)).toFixed(3));};
    var tlQ=0; addEventListener('scroll',function(){if(!tlQ){tlQ=1;requestAnimationFrame(function(){tlQ=0;tlFill();});}},{passive:true}); tlFill();
  }

  /* ---- gentle parallax on photo frames ---- */
  var px=[].slice.call(document.querySelectorAll('[data-parallax]'));
  if(px.length&&!reduce&&!matchMedia('(hover:none),(max-width:960px)').matches){
    var pxRun=function(){px.forEach(function(el){var r=el.parentNode.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
      var c=(r.top+r.height/2-innerHeight/2)/innerHeight; el.style.transform='translate3d(0,'+(c*-6).toFixed(2)+'%,0)';});};
    addEventListener('scroll',pxRun,{passive:true}); pxRun();
  }

  /* ---- meetups: last Friday of each month ---- */
  function lastFriday(y,m){var d=new Date(y,m+1,0); while(d.getDay()!==5) d.setDate(d.getDate()-1); return d;}
  /* meetups start Friday, February 26, 2027. Nothing before that date is ever shown. */
  var FIRST=new Date(2027,1,26);
  function upcoming(n){
    var now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
    if(today<FIRST) today=FIRST;
    var out=[], y=today.getFullYear(), m=today.getMonth();
    while(out.length<n){var f=lastFriday(y,m); if(f>=today) out.push(f); m++; if(m>11){m=0;y++;}}
    return out;
  }
  var fridays=upcoming(6);
  var mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var NB='\u00a0';
  var monL=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var nx=fridays[0];
  var isFirst=nx.getTime()===FIRST.getTime();
  if($('nextDate')) $('nextDate').innerHTML='<b>'+mon[nx.getMonth()]+' '+nx.getDate()+'</b><span>'+(isFirst?'First meetup':'Next meetup')+'<br>Friday, '+monL[nx.getMonth()]+' '+nx.getDate()+', '+nx.getFullYear()+'</span>';
  if($('nextShort')) $('nextShort').textContent=mon[nx.getMonth()]+NB+nx.getDate()+','+NB+nx.getFullYear();
  if($('dates')) $('dates').innerHTML=fridays.map(function(d){return '<span>'+mon[d.getMonth()]+' '+d.getDate()+'</span>'}).join('');
  if($('dateList')) $('dateList').innerHTML=fridays.map(function(d){return '<li><b>'+mon[d.getMonth()]+' '+d.getDate()+'</b><span>Friday, '+monL[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()+'</span></li>'}).join('');

  /* ---- countdown to launch ---- */
  var cd=$('countdown');
  if(cd){
    var launch=new Date(Date.UTC(2027,0,1,6,0,0)); /* midnight Jan 1, 2027, America/Chicago (CST, UTC-6) */
    var timer=null;
    var tick=function(){
      var ms=launch-new Date();
      if(ms<=0){
        /* after launch: show the date plainly. Whether checkout is open is not something this static page knows,
           so it claims nothing. The waitlist buttons keep working as the next step until checkout links replace them. */
        var lab=cd.previousElementSibling; if(lab) lab.textContent='Launch';
        cd.textContent='January\u00a01,\u00a02027'; if(timer) clearInterval(timer); return;}
      var d=Math.floor(ms/864e5), h=Math.floor(ms%864e5/36e5), mi=Math.floor(ms%36e5/6e4), s=Math.floor(ms%6e4/1e3);
      cd.textContent=d+'d '+String(h).padStart(2,'0')+'h '+String(mi).padStart(2,'0')+'m '+String(s).padStart(2,'0')+'s';
    };
    tick(); if(launch-new Date()>0) timer=setInterval(tick,1000);
  }

  /* ---- scorecard: five real questions, each worth up to 15, total out of 75 shown out of 100 ---- */
  var quiz=$('quiz');
  if(quiz){
    var totalEl=$('total'), verdict=$('verdict'), tipEl=$('tip');
    var tips={body:'Thirty minutes. Today. A fast walk counts.',
      faith:'Start with one chapter a day.',
      money:"Find the one thing that put you over. There's usually one. Cut that one.",
      rel:'Tonight. Fifteen minutes. Phone in the other room. Ask her one question and listen to the whole answer.',
      disc:"Pick one. Make it small enough that you can't fail it. Do it tomorrow before you touch the phone."};
    var qs=[].slice.call(quiz.querySelectorAll('fieldset.q'));
    var shown=0;
    var animateNum=function(to){
      if(reduce){totalEl.textContent=to;shown=to;return;}
      var from=shown, t0=performance.now();
      (function step(t){var p=Math.min(1,(t-t0)/450), v=Math.round(from+(to-from)*(1-Math.pow(1-p,3)));
        totalEl.textContent=v; if(p<1) requestAnimationFrame(step); else shown=to;})(t0);
    };
    var pointsFor=function(q){
      var sel=q.querySelector('input:checked'); if(!sel) return 0;
      var v=+sel.value;
      if(q.hasAttribute('data-choice')) return v;
      return +q.getAttribute('data-pts').split(',')[v];
    };
    var announceT=null;
    var update=function(announce){
      var sum=0, low=null, lowP=99, pts={};
      qs.forEach(function(q){
        var id=q.getAttribute('data-q'), p=pointsFor(q); pts[id]=p; sum+=p;
        $('p-'+id).textContent=p;
        if(p<lowP){lowP=p;low=q;}
      });
      var score=Math.round(sum/75*100);
      animateNum(score);
      var allEven=qs.every(function(q){return pts[q.getAttribute('data-q')]===pts[qs[0].getAttribute('data-q')]});
      [].slice.call(document.querySelectorAll('.bar')).forEach(function(b){
        var id=b.getAttribute('data-for'); b.style.setProperty('--v',(pts[id]/15*100).toFixed(1)+'%');
        b.classList.toggle('low',!allEven&&low&&id===low.getAttribute('data-q'));
      });
      var lows=qs.filter(function(q){return pts[q.getAttribute('data-q')]===lowP;});
      var names=lows.map(function(q){return q.getAttribute('data-name').replace('&amp;','&');});
      var esc=function(t){return t.replace(/&/g,'&amp;');};
      var vText;
      if(allEven&&lowP===15){vText='Full marks across the board. Now help another man.';verdict.textContent=vText;tipEl.textContent='';}
      else if(allEven){vText='Even across the board. Start with one.';verdict.textContent=vText;tipEl.textContent=tips.body;}
      else{
        var list=names.length===1?names[0]:names.slice(0,-1).join(', ')+' and '+names[names.length-1];
        vText=(names.length===1?'Weakest area: ':'Weakest areas: ')+list;
        verdict.innerHTML=(names.length===1?'Weakest area: ':'Weakest areas: ')+'<span class="weak">'+esc(list)+'</span>';
        tipEl.textContent=tips[lows[0].getAttribute('data-q')];}
      [].slice.call(document.querySelectorAll('.bar')).forEach(function(b){b.classList.toggle('low',!allEven&&pts[b.getAttribute('data-for')]===lowP);});
      var sr=document.querySelector('#scoreRead .sr-only'); if(sr) sr.textContent='Example score: '+score+' out of 100.';
      if(announce){clearTimeout(announceT);announceT=setTimeout(function(){$('scoreLive').textContent='Score '+score+' out of 100. '+vText+'.';},500);}
    };
    quiz.addEventListener('change',function(){update(true);}); update(false);
  }

  /* ---- plan picker on the waitlist form follows the button you tapped ---- */
  [].slice.call(document.querySelectorAll('[data-plan]')).forEach(function(a){
    a.addEventListener('click',function(){var sel=$('wl-plan'); if(sel) sel.value=a.getAttribute('data-plan');});
  });

  /* ---- forms: Netlify Forms, submitted in place, with clear inline errors ---- */
  var errText=function(i){
    if(i.validity.valueMissing) return i.type==='checkbox'?'Check this box to continue.':'This one is required.';
    if(i.validity.typeMismatch&&i.type==='email') return 'That email doesn\'t look right. Check it and try again.';
    return 'Check this one.';
  };
  var setErr=function(i,msg){
    var host=i.closest('.field')||i.closest('.check')||i.parentNode, id=(i.id||i.name)+'-err', el=document.getElementById(id);
    if(msg){
      if(!el){el=document.createElement('p');el.className='err';el.id=id;el.setAttribute('aria-live','polite');host.appendChild(el);}
      el.textContent=msg; i.setAttribute('aria-invalid','true'); i.setAttribute('aria-describedby',id);
    }else if(el){el.remove(); i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby');}
  };
  [].slice.call(document.querySelectorAll('form')).filter(function(f){return f.querySelector('input[name="form-name"]');}).forEach(function(f){
    f.setAttribute('novalidate','');
    var fields=[].slice.call(f.querySelectorAll('input:not([type=hidden]):not([name=company]),select'));
    fields.forEach(function(i){
      var ev=i.type==='checkbox'?'change':'blur';
      i.addEventListener(ev,function(){ if(i.getAttribute('aria-invalid')) setErr(i,i.checkValidity()?'':errText(i)); });
      i.addEventListener('input',function(){ if(i.getAttribute('aria-invalid')&&i.checkValidity()) setErr(i,''); });
    });
    // Bot check for the visit counter. Bots fill the hidden "company" box,
    // or submit without a person ever touching the form. Those still see the
    // normal thank-you, but nothing is sent and nothing is counted.
    var touched=false, shownAt=Date.now();
    ['keydown','pointerdown','touchstart','input'].forEach(function(t){f.addEventListener(t,function(){touched=true;},{passive:true});});
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var msg=f.querySelector('.form-msg'), btn=f.querySelector('button[type=submit]');
      var hp=f.querySelector('input[name=company]');
      if((hp&&hp.value)||!touched||Date.now()-shownAt<2500){
        f.reset(); f.classList.add('sent'); btn.disabled=true;
        msg.textContent=f.getAttribute('data-success')||'Got it. We will be in touch.';
        btn.textContent=btn.getAttribute('data-done')||'Sent';
        return;
      }
      var bad=fields.filter(function(i){var ok=i.checkValidity(); setErr(i,ok?'':errText(i)); return !ok;});
      if(bad.length){ msg.textContent=''; bad[0].focus(); return; }
      btn.disabled=true; btn.textContent='Sending...';
      var fd=new FormData(f), body=new URLSearchParams(fd).toString();
      fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body})
        .then(function(r){if(!r.ok) throw new Error(r.status);
          // Waitlist: after it saves, ask the app server to send the welcome
          // email and the founders' alert. Best effort: the signup is already safe.
          // Only the real site sends emails. Previews and local copies never do,
          // so test signups can't reach a real inbox.
          if(f.getAttribute('name')==='waitlist'&&/^(www\.)?projgrit\.com$/.test(location.hostname)){
            var o={}; fd.forEach(function(v,k){if(k!=='form-name') o[k]=v;});
            try{fetch('https://app.projgrit.com/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(function(){});}catch(_){}
          }
          gritTrack('signup',f.getAttribute('name')==='waitlist'?'Waitlist':f.getAttribute('name')==='events'?'Event updates':f.getAttribute('name')||'Form');
          f.reset(); f.classList.add('sent');
          msg.textContent=f.getAttribute('data-success')||'Got it. We will be in touch.';
          msg.setAttribute('tabindex','-1'); msg.focus({preventScroll:true});
          btn.textContent=btn.getAttribute('data-done')||'Sent';
        })
        .catch(function(){
          btn.disabled=false; btn.textContent=btn.getAttribute('data-label')||'Send';
          msg.textContent='That did not go through. Try again, or email team@projgrit.com.';
        });
    });
  });

  /* ---- sticky join bar: shows after the hero, hides near the sign-up form, the footer, and while typing ---- */
  var bar=$('joinbar'), hero=$('top');
  // The bar only shows on wide screens (CSS hides it on phones); skip the scroll work where it can't show.
  if(bar&&hero&&getComputedStyle(bar).display!=='none'){
    var avoid=[].slice.call(document.querySelectorAll('#waitlist,#join,footer,.next-step,.cta-band,.final'));
    var typing=false;
    var barCheck=function(){
      var past=hero.getBoundingClientRect().bottom<0;
      var near=avoid.some(function(el){var r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;});
      bar.classList.toggle('show',past&&!near&&!typing);
    };
    document.addEventListener('focusin',function(e){if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){typing=true;barCheck();}});
    document.addEventListener('focusout',function(){typing=false;setTimeout(barCheck,50);});
    addEventListener('scroll',barCheck,{passive:true}); addEventListener('resize',barCheck); barCheck();
  }

  /* ---- a few embers in the hero only ---- */
  var cv=$('embers'); if(!cv||reduce) return;
  var host=cv.parentNode, ctx=cv.getContext('2d'), W=0,H=0,dpr=Math.min(devicePixelRatio||1,2), parts=[], live=true;
  function size(){W=host.clientWidth;H=host.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);}
  size(); var lastW=W; addEventListener('resize',function(){ if(host.clientWidth!==lastW){lastW=host.clientWidth; size();} });
  function spawn(init){return{x:Math.random()*W,y:init?Math.random()*H:H+10,r:Math.random()*1.3+.4,vy:-(Math.random()*.35+.15),vx:(Math.random()-.5)*.2,life:Math.random()*.5+.3,ph:Math.random()*6.28}}
  var N=Math.round(Math.min(26,Math.max(12,W/50))); for(var k=0;k<N;k++) parts.push(spawn(true));
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){live=es[0].isIntersecting; if(live) requestAnimationFrame(draw);}).observe(host);}
  function draw(){
    if(!live) return;
    ctx.clearRect(0,0,W,H);
    parts.forEach(function(p,i){
      p.y+=p.vy; p.x+=p.vx+Math.sin((p.y+p.ph*40)/70)*.12;
      var fade=Math.max(0,Math.min(1,p.y/H))*p.life;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283);
      ctx.fillStyle='rgba(214,170,110,'+(fade*.7).toFixed(3)+')'; ctx.fill();
      if(p.y<-10) parts[i]=spawn(false);
    });
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
