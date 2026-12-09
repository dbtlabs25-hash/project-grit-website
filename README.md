# Project Grit public website (deployed source)

This is the source of what runs at projgrit.netlify.app. It is a static site, deployed by Netlify Drop (manual upload of the `site/` folder as a zip). It is NOT the Next.js draft on `main` in dbtlabs25-hash/project-grit-website.

- `site/` the deployable files (HTML, CSS, JS, self-hosted fonts, images). Upload this folder.
- `src/home.html` homepage body. `src/build.py` wraps every page in the shared header and footer and writes `site/*.html`. Run `python3 src/build.py` after editing (paths inside point at the build machine; adjust the two paths at the top).
- `tests/` Playwright checks: `qa.js` (8 pages x 6 widths), `func.js` (interactions), `axe.js` (accessibility), `perf.js` (slow-phone LCP/CLS). Serve `site/` on localhost:8765 first.
