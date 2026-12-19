askconductor.ai: one page, deployed from `main` to Cloudflare (`wrangler.jsonc`). Files listed
in `.assetsignore` (`tools/`) aren't deployed.

Only `main` deploys the site. Until 2026-11-13 "Builds for non-production branches" was on with
`npx wrangler deploy` as the version command, so every pushed branch went live. Since the Git link
moved to `askconductor/conductor-website` (2026-12-18), Cloudflare's newer settings have no version
command: branch builds go to separate Worker preview addresses, never the live site. Preview on the
local stack (below), not a pushed branch. The repo moved from `geoffreykim566` to the `askconductor`
org on 2026-12-18; the Cloudflare GitHub app is installed on the org for this repo only.

## Previewing locally

Don't open the HTML files directly (`file://`). Chrome renders the page but macOS blocks it
from loading sibling files like the videos in `media/`.

Serve the folder instead:

```
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://127.0.0.1:8765/ (or `/privacy.html`, `/download.html`; the download page starts
the DMG download on arrival; `/privacy-request.html` and `/privacy-request.html?t=x` for the two states of the
privacy request page, which posts to the server on `127.0.0.1:8000`; add `&port=8001` (or `?port=8001`) to use a second stack, on the landing page too).

The landing page is `index.html`: one Logic window pinned to the screen. A scroll grows it and
blurs it, Conductor's panel comes out of the corner, and four stops step through (Learn as you
create, Your session your call, Set it up once, Conductor does the rest), by scroll, the dots, the
arrow keys or a sideways swipe. Each stop's pills pick a demo and the demos loop:
- **Learn as you create:** Visual pointers (a guided Compressor run, Explain on) and Term definitions.
- **Your session, your call:** Run and Revert (plug-in edits, a ⌘D copy, an edit on the copy) and
  Keybind change detection (the key-commands ask, Yes, the read, the card pressing the user's key).
- **Set it up once (skills):** Startup skill (Logic fades out and back in as a project opens, then the
  app's /startup offer and its card run: Channel EQ low cut and mid cut, DeEsser 2, two ⌘D copies,
  buffer 256; Sol's real card lines from the capture) and Save and rerun (`/save vocals` on that card, the app's "Saved /vocals:" reply, then
  `/vocals` runs the same card). Wording is the app's (client `ui/chat_commands.py`); a typed command
  is purple, like the app's input. The steps are the user's real /startup (client `dev/scenes/site-skills.toml`).
- **Conductor does the rest:** example requests (Supermassive, Mastering Assistant, Stem Splitter,
  buffer size).
Signup forms in the top bar and the closing section (Download or waitlist, by the cap).

## Media

All captures are single Logic windows from live runs on Logic Pro 13, taken with the client's
`./dev.sh capture <scene>` (client `dev/README.md` "Capturing demos"; scenes `dev/scenes/site-*.toml`).
Scene coordinates in the page are Logic's main window's own 1920×960 pixels, so a replacement
capture must keep that size or the windows land in the wrong place.
- `scene/logic-clean` (11-09): the main window behind every stop. `scene/eq-*`, `scene/compressor`:
  V15 layers the page still carries but no demo shows.
- `s1/` (`site-stop1`, 11-15): the guided Compressor run. `main`, `frame-search`, `frame-pick` are
  whole main-window frames (the slot menu drawn in) for the close-up; `compressor` the result.
- `s2/` (`site-stop2`, 11-15): Run and Revert's windows as they ended, plus `eq-before` and
  `comp-before` (the Compressor at defaults, from `site-stop1`) for the change landing.
- `s3/` (`site-buffer`, 11-14/15): Settings > Audio at 256, with the dropdown open, and at 128.
- `sk/` (`site-skills`, 12-14): /startup's Channel EQ at defaults, after the 150 Hz low cut, and with the 400 Hz cut.
  The skills stop reuses `s2/de` and the `s3/` Settings shots (the capture's own Settings shot shows the user's devices).
- `s3x/` (`site-verb`, `site-master`, `site-stems`, 11-15): each example's window before and after.

`tools/encode-video.sh` is still there for clips (AV1 `.webm`, H.264 `.mp4`, `.webp` poster,
1600 wide); the page has none today.

## Quirks & why

- **The Conductor panel is HTML, not a screenshot**, rebuilt from the app's theme tokens, so it
  stays sharp at any zoom. Replies and cards are the app's real text from the captures, trimmed
  to the app's own sentences (user call). Glossary underlines match `seed/glossary.json`.
- **Demos happen in windows, not on the blurred Logic behind them** (user call 11-15): a window
  opens, then its change lands with its pill. Windows stack down-right as Logic opens them. Explain
  pointers sit on a 1.6× close-up of the strip between the bubble and the panel. Timings are faster
  than the real runs (pointers ~5 s vs 11 s, Run and Revert ~7 s vs 16 s, its Revert 3 s vs ~20 s).
- **The capture's menu and sheet shots hold the whole main window**, not the menu's bounds (a
  capture-tool bug): the page uses them as full frames (the close-up) or crops them (Stem Splitter).
- **Mouse and trackpad page one stop per gesture** (JS); touch uses CSS scroll snap. Momentum
  after a swipe is ignored until the movement rises again or changes direction.
- **On touch screens Logic's grow (main view → first slide) is a timed transition** (0.7 s, starts as
  the scroll heads down, reverses as it heads up), not tied to the finger like on desktop. iOS Safari
  scrolls on its own thread, so a transform set from JS on each scroll frame lands late and stutters;
  A/B on an iPhone (11-18) showed every other change (no blur, no shadows, no panel, a bare picture,
  even no grow at all) still lagged. Snap already lands a touch scroll on a stop, so little is lost.
- **Reduced motion** turns off transitions and the loops' delays.
- **One look toggle** in the top bar, dark (B) by default since V15; `?v=a` opens light, the pick
  is kept per browser in local storage (`scene-look-dark`).
- **`privacy.html`, `terms.html` and `download.html` copy the landing page's look:** its colour
  tokens (both looks), font, top-bar wordmark, look toggle, and footer. They default to dark and
  share the landing page's storage key (`scene-look-dark`) and `?v=a`; the look is set in `<head>`
  so a light pick doesn't flash dark. A change to the landing page's tokens or footer means updating both pages.
- **Every footer carries Apple's trademark credit** ("Logic Pro is a trademark of Apple Inc., registered
  in the U.S. and other countries and regions."), as Apple's third-party guidelines ask, next to
  "Not affiliated with Apple". Keep it on any new page that names Logic Pro.
- **The landing page's forms sign up, then download while the cap has room** (user call 12-14).
  On load it asks the server's `GET /v3/waitlist/open`; when `{"open": true}`, both buttons say
  Download and a successful signup goes on to `/download` (the server approves a signup at once
  under the cap, so the app takes that email). When full, unreachable or slow, the forms stay the
  waitlist ("You're on the list"). The page never links to the download without a signup, so the
  source and the funnel stay as they were. Both forms post to the server's `/v3/waitlist`
  (`api.askconductor.ai`, or `127.0.0.1:8000` when the page is served locally; `?port=8001` for a
  second stack). The server answers the same for a new or repeat email, so the page never shows
  who's on the list. A hidden `company` field is a honeypot. `source` is the URL's `utm_source`,
  else the referrer's host: link socials as `?utm_source=instagram` etc.
- **The visit beacon waits for a look** (~2 s visible, or a scroll, tap or key), so link-preview
  fetchers and tabs opened in the background and never viewed aren't counted. It sends
  `text/plain` so the cross-origin POST needs no CORS preflight. The visitor id is in local
  storage (one per browser, so "unique" is an upper bound); the visit id is per tab and renews
  after 30 minutes idle. Bots are dropped on the server, by user agent and `navigator.webdriver`.
- **`_redirects` works on Workers static assets** (checked with `wrangler dev` 11-06: `/ig` → 302,
  the file itself isn't served).
- **`download.html` is the only download link.** It's served at `/download`, linked from the
  invite email and from a landing page signup while the cap has room, and marked noindex. A shared link gets nobody in: the app asks for an
  approved email. Its `Beta vX.Y.Z` and DMG href are what the `release-client` skill's sed changes.
  The client's update popup opens it too (`DOWNLOAD_URL`).

## Visit counting

`visit.js` (loaded by every page) posts one beacon per page view to the server's `/v3/visit`,
which feeds the admin Website tab (`server/app/api/README.md`, Funnel). No cookies, no third party.

- **Site events** (`window.conductorEvent(kind, detail)` in `visit.js`, POST `/v3/site_event`,
  same ids and `text/plain`, `?notrack` sends nothing): `download_click` (`download.html`,
  detail `auto` after 800 ms or `click`), `signup_submit` / `signup_error` (the two waitlist
  forms; detail is the form id, or the HTTP status / `network`; never the email), `demo_play`
  (pill clicks only, detail `<stop>-<pill>`; stop 3 is skills since v053, so `3-*` before it meant "does the rest"), `js_error` (detail `file:line`, no message, 3 per page
  view; errors thrown before `visit.js` loads aren't seen), `scroll_depth` (landing page, 25/50/75/100
  once each). Pages call it as `window.conductorEvent?.(...)`.
- **No third-party analytics on the website, no PostHog** (user call 2026-11-18): only our own
  beacon. The app's PostHog reports are a separate thing and are disclosed on the privacy page.

- **Short links:** `/ig` `/tt` `/yt` `/x` `/th` `/fb` `/rd` `/dc` redirect to `/?utm_source=<tag>`
  (`_redirects`, 302). Put these in bios and posts: the tag is the only source that survives
  in-app browsers. A new platform is a line here plus its tag in `server/app/core/channel.py`.
- **Our own visits:** open `askconductor.ai/?notrack` once in each browser you use; `?track` undoes it.
- **The visitor id renews after 13 months** (`conductor_vid_at`; an id from before this gets its
  date on its next visit). EU rules want consent for anything stored on a visitor's device; the
  user call (2026-11-13) was to keep the id, disclose it with the `?notrack` opt-out and cap
  its life at 13 months (CNIL's audience-measurement exemption works this way) rather than add a
  consent banner. Removing it would cost the admin's unique and new visitors and first-visit channel.

## Privacy page

The "The waitlist" section covers the signup email (kept with the Mac's record since server
migration 018, Resend sends the invite). Keep it in step with the server's waitlist (`server/app/api/README.md`).


`privacy.html` is served at `/privacy` (Cloudflare drops the `.html`). The client's setup
disclaimer and About Conductor link to it (`config.PRIVACY_URL` in the client). Keep it in step with
the disclaimer and with what the app and server actually collect: a change to either side
means updating both, and if it changes what users agree to, bumping the client's
`DISCLAIMER_VERSION`. It names OpenAI, which keeps API data up to 30 days for abuse checks (longer
if the law requires) and sends web research queries to its search services; the disclaimer only says
"our server" (user call 2026-10-27). The "never stored" lines say "on our server" because OpenAI
holds what it receives for that window (user call 2026-11-13). "This website" describes the visit
beacon and the site events: keep it in step with `visit.js` and the server's `visits` and site-event
tables. It also covers the app's PostHog usage and error reports (what they hold, no in-app off
switch: opt-out and deletion go through `/privacy-request`, US, IPs discarded, 12 months, deleted
with the account) and the server's own copy of its usage records and error reports sent to PostHog
(never message text; the list there says "such as" because the server's events grow, server
`app/core/README.md`, Telemetry): keep it in step with the client's and server's analytics. Deleting
on `/privacy-request` is immediate on our server, an emailed request takes up to 30 days, and
PostHog removes events in weekly batches with about two more weeks of backups (its data-deletion
docs, read 2026-11-24), so the page says up to a month for those. The footer on every page
links Privacy and
hello@askconductor.ai (an iCloud+ custom-domain address).

## Privacy request page

`privacy-request.html` (served at `/privacy-request`; linked from `privacy.html`, the confirm email
and the client) is how a beta user opts out of usage and error reports or deletes their data, since
the reports are part of the beta and the app has no off switch (user call 2026-11-18). Noindex,
no-referrer, no cookies; it still loads `visit.js` like every page (the beacon sends the path, never
the query, so the token isn't recorded).
- **No `?t=`:** an email field and two buttons (`opt_out`, `delete`) post JSON to the server's
  `/v3/privacy-request`. The page says the same thing whether or not the email is known (the server
  answers 202 for any well-formed request); the buttons stay disabled after success so a second click
  doesn't send a second email. 429 and network errors show plain messages.
- **With `?t=<token>`:** one Confirm button posts `{t}` to `/v3/privacy-request/confirm`. It never
  submits on load, so an email link scanner can't confirm for the user. 400 `invalid_or_expired`
  shows "This link is invalid or has expired" with a link back to `/privacy-request`.
- The email and the token go only to our API (same base URL and local override as `visit.js` and
  the waitlist form). The page's fallback line names version 0.5.0 as the first with the email
  on file; keep it and `privacy.html` in step if that changes.

## Beta terms

`terms.html` (served at `/terms`, linked in every footer) holds the seven beta lines the client's setup
screen links (`config.TERMS_URL`): as is, keep backups, auto-run is at your own risk, no liability to
the extent the law allows, use only for your own work in Logic and lawfully, we can limit or end
access, and the app updates itself. The seventh went in with 0.5.1's auto-update (legal pass
2026-11-24): a downloaded update installs at quit even after "Later", no US rule asks for a notice,
and the EU's digital content rules (2019/770 Art. 8) ask that users are told about updates; it rides
on consent v4, which hadn't shipped. The last two went in now because OpenAI's services agreement (3.3, 8.1) makes us responsible
for what users do and requires that we can cut a user off, so they don't wait for the full terms of
service (user call 2026-11-13). Consent stays v3, because v3 has not shipped. The terms go on their
own page, not in the popup (shorter) and not in the privacy policy (a notice, not an agreement,
so its terms may not bind).
The popup's "By clicking Continue, you agree to the Beta terms and Privacy policy", right above the
button, is the agreement; naming the button follows the 2025 sign-in-wrap rulings. Written flat, like
other beta terms: no reassurance, since a promise about safety would undercut the disclaimer. The
full terms of service (usage rules, a lawyer's wording) waits for the public launch (`legal-log.md`).
A change to these terms bumps the client's `DISCLAIMER_VERSION`.

The terms and the privacy page say 18 or older, not "under 13", because OpenAI's services
agreement (3.3(c)) bars minors without a parent's consent. There is no age gate in the app; the
click-through agreement carries it (user call 2026-11-13).

**EU and UK (user call 2026-11-13):** EU and UK people may join the beta, so the page carries
GDPR Art. 13's items: who's responsible (Ask Conductor Inc.,
since 2026-12-18), the legal basis for each use, the US transfer under each provider's standard
contractual clauses, the full rights list with a one-month answer, the right to complain, and
deletions reaching backups and logs within ~3 months (Railway keeps logs up to 90 days and
they hold replies and queries; user call 2026-11-14). The EU and UK representatives (Art. 27) are
deferred, a known gap (`legal-log.md`). None of this changes what users agree to, so no
`DISCLAIMER_VERSION` bump.
- **The top-left is the logo's lines plus the name** (user calls 12-14): an inline SVG in `currentColor`,
  so it flips with light and dark, 32 px on the landing page and 30 on the others, with "Conductor"
  beside it. The mark alone, sized to the buttons, read as a stray button; the purple square too
  heavy. It links home on every page. Source: client `bundle/icon/logo.svg`.
- **The tab icon** (`favicon.svg`, `favicon.ico` 16/32/48, `apple-touch-icon.png` 180) is the app's logo, purple
  with white lines, linked in every page's `<head>`. Its lines are 16 (in the logo's 220 units, the file says 6)
  like the client's small icon sizes (`make_icon.py`), since thinner ones vanish at 16 px; the 48 and the
  180 use 10. The touch icon is a full square because iOS rounds it. Rendered with the client's venv (Qt + Pillow).
- **The link preview picture** (`og-image.png`, 1200×1200, `og:image` on the landing page) is the same icon as a
  full square (user call 12-19), so the Twitter card is `summary` (square), not `summary_large_image`, which would crop it.
