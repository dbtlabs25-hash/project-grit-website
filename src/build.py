import re, os, sys
os.chdir('/home/claude/projgrit')
main=open('home.html').read()
DOMAIN='https://projgrit.com'

def header(active):
    items=[('index.html#standard','The Standard','home'),('app.html','The App','app'),('events.html','Events','events'),('founders.html','Founders','founders'),('faq.html','FAQ','faq')]
    lis=''.join('<li><a href="%s"%s>%s</a></li>'%(h,' aria-current="page"' if k==active else '',t) for h,t,k in items)
    mob=''.join('<a href="%s">%s</a>'%(h,t) for h,t,k in items)
    return '''<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="wrap">
    <!-- WORDMARK PLACEHOLDER: swap for the real logo when it's final -->
    <a class="wm" href="index.html"><small>Project</small> <b>Grit</b></a>
    <nav aria-label="Main"><ul>%s</ul></nav>
    <a class="btn btn-solid" href="index.html#waitlist">Join</a>
    <button class="menu-btn" id="menuToggle" aria-expanded="false" aria-controls="mobileMenu" aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg></button>
  </div>
</header>
<nav class="mobile-menu" id="mobileMenu" hidden aria-label="Mobile">%s<a class="btn btn-solid" href="index.html#waitlist">Get first access</a></nav>
'''%(lis,mob)

FOOT='''<footer>
  <div class="f-grid">
    <div class="f-help"><b>Need help right now?</b><p>Call or text <a href="tel:988">988</a>. If it's an emergency, call 911. <a href="help.html">More help</a></p></div>
    <nav class="f-links" aria-label="Footer"><a href="index.html#standard">The Standard</a><a href="app.html">The App</a><a href="events.html">Events</a><a href="founders.html">Founders</a><a href="faq.html">FAQ</a><a href="help.html">Help</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></nav>
    <div class="f-meta"><p><a href="mailto:team@projgrit.com">team@projgrit.com</a></p><p>&copy; 2026 Project Grit LLC</p></div>
  </div>
  <div class="bigmark" aria-hidden="true">GRIT</div>
</footer>
'''

CTA_BAND='<section class="cta-band"><div class="wrap"><div><p class="eyebrow">Founding 100 &middot; doors open January 1, 2027</p><h2>Get first access.</h2><p class="muted">The waitlist is free. No payment today. The first 100 men who join when checkout opens keep their rate as long as they stay members.</p></div><a class="btn btn-solid" href="index.html#waitlist">Join the waitlist <span class="arrow" aria-hidden="true">&rarr;</span></a></div></section>'
def page(fname,title,desc,active,body,joinbar=False):
    if fname in ('events.html','founders.html','faq.html','app.html'): body=body.replace('</main>',CTA_BAND+'\n</main>')
    head='''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%s</title>
<meta name="description" content="%s">
<meta property="og:title" content="%s">
<meta property="og:description" content="%s">
<meta property="og:type" content="website">
<meta property="og:url" content="%s/%s">
<meta property="og:image" content="%s/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0B0D0E">
<link rel="canonical" href="%s/%s">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="preload" href="fonts/bsd-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
</head>
<body>
'''%(title,desc,title,desc,DOMAIN,'' if fname=='index.html' else fname,DOMAIN,DOMAIN,'' if fname=='index.html' else fname)
    jb='<aside class="joinbar" id="joinbar" aria-label="Quick join"><a class="btn btn-solid" href="#waitlist">Get first access</a></aside>\n' if joinbar else ''
    html=head+header(active)+body+'\n'+FOOT+jb+'<script src="site.js" defer></script>\n</body>\n</html>\n'
    for d in ('January 1, 2027','February 26, 2027','Feb 26, 2027'):
        html=html.replace(d,d.replace(' ','\u00a0'))
    assert '—' not in html and '–' not in html, fname
    open(fname,'w').write(html)

WAITLIST='''
    <div class="waitlist" id="waitlist">
      <div class="head rise" style="margin:0">
        <p class="eyebrow">Founding 100 · doors open January 1, 2027</p>
        <h2>Hold your spot.</h2>
        <p class="lede muted">Checkout opens at launch. Put your name down now and you'll be first in line for a Founding 100 rate, locked as long as you stay a member. No payment today.</p>
      </div>
      <form class="form rise" name="waitlist" method="POST" data-netlify="true" netlify-honeypot="company" data-success="You’re on the list. We’ll email you before doors open January 1.">
        <input type="hidden" name="form-name" value="waitlist">
        <p class="hp" aria-hidden="true"><label>Leave this empty <input name="company" tabindex="-1" autocomplete="off"></label></p>
        <div class="two">
          <div class="field"><label for="wl-first">First name</label><input id="wl-first" name="first_name" autocomplete="given-name" autocapitalize="words" required></div>
          <div class="field"><label for="wl-last">Last name</label><input id="wl-last" name="last_name" autocomplete="family-name" autocapitalize="words" required></div>
        </div>
        <div class="field"><label for="wl-email">Email</label><input id="wl-email" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required></div>
        <div class="field"><label for="wl-phone">Phone (optional)</label><input id="wl-phone" type="tel" name="phone" autocomplete="tel"></div>
        <div class="field"><label for="wl-plan">Plan</label>
          <select id="wl-plan" name="plan"><option value="annual">Annual, $69.99 a year</option><option value="monthly">Monthly, $9.99 a month</option><option value="undecided">Not sure yet</option></select></div>
        <label class="check"><input type="checkbox" name="meetup_reminders" value="yes" checked> Send me meetup reminders too</label>
        <label class="check"><input type="checkbox" name="age_18" value="yes" required> I'm 18 or older</label>
        <button class="btn btn-solid" type="submit" data-label="Hold my spot">Hold my spot <span class="arrow" aria-hidden="true">&rarr;</span></button>
        <p class="form-msg" role="status" aria-live="polite"></p>
      </form>
    </div>
'''

# ---- index ----
m=main
m=m.replace('<p class="eyebrow">Free · open to any man</p>','<p class="eyebrow">Free and open</p>')
m=m.replace('Free and open</p>','Free and open</p>',1)
m=m.replace('href="#join">Join the Founding 100','href="#waitlist">Join the Founding 100')
m=m.replace('<a class="btn btn-ghost" href="#join">Join monthly</a>','<a class="btn btn-ghost" href="#waitlist" data-plan="monthly">Join monthly</a>')
m=m.replace('<a class="btn btn-solid" href="#join">Join annual','<a class="btn btn-solid" href="#waitlist" data-plan="annual">Join annual')
m=m.replace('[CANCEL TERMS: FOUNDERS TO CONFIRM]','[CANCEL TERMS: TO CONFIRM]')
m=m.replace('Bring yourself. Bring a friend if he needs it.','Yourself. Bring a friend.') if 'Bring a friend if he needs it' in m else m
m=m.replace('<dd>Yourself. Bring a friend if he needs it.</dd>','<dd>Yourself. Bring a friend.</dd>')
# waitlist after pricing note
anchor='Meetups are always free. Membership is how you go further. Members 18 and up.</p>'

m=m.replace('<a class="btn btn-ghost" href="#friday">Come to a meetup</a>','<a class="btn btn-ghost" href="events.html">Come to a meetup</a>')
m=m.replace('<details><summary>Who can join?</summary>','<details><summary>Who can join?</summary>')
m=m.replace('</div>\n  </div>\n</section>\n\n<!-- FINAL -->','    <p style="margin-top:26px"><a class="btn btn-ghost" href="faq.html">All questions</a></p>\n    </div>\n  </div>\n</section>\n\n<!-- FINAL -->')
m=m+'\n<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Project Grit","url":"https://projgrit.com","email":"team@projgrit.com","logo":"https://projgrit.com/favicon.svg"}</script>'
page('index.html','Project Grit | Christian Men\'s Brotherhood','A Christian brotherhood for men, wherever you live. Five areas of life, one standard, and brothers who hold you to it. Founding 100 opens January 1, 2027.','home',m,joinbar=True)

# ---- events ----
ev='''<main id="main">
<section class="page-head"><div class="wrap">
  <p class="eyebrow">In person &middot; free and open to anyone</p>
  <h1>First meetup.<br>Feb 26.</h1>
  <p class="lede muted">Friday, February 26, 2027. Then the last Friday of every month. Free, and you don't need to be a member. Time and place are still to be announced.</p>
</div></section>
<section class="pg"><div class="wrap meet">
  <div class="ticket rise">
    <div class="top"><div class="next" id="nextDate"><b>Feb 26</b><span>First meetup<br>Friday, February 26, 2027</span></div></div>
    <dl>
      <dt>Who</dt><dd>Anyone. It&rsquo;s built for men, and no one is turned away. You don't need a membership. Bring a friend.</dd>
      <dt>Cost</dt><dd>Free</dd>
      <dt>Time</dt><dd class="tba">Time to be announced</dd>
      <dt>Place</dt><dd class="tba">Location to be announced</dd>
      <dt>Details</dt><dd><a href="#get-details">Get the time and place by email</a></dd>
      <dt>Also planned</dt><dd>Quarterly guest speakers and service projects, dates to come</dd>
    </dl>
    <div class="free"><span>Admission</span><span>Free</span></div>
  </div>
  <div class="rise">
    <p class="eyebrow">The first six</p>
    <ul class="date-list" id="dateList" aria-label="Upcoming meetup dates"></ul>
  </div>
</div></section>
<section class="pg" style="padding-top:0" id="get-details"><div class="wrap waitlist">
  <div class="head rise" style="margin:0"><p class="eyebrow">Be first to know</p><h2>Get the time<br>and place.</h2><p class="lede muted">We'll email you when the time and location are set. That's it.</p></div>
  <form class="form rise" name="events" method="POST" data-netlify="true" netlify-honeypot="company" data-success="Done. We’ll email you when the time and place are set.">
    <input type="hidden" name="form-name" value="events">
    <p class="hp" aria-hidden="true"><label>Leave this empty <input name="company" tabindex="-1" autocomplete="off"></label></p>
    <div class="field"><label for="ev-name">First name</label><input id="ev-name" name="first_name" autocomplete="given-name" autocapitalize="words" required></div>
    <div class="field"><label for="ev-email">Email</label><input id="ev-email" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required></div>
    <button class="btn btn-solid" type="submit" data-label="Tell me" data-done="You’re set">Tell me <span class="arrow" aria-hidden="true">&rarr;</span></button>
    <p class="form-msg" role="status" aria-live="polite"></p>
    <p class="fine agree">We only use your email for meetup updates.</p>
  </form>
</div></section>
</main>'''
page('events.html','Meetups | Project Grit','The first Project Grit meetup is Friday, February 26, 2027, then the last Friday of every month. Free and open to anyone.','events',ev)

fo='''<main id="main">
<section class="page-head"><div class="wrap">
  <p class="eyebrow">Who's behind it</p>
  <h1>Two men.<br>One standard.</h1>
  <p class="lede muted">Project Grit was started by two friends who wanted a place for men to get better together.</p>
</div></section>

<section class="pg"><div class="wrap">
  <div class="founders">
    <!-- PHOTOS and BIOS: add <img> inside .photo and a <p> bio inside .body when the founders write them -->
    <article class="founder rise"><div class="photo mono" aria-hidden="true"><span>T</span></div><div class="body"><span class="eyebrow">Co-Founder</span><h2>Travis</h2></div></article>
    <article class="founder rise"><div class="photo mono" aria-hidden="true"><span>B</span></div><div class="body"><span class="eyebrow">Co-Founder</span><h2>Branden</h2></div></article>
  </div>
</div></section>

<section class="pg" style="padding-top:0"><div class="wrap">
  <div class="v-list-wrap rise">
    <p class="eyebrow">What they're building</p>
    <h2>A brotherhood,<br>not a program.</h2>
    <ol class="v-list">
      <li><span class="v-when">The standard</span><div><h3>Five areas of life</h3><p>Body, Faith, Finances and Career, Relationships, Discipline and Character. Every man, all five.</p></div></li>
      <li><span class="v-when">The brothers</span><div><h3>Men who notice</h3><p>A private members Facebook group, online video calls for members anywhere, and a free meetup the last Friday of every month starting February 26, 2027.</p></div></li>
      <li><span class="v-when">The faith</span><div><h3>Christian, stated plainly</h3><p>Built on Christian faith and nondenominational. Not therapy, and never a replacement for it.</p></div></li>
    </ol>
    <p style="margin-top:28px"><a class="btn btn-line" href="index.html#standard">See the standard <span class="arrow" aria-hidden="true">&rarr;</span></a></p>
  </div>
</div></section>

<section class="pg" style="padding-top:0"><div class="wrap">
  <div class="aside-note rise">
    <p class="eyebrow">Separate from membership</p>
    <p>Each founder also offers one-on-one coaching, sold on its own and not part of membership: weight loss coaching with Travis, and running coaching with Branden. Email <a href="mailto:team@projgrit.com?subject=Coaching">team@projgrit.com</a> to ask.</p>
  </div>
</div></section>
</main>'''
page('founders.html','Founders | Project Grit','Meet Travis and Branden, the co-founders of Project Grit, a Christian men\'s brotherhood.','founders',fo)

ap='''<main id="main">
<section class="page-head"><div class="wrap">
  <p class="eyebrow">Members only</p>
  <h1>What\'s inside<br>the app.</h1>
  <p class="lede muted">Built for an ordinary Tuesday, and an honest record of it two years later. We\'re not therapy, and we never replace it. We\'re the twenty eight days between appointments.</p>
</div></section>
<section class="pg"><div class="wrap">
  <ol class="std-list app-list"><li class="rise"><span class="num">01</span><h2>The Word, every day</h2><p>One verse a day, the same for every man (World English Bible). A short reflection and one thing to do today. Tap Read today and the whole chapter opens. Keep a streak. Keep the verses that hit.</p></li><li class="rise"><span class="num">02</span><h2>The assessment</h2><p>Five areas, eight questions each, about two minutes per area. It scores what you actually did, not how you feel. You get a number, where it fell short, and what to work on. Your points save to your history. Your answers never do.</p></li><li class="rise"><span class="num">03</span><h2>Goals that keep a record</h2><p>Up to three at a time. Pick from 41 presets or build your own. One tap a day when it\'s done. Nothing resets on Monday. Pause a goal and the paused weeks don\'t count against you.</p></li><li class="rise"><span class="num">04</span><h2>Weekly check-in</h2><p>Five sliders, one per area. Thirty seconds. No journal.</p></li><li class="rise"><span class="num">05</span><h2>Progress</h2><p>One number out of 100, every area over time, goals kept by week, and any two months side by side. From the last 7 days to all time.</p></li><li class="rise"><span class="num">06</span><h2>The brotherhood</h2><p>A free meetup the last Friday of every month, open to anyone, member or not. First one Friday, February 26, 2027. Add it to your calendar from the app. Plus the private members Facebook group, and online video calls so members who aren't near a meetup still get face time with their brothers.</p></li><li class="rise"><span class="num">07</span><h2>Reminders you choose <em class="soon">Coming soon</em></h2><p>Morning verse, an evening goal check, a weekly check-in nudge, and meetup reminders. Quiet hours. Off unless you turn them on.</p></li><li class="rise"><span class="num">08</span><h2>Help, one tap away</h2><p>988, Crisis Text Line, SAMHSA, and the Veterans Crisis Line from every screen. No login. We never track who opens it.</p></li><li class="rise"><span class="num">09</span><h2>Private by design</h2><p>Your private data is numbers, dates, and fixed labels. There\'s nowhere to type anything about yourself, on purpose. No other member can see your records. The founders can reach the database as administrators and don\'t browse member records. We never sell data.</p></li><li class="rise"><span class="num">10</span><h2>Built for your phone</h2><p>Add it to your home screen and it opens to your day. Sign in once with an email link or code. No password.</p></li></ol>
</div></section>
</main>'''
page('app.html','The App | Project Grit','What\'s inside the Project Grit app: a daily verse, the five-area assessment, goals that keep a record, a weekly check-in, and your progress over time.','app',ap)
faqs=[
('Do I have to be a Christian?','Project Grit is built on Christian faith and we don\'t hide that. If you\'re curious, skeptical, or haven\'t been to church in years, you\'re welcome here.'),
('Is this therapy?','No. It never replaces counseling or professional help. Think of it as what happens in the weeks between appointments: a standard, a scorecard, and men who check on you. If you need help right now, call or text 988.'),
('What does it cost?','$9.99 a month or $69.99 a year. The first 100 members keep their price as long as they stay members.'),
('What is the Founding 100?','The first 100 men to join lock in their price for as long as they stay a member. When the price goes up later, theirs doesn\'t.'),
('What do I get as a member?','The app (daily verse, five-area assessment, goals that keep a record, weekly check-in, and your progress over time), an onboarding call with a founder, a welcome patch, online video calls for members anywhere, and the private members Facebook group.'),
('Who can join?','Anyone 18 and up, wherever you live. Project Grit is built for men, and we don\'t turn anyone away.'),
('Where does the community happen?','Online, in the app, a private members Facebook group, and video calls for members who aren\'t near a meetup. Plus an in-person meetup the last Friday of every month, starting February 26, 2027.'),
('How does the scorecard work?','When you join, you score yourself on all five pillars based on what you actually did in the last 7 to 30 days. It\'s built to be honest, not flattering. You retake it over time and watch where you move.'),
('How do goals work?','Pick up to three at a time, from 41 presets or built your own way. One tap a day when it\'s done. Nothing resets on Monday, and every day you did it stays on your record.'),
('Is the app therapy?','No. We\'re not therapy, and we never replace it. We\'re the twenty eight days between appointments.'),
('Who sees my data?','Your scores and trackers are private. The scorecard on this website does not save or send anything.'),
('When is the first meetup?','Friday, February 26, 2027. After that, the last Friday of every month. Time and location will be announced.'),
('Do I have to be a member to come to a meetup?','No. Meetups are free and open to anyone. They\'re built for men, and no one is turned away.'),
('Can I cancel?','Yes, any time, from your account page or by emailing team@projgrit.com. You keep access until the end of the period you paid for. Full details are in our <a href="terms.html#billing">billing and cancellation terms</a>.'),
('Is joining the waitlist the same as paying?','No. The waitlist is free. You hear first when checkout opens January 1, 2027, and nobody is charged until they choose to join. The founding rate goes to the first 100 men who join.'),
('Is there a church affiliation?','No. Project Grit is Christian and nondenominational.'),
('When does it start?','Doors open January 1, 2027. Join the waitlist now to hold a Founding 100 spot.'),
]
import html as H, json
items=''.join('<details><summary>%s</summary><p>%s</p></details>'%(H.escape(q),a) for q,a in faqs)
ld=json.dumps({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub("<[^>]+>","",a)}} for q,a in faqs if '[' not in a]})
fq='''<main id="main">
<section class="page-head"><div class="wrap"><p class="eyebrow">Straight answers</p><h1>Questions.</h1></div></section>
<section><div class="wrap"><div class="faq">%s</div>
<p class="muted" style="margin-top:28px">Still have a question? Email <a href="mailto:team@projgrit.com">team@projgrit.com</a>.</p></div></section>
</main>
<script type="application/ld+json">%s</script>'''%(items,ld)
page('faq.html','FAQ | Project Grit','Straight answers about Project Grit: cost, faith, meetups, the community, the scorecard, the Founding 100, and who can join.','faq',fq)

hp='''<main id="main">
<section class="page-head"><div class="wrap"><p class="eyebrow">Help</p><h1>Need help<br>right now?</h1></div></section>
<section><div class="wrap" style="max-width:820px">
  <div class="help-big">
    <p class="lede">If you're thinking about hurting yourself, or you're in danger, reach out now.</p>
    <div class="num">988</div>
    <p>Call or text <a href="tel:988">988</a>, the Suicide and Crisis Lifeline. Free, 24/7. You can also chat at <a href="https://988lifeline.org" target="_blank" rel="noopener">988lifeline.org</a>.</p>
    <p>If it's an emergency, call <a href="tel:911">911</a>.</p>
  </div>
  <div class="resources">
    <div><b>Veterans</b><span>Call 988 and press 1, or text <a href="sms:838255">838255</a>.</span></div>
  </div>
  <p class="muted" style="margin-top:28px">Project Grit is a brotherhood, not a crisis service. The people at 988 are trained for this. Call them.</p>
</div></section>
</main>'''
page('help.html','Help | Project Grit','If you need help right now, call or text 988. If it\'s an emergency, call 911.','help',hp)

def toc(items): return '<nav class="toc" aria-label="On this page">'+''.join('<a href="#%s">%s</a>'%(i,t) for i,t in items)+'</nav>'
def sec(i,t,body): return '<section class="lg-sec" id="%s"><h2>%s</h2>%s</section>'%(i,t,body)
P=lambda *ps: ''.join('<p>%s</p>'%p for p in ps)
L=lambda *ls: '<ul>'+''.join('<li>%s</li>'%l for l in ls)+'</ul>'
MAIL='<a href="mailto:team@projgrit.com">team@projgrit.com</a>'

pv_items=[('collect','What we collect'),('use','How we use it'),('share','Who we share it with'),('private','Your scores stay yours'),('cookies','Cookies'),('facebook','The Facebook group'),('age','18 and older'),('rights','Your choices'),('keep','How long we keep it'),('security','Security'),('changes','Changes')]
pv='<main id="main">\n<section class="page-head"><div class="wrap"><p class="eyebrow">Project Grit LLC</p><h1>Privacy<br>policy.</h1><p class="lede muted">Effective January 1, 2027. What we collect, why, and what you control. Short version: we only collect what we need to run Project Grit, and we never sell it.</p></div></section>\n<section class="pg"><div class="wrap legal">'+toc(pv_items)+'<div class="prose">'
pv+=sec('collect','What we collect',P('From our website forms: your name, email, phone number if you give it, the plan you\'re interested in, and whether you want meetup updates.','If you become a member, we also keep:')+L('Your account information.','Your billing status from Stripe, like whether your membership is active and which plan you\'re on. Stripe handles your card. We never see or store your full card number.','Your assessment scores and tracker counts. These are numbers only. There is nowhere in the app to type free text into your scores or trackers.'))
pv+=sec('use','How we use it',P('To run your membership and billing, set up your onboarding call, send launch and meetup emails, and answer you when you reach out. That\'s it.'))
pv+=sec('share','Who we share it with',P('Only the companies we need to run the service:')+L('Stripe, for payments.','Netlify, which hosts this website and receives our sign-up forms.','The companies that host our app and its database.','Our email provider.')+P('<strong>We never sell your personal information.</strong> We may also share information if the law requires it.'))
pv+=sec('private','Your scores stay yours',P('Your assessment scores and trackers are private to you. Nobody at Project Grit browses individual member data.','The sample scorecard on this website runs in your browser. Nothing you tap there is saved or sent anywhere.'))
pv+=sec('cookies','Cookies',P('This website does not use cookies, analytics, or tracking tools, and it does not load anything from other companies\' servers. If that changes, we\'ll update this policy first. Stripe may use its own cookies on its checkout pages to process payments and prevent fraud.'))
pv+=sec('facebook','The Facebook group',P('Our members community runs on Facebook. What you post there is handled by Meta, and Meta\'s privacy policy covers it.'))
pv+=sec('age','18 and older',P('Project Grit is for people 18 and older. We don\'t knowingly collect information from anyone under 18. If we learn we have, we delete it.'))
pv+=sec('rights','Your choices',P('Email '+MAIL+' any time to see the information we have about you, fix it, delete it, or stop marketing emails. Every marketing email also has a way to unsubscribe.'))
pv+=sec('keep','How long we keep it',P('We keep your information while your membership is active or while you\'re on our lists. When you ask us to delete it, we do that within a reasonable time. The one exception is billing records the law requires us to keep.'))
pv+=sec('security','Security',P('We use reputable providers, keep access to member data limited, and never store card numbers. No system is perfectly secure, so we can\'t promise nothing will ever go wrong. If something does go wrong with your information, we\'ll tell you.'))
pv+=sec('changes','Changes',P('If we change this policy, we\'ll post the new version here and email members before it takes effect.','Questions? Email '+MAIL+'.'))
pv+='</div></div></section>\n</main>'
page('privacy.html','Privacy Policy | Project Grit','What Project Grit collects, why, and what you control. We never sell your personal information.','',pv)

tm_items=[('who','Who can join'),('billing','Billing and cancellation'),('conduct','The standard for conduct'),('not-therapy','Not therapy or medical advice'),('meetups','Meetups and events'),('tools','Scores and trackers'),('content','Ownership'),('liability','Limits of liability'),('changes','Changes and Iowa law')]
tm='<main id="main">\n<section class="page-head"><div class="wrap"><p class="eyebrow">Project Grit LLC</p><h1>Terms.</h1><p class="lede muted">Effective January 1, 2027. These are the terms for using this website and being a Project Grit member. Project Grit LLC is an Iowa limited liability company.</p></div></section>\n<section class="pg"><div class="wrap legal">'+toc(tm_items)+'<div class="prose">'
tm+=sec('who','Who can join',L('You must be 18 or older.','One membership per person. Don\'t share your account.','Joining the Founding 100 waitlist is free and is not a purchase. Nobody is charged until they choose to join after checkout opens January 1, 2027.'))
tm+=sec('billing','Billing and cancellation',
 '<div class="price-pair"><div><b>Monthly</b><span>$9.99 a month</span></div><div><b>Annual</b><span>$69.99 a year</span></div></div>'+
 '<h3>Payments</h3>'+P('Prices are in US dollars. Payments run through Stripe. Project Grit never sees or stores your full card number. Taxes are added where the law requires.')+
 '<h3>Automatic renewal</h3>'+P('Your membership renews automatically until you cancel. Monthly renews every month. Annual renews every year. We email you 7 days before every annual renewal.')+
 '<h3>Canceling</h3>'+P('Cancel any time from your account page, or email '+MAIL+'. You keep access until the end of the period you already paid for.')+
 '<h3>Refunds</h3>'+L('<strong>Monthly:</strong> no refunds for partial months.','<strong>Annual:</strong> a full refund if you cancel within 14 days of your first annual charge. After that, no refunds, but you keep access until your year ends.')+
 '<h3>The Founding 100 rate</h3>'+P('The first 100 members keep their rate for as long as their membership stays active. If you cancel, or your membership ends because a payment failed, the Founding rate is gone. If you rejoin, you pay the current price.')+
 '<h3>Price changes</h3>'+P('We\'ll give you at least 30 days\' notice by email before a new price applies to you. Founding 100 members are exempt for as long as they stay active.')+
 '<h3>Failed payments</h3>'+P('If a payment fails, Stripe will try your card again. If it still fails, your access pauses until you update your card.')+
 '<h3>A charge looks wrong?</h3>'+P('Email '+MAIL+' first. If we made a mistake, we\'ll make it right.'))
tm+=sec('conduct','The standard for conduct',P('Treat your brothers with respect. That means no harassment, threats, hate, sexual content, selling, or sharing another member\'s private information.','We can remove anyone who breaks this standard. There is no refund when a membership is ended for conduct.','What is shared in the members Facebook group stays in the group. Facebook\'s own rules apply there too.'))
tm+=sec('not-therapy','Not therapy or medical advice',P('Project Grit is a brotherhood. It is not therapy, counseling, or medical care, and it never replaces them.','Health and fitness content is general information. Check with your doctor before you start a new exercise or diet plan.','If you need help right now, call or text <a href="tel:988">988</a>. If it\'s an emergency, call 911.'))
tm+=sec('meetups','Meetups and events',P('Meetups are free and open to anyone. Coming is your choice, and you attend at your own risk.'))
tm+=sec('tools','Scores and trackers',P('The scorecard and trackers are tools you fill out about yourself. They are not professional assessments or diagnoses.'))
tm+=sec('content','Ownership',P('Project Grit owns the Project Grit name, our content, and the app. You own what you post. By posting inside the community, you let us display it there.','Coaching with Travis or Branden is sold separately. It is not part of membership and has its own terms.'))
tm+=sec('liability','Limits of liability',P('We work hard to keep Project Grit running well, but the website, app, and community are provided "as is," without promises that they will always be available or error free.','To the fullest extent the law allows, Project Grit LLC and its owners are not responsible for indirect or consequential losses, and our total responsibility to you for any claim is limited to what you paid us in the 12 months before the claim.'))
tm+=sec('changes','Changes and Iowa law',P('We may update these terms. When we do, we\'ll post them here and email members before the changes take effect. These terms are governed by the laws of the State of Iowa.','Questions? Email '+MAIL+'.'))
tm+='</div></div></section>\n</main>'
page('terms.html','Terms of Service | Project Grit','Project Grit membership terms, including billing, automatic renewal, cancellation, and refunds.','',tm)

nf='''<main id="main">
<section class="page-head" style="border:0"><div class="wrap"><p class="eyebrow">404</p><h1>Wrong turn.</h1><p class="lede muted">That page isn't here. The standard still is.</p>
<div class="row" style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn-solid" href="index.html">Back home</a><a class="btn btn-ghost" href="index.html#waitlist">Get first access</a></div></div></section>
</main>'''
page('404.html','Not found | Project Grit','Page not found.','',nf)
print('ok')
