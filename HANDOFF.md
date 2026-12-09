# Project Grit public website: overnight handoff (Dec 9, 2026)

Prepared by Claude for Travis and Branden, and for independent review.

## Top 3 improvements for visitors

1. **The signup forms now work on the published site. Production is broken today.** Netlify removes `data-netlify` from forms when it publishes. The site's script looked for forms by that attribute, so on projgrit.netlify.app it never attaches. Visitors get no inline errors and no double-tap guard, and they land on Netlify's generic "Thank you!" page. Fixed by finding forms through their hidden `form-name` field. Separately, Netlify's HTML rewrite cuts form messages at straight apostrophes ("You're on the list" was served as "You\"). Messages now use the typographic apostrophe. Both bugs were found by deploying to a real preview site and submitting.
2. **One honest Founding 100 story** (in v7, carried forward). The hardcoded "100 of 100 open" is gone, and "Hold your spot" no longer implies a reservation. It now reads "Get first access" / "Join the waitlist". The rule is stated the same way everywhere: the waitlist is free and not a purchase, it hears first, and the founding rate goes to the first 100 men who join when checkout opens on January 1, 2027.
3. **Events and the scorecard answer the visitor's real questions.** Events now says who's welcome (any man, no membership needed), the cost (free), what's still to be announced (time and place), and has a link to the details sign-up. The scorecard intro no longer says every question covers 7 days (Finances asks about 30). It says the example answers are pre-filled, announces one final score to screen readers instead of every count-up number, and names every pillar when two tie for weakest.

## Source, revision, preview

- **Deployed source.** The live site is NOT the Next.js draft on `main` in dbtlabs25-hash/project-grit-website. It is a static site that Claude built and deployed by Netlify Drop (manual zip upload). The v6 zip deployed Dec 8 at about 10:59 AM CT is the baseline. Its content was verified against the live homepage text ("Hold my Founding 100 spot", "of 100 open") and the live Netlify form names (waitlist, events).
- **Review set.** Local git repo, 4 commits: `f83bc76` baseline (v6 exactly as deployed) → `321b503` v7 (Dec 8 audit, approved, never deployed) → `d22e451` night fixes → `7258abd` deploy-only form fixes. **Tested commit: `7258abd`.** Patch files 0001 to 0003 apply on top of the baseline.
- **Why no PR.** Claude can read dbtlabs25-hash/project-grit-website but pushes are refused: the Claude GitHub App has no write access for this org. To get a real PR, install the app (github.com/apps/claude) or push the patches yourself.
- **Preview.** https://projgrit-preview.netlify.app, a separate Netlify project with its own form inbox, `X-Robots-Tag: noindex`, and `Disallow: /`. Production is unchanged.

## Journeys

| Journey | Result | Evidence |
|---|---|---|
| A. Events link, wants meetup details | Passed | Rendered-browser test on the preview: the page states who, cost, TBA time and place, and the "Get the time and place" link scrolls to the form. The events submission arrived in the preview Netlify inbox (provider-confirmed). |
| B. Scorecard, compare plans, join waitlist | Passed | Clicking the Annual price row set plan=annual, submitted, and Netlify recorded `plan: annual, meetup_updates: yes`. Monthly (checkbox off) recorded `meetup_updates: ""`. Undecided recorded `plan: undecided` (provider-confirmed). Scorecard regression: default 43/75 shows 57, and Body 3 to 7 shows 68 (rendered-browser test). |
| C. FAQ and founding terms, back to signup on a phone | Passed | The FAQ "Can I cancel?" links to terms.html#billing, and the waitlist copy, FAQ and Terms agree that the waitlist is not a purchase. Rendered at 390px; the links resolve (automated link and anchor test). |
| Invalid email / missing fields | Passed | Preview: four inline errors, focus moves to the first bad field, no request sent. |
| Double tap | Passed | Two clicks in the same instant send one request (local test). Preview: one record per test. |
| Interrupted request / retry | Passed (local) | A failed POST shows "That did not go through...", keeps the typed values, and re-enables the button. Not reproduced against Netlify. |
| Physical device | Unverified | No physical-phone test. Phone sizes were emulated in Chromium. |

## Tests run (latest, commit 7258abd)

- **Page QA** (rendered, Chromium, local server): 8 pages × 6 widths (375, 390, 430, 768, 1024, 1440). No console errors, no horizontal scroll, one h1 per page, every input labeled, no raw placeholders, tap targets 40px or larger. ALL CLEAN.
- **Interaction tests:** 53/53 pass. Covers links and anchors, the mobile menu (focus trap, Escape), scorecard math and the reviewer cases, ties, screen-reader announcement, the spam field hidden from assistive technology, the checkbox defaulting off, launch day 1 minute before, 1 second after and a week after midnight Jan 1 Chicago (the post-launch label reads "Launch / January 1, 2027" and claims nothing), Events content, Founders order, forms wired after Netlify strips attributes, and no straight apostrophes in form messages.
- **axe-core** (WCAG 2.1 AA): 8 pages at 390 and 1440. No violations.
- **Slow phone** (150ms latency, 1.6 Mbps, 4x CPU, 390px, emulated): LCP 1.1 to 1.5 s, CLS 0.000 home / 0.018 events / 0.000 FAQ, about 240 KB home.
- **Provider-confirmed:** 3 waitlist and 2 events submissions in the preview Netlify inbox. Production inboxes show 0 submissions. All preview test records use @example.com.

## Promises on the site, and what supports them

| Promise | Where | Support |
|---|---|---|
| $9.99/mo, $69.99/yr, $49.89 saved | Home, Terms | Founder policy (confirmed) |
| Founding rate for the first 100 who join; lost if the membership lapses | Home, FAQ, Terms | Founder policy (Travis's terms prompt, Dec 7) |
| Waitlist is free, not a purchase, nothing charged | Home, FAQ, Terms, confirmation | Verified technically: the forms only post to Netlify Forms, and no payment code exists |
| Cancel from the account page | Terms, FAQ | **Not built.** Needs the Stripe Customer Portal in the member app |
| 7-day annual renewal reminder | Terms | **Not built.** A Stripe setting to turn on at setup |
| 14-day refund on the first annual charge | Terms | Founder policy (Travis's prompt). Needs attorney review |
| No cookies, analytics, or third-party requests | Privacy | Verified in code and in rendered network requests (fonts are self-hosted) |
| Sample scorecard is never saved or sent | Home, Privacy | Verified in code: no storage and no network calls from the scorecard |
| Nobody at Project Grit browses member data | Privacy | **Unverified.** The app has row security, but database admins can technically read data |
| Iowa LLC; governed by Iowa law | Terms | Bank application records: PROJECT GRIT LLC, Iowa, registered 11/9/2026. The certificate itself is not on file |
| Privacy Policy "effective January 1, 2027" | Privacy | **Gap:** the site collects emails today. Needs an owner or attorney decision on the effective date |
| Onboarding call, welcome patch, Facebook group | Home, FAQ | Founder decisions (Dec 7). Fulfillment steps aren't written anywhere yet |
| Quarterly speakers and service projects | Home, Events | Now stated as "planned, dates to come" |

## Decisions for Travis and Branden

1. **Quad Cities on Events.** Tonight's brief asks to say "Quad Cities area." On Dec 8 Travis chose "keep it out, go national," including on the meetup location. The site still says "Location to be announced." Say the word and it changes.
2. **"Any man" vs "everyone."** The brief suggests "free and open to everyone." The project's own rule is "free and open to any man." I kept "any man," stated more clearly: "You don't need a membership."
3. **Founders' last names.** The brief names Travis Leedom and Branden Bowden. The site uses first names only because of Travis's standing rule against sharing personal information. Confirm before last names go up.
4. **Founders' story.** One question for the founders: in a few sentences each, why did you start Project Grit?
5. **Privacy effective date** (see above) and attorney review of the Terms.
6. **Unbuilt app features** the site sells as included: the custom tracker, and three of the five assessments (as of the Oct 16 build log).
7. **Canonical domain.** Every page tells search engines its home is projgrit.com, but projgrit.com doesn't point to Netlify yet. Connect the domain, or point canonical at the netlify.app address until it's connected.
8. **Signup notifications.** Netlify can email team@projgrit.com on each submission. That's a settings change, so it waits for a yes.

## Next highest-impact item

Deploy commit `7258abd` to production, so the forms stop dumping visitors on Netlify's generic page. Then connect projgrit.com.
