# PROJECT HELA — projecthela.com

Static site for HELA. Apple × Vercel aesthetic, HUD-derived design language, zero backend.

## Files

- `index.html` — home: interactive Stark Globe hero, live stats strip, features, recent feed, waitlist
- `feed.html` — full build feed (changelog)
- `story.html` — the MK.I → now story
- `videos.html` — channel embed + social links
- `signin.html` — private-access page (architect button + MK.XX customer teaser)
- `styles.css`, `globe.js`, `site.js` — shared assets
- `site-data.json` — **the live data file.** Stats + feed entries. This is the only file that changes day-to-day, and Claude Code updates it automatically (see below).

## Deploy (one-time, ~20 minutes)

1. **New GitHub repo** (e.g. `hunterrbrandt/projecthela-site`, can be public — contains zero secrets). Push these files to it.
2. **Cloudflare Pages** (free): dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git → pick the repo. Framework preset: **None**. Build command: empty. Output directory: `/`. Deploy.
3. **Domain:** In the Pages project → Custom domains → add `projecthela.com`. Cloudflare will tell you what DNS records to set.
4. **Namecheap:** easiest path is moving DNS to Cloudflare — add the site in Cloudflare (free plan), Cloudflare shows two nameservers, paste those into Namecheap → Domain → Nameservers → Custom DNS. Everything after that is managed in Cloudflare. (Alternative: keep Namecheap DNS and add the CNAME Cloudflare Pages asks for.)
5. **Waitlist:** create a free form at formspree.io, copy your form ID, and replace `YOUR_FORM_ID` in `index.html`. Submissions arrive in your email.

After this, every `git push` to the repo redeploys the site automatically in ~30 seconds.

## The auto-update loop (Claude Code integration)

The site updates itself because `site-data.json` gets regenerated and pushed by the Mac Mini. Claude Code sets this up once:

- A `publish_site.py` script on the Mini reads HELA's runtime (uptime, memory count from the memory files' item counts — counts only, never contents; current state; today's API spend) and the latest STATE.md "shipped" entries rewritten as public-safe feed items.
- **Hard rules for the script:** never read or copy `.env`; never include memory *contents*, names, or file paths — numbers and public-safe prose only; feed entries come from a `feed_drafts` section reviewed by Hunter or generated from STATE.md with a "no code, no internals, no personal details" instruction.
- The script writes `site-data.json` into a local clone of the site repo, commits, and pushes — piggybacking on the same pattern as the existing 3:30am backup job (separate repo, separate LaunchAgent, e.g. 3:45am).

Cloudflare Pages sees the push and redeploys. Result: the public site's stats and build feed update nightly with zero manual steps.

## Security posture

- Public repo + public site contain **no secrets, no memory contents, no internal endpoints**. The only "live" data is four sanitized numbers and hand-approved feed prose.
- The HUD is never proxied or exposed. `signin.html` links to the Tailscale address, which resolves only for devices on the tailnet — for everyone else the button simply doesn't connect. Customer login is a waitlist teaser until MK.XX builds real multi-tenancy.
- The nightly publisher must stay a **push** (Mini → GitHub). Never give the website or any webhook a path *into* the Mini.
