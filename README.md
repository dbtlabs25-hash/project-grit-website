# Project Grit public website (deployed source)

This is the source of what runs at https://projgrit.com. Production is the Netlify project **projgrit** (custom domain projgrit.com). Review copies go to the Netlify project **projgrit-preview** (https://projgrit-preview.netlify.app), which is marked noindex and has no form notifications.

It is NOT the Next.js draft on `main` in dbtlabs25-hash/project-grit-website. That draft (Oct 1, 2026) was never deployed to projgrit.com. Leave `main` alone; the live site lives on the branches below.

## How this source becomes the live site
- There is no build step. `site/` is the deployable folder, exactly as served.
- `site/netlify.toml` sets `publish = "."` plus security headers.
- Deploys are manual Netlify Drop uploads: zip the contents of `site/` (not the folder itself) and drop it on the project's Deploys page.
- Netlify Forms handles the `waitlist` and `events` forms. On upload Netlify rewrites the `<form>` tags (removes `data-netlify`/`netlify-honeypot`, adds hidden `form-name` inputs), so the served HTML differs from `site/*.html` only in those tags. Text and every asset are byte-identical.
- Waitlist welcome emails: after a waitlist signup saves, `site.js` calls https://app.projgrit.com/api/waitlist. It only does this on projgrit.com, so previews and local copies never send email.
- Preview zip: same files, plus `X-Robots-Tag = "noindex, nofollow"` in netlify.toml and a disallow-all robots.txt.

## Branches
- `live-snapshot-2026-12-13`: exactly what projgrit.com served on Dec 13, 2026 (commit 3161582). Backup.
- `review/audit-fixes-2026-12-13`: audit corrections for review. Not on production until approved.

## Files
- `site/` the deployable files (HTML, CSS, JS, self-hosted fonts, images). This is the source of truth; edit these directly.
- `src/build.py` and `src/home.html` are OUT OF DATE (last in sync at commit b738e22). Later changes were made in `site/` directly. Do not run build.py; it would overwrite current pages with older copy.
- `tests/` Playwright checks: `qa.js` (8 pages x 6 widths), `func.js` (interactions), `axe.js` (accessibility), `perf.js` (slow-phone LCP/CLS). Serve `site/` on localhost:8765 first.
