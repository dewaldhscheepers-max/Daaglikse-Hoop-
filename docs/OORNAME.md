# Taking over Daaglikse Hoop: handover for a new developer or AI

*(Oorname-dokument. Written in English so that any assistant can read it. The
app itself and the whole codebase are in Afrikaans, and must stay that way.)*

Read this file first, then `CLAUDE.md` in the repo root. `CLAUDE.md` is the
real knowledge base: around 3 000 lines of hard-won lessons, almost all of
them from bugs that already happened once. This file is the map. `CLAUDE.md`
is the territory.

---

## 1. What this is

**Daaglikse Hoop** ("Daily Hope") is an Afrikaans Christian app by Dewald
Scheepers. Every morning he records a voice message (a "nota"). The app plays
it, and around it sits a small ecosystem:

* **Luister**: today's voice message, older messages and series, and
  *Vandag se Tyd met God* (a 5-step daily ritual).
* **Bid Saam**: a prayer wall. **Dra Mekaar**: a peer-support wall with
  crisis screening.
* **E-boeke**: free e-books in exchange for an email address. There is also an
  English page at `/english`, a children's library, reading plans, and
  *Bybel in 365 dae*.
* **VOLG JESUS**: a 52-week discipleship programme, released one week at a
  time, with groups and a group chat.
* **Reels**: a vertical feed of TikTok clips from Afrikaans preachers.
* **Hoop Radio** (`/radio`): a shared radio stream with music, TikTok messages,
  prayers, and today's message three times a day.
* **Bybel**: the *Getroue Afrikaanse Bybel*. This is a licensed text with
  strict rules; see `docs/afrikaanse-bybel.md`.
* **Three games**: Vredepad, Bou die Ark and Vrugtefees.
* **Donations** through PayFast, a daily push notification at 06:30, and a
  weekly email newsletter.

**Audience:** mostly older Afrikaans-speaking South Africans on Android phones,
often not tech-savvy. Several thousand devices receive the morning
notification.

---

## 2. Accounts and access you need

Dewald must grant each of these. **Never ask him to paste a key, password or
token into a chat.** Keys belong in the services' own settings, such as Vercel
environment variables and GitHub Actions secrets.

| What | Where | Why |
|---|---|---|
| **GitHub repo** | `dewaldhscheepers-max/Daaglikse-Hoop-` (collaborator with write access) | All code. `main` deploys to production automatically. |
| **Vercel project** | Vercel dashboard (team member) | Hosting for www.dewaldscheepers.com, serverless functions in `api/`, crons, environment variables, deploy logs. |
| **Firebase / Google Cloud** | project id `daaglikse-hoop` | Firestore (all data), Storage (audio, PDFs, images), Auth (anonymous), Cloud Messaging (push). |
| **Google Play Console** | app `com.dewaldscheepers.daaglikshoop` | The live Android app (Capacitor). |
| **PayFast** | merchant account | Donations and subscriptions. The keys live ONLY in Vercel. |
| **Resend** | email service | Transactional email and the newsletter (`RESEND_API_KEY`). |
| **Domain DNS** | dewaldscheepers.com (registrar: ask Dewald) | Points to Vercel. The site runs on **www.** and the bare domain redirects there. |

### Environment variables on Vercel

This list gives names only. Never put a value in code or in chat.

```
FIREBASE_PROJECT_ID  FIREBASE_CLIENT_EMAIL  FIREBASE_PRIVATE_KEY   (service account)
SORG_ADMIN_GEHEIM    admin password (sent as x-sorg-geheim header, min 12 chars)
CRON_SECRET          Vercel cron auth; also derives the unsubscribe-link signing key
RESEND_API_KEY
PAYFAST_MERCHANT_ID  PAYFAST_MERCHANT_KEY  PAYFAST_PASSPHRASE
VAPID_PUBLIC_KEY     VAPID_PRIVATE_KEY     (web push for Firefox only)
SORG_SOUT  SORG_NAAM_KODE                 (Dra Mekaar hashing/naming)
ADMIN_SECRET  YOUVERSION_APP_KEY          (older; check before removing)
```

### GitHub Actions secrets

* `DH_KEYSTORE_BASE64` and `DH_GOOGLE_SERVICES_JSON` are used by
  `.github/workflows/android.yml`, which builds the Android app.
* `FIREBASE_SERVICE_ACCOUNT` is used by `deploy-firebase.yml`. That is a legacy
  job; see §8.

### The admin

The admin is inside the app itself (`Admin.jsx`). Dewald opens it and enters
the admin password, which is `SORG_ADMIN_GEHEIM`. Everything he uploads
himself goes through it: voice messages, wallpapers, e-books, radio files,
reels and VOLG JESUS media.

---

## 3. How to work on it

```
npm install
npm run dev        # Vite dev server
npm run build      # must be clean before any push
npm run preview
```

* **Stack:**
  * Vite 5, React 18 and Firebase JS SDK 10.
  * `vite-plugin-pwa` with a custom service worker (`src/sw.js`).
  * Capacitor 8 for Android.
  * Vercel serverless functions in `api/`: `*.js` files are CommonJS and
    `*.mjs` files are ESM and can import from `src/`.
* **Branching:** work on a feature branch, then push to `main` to deploy.
  Dewald's sessions have used:
  `git push -u origin <branch> && git push origin <branch>:main`.
* **Unit tests:** plain `node`, with no framework. There are around 130 files
  named `*.toets.mjs`, and the full list with counts is at the top of
  `CLAUDE.md`. Run the relevant ones before every push. Most logic is kept in
  **pure** modules under `src/data/` precisely so it can be tested this way.
* **Browser tests:** Playwright against Chromium, files named `kyk*.mjs`.
  ⚠️ **Most of these were written in a temporary session scratchpad and are
  NOT in the repo.** `CLAUDE.md` names them and describes what each one
  measured, so they can be rebuilt. Some helper configs also lived in
  `node_modules/.toets/`, which git ignores. Saving the important browser
  tests into the repo (for example under `toetse/blaaier/`) is a worthwhile
  first task.
* **Verify before pushing:** build, run the tests, and look at a real
  screenshot at phone width. Things that "should work" have been shipped
  broken here several times.
* **Commit messages, code, comments and variable names are in Afrikaans.**

---

## 4. Repo map

```
src/App.jsx             shell: routing, popups, install sheet, deep links (/hoop, /bid, /reels, /english, /radio…)
src/screens/            one file per screen (Luister, BidSaam, Sorg, Meer=e-books, Reels, HoopRadio, Admin, games…)
src/components/         shared pieces (DonationCard, FreeBookModal, PdfLeser, VolgJesus*, NoodDeel…)
src/data/               PURE logic + tests (*.toets.mjs); content for VOLG JESUS weeks (volgJesusWeek<N>.js)
src/sw.js               service worker. NEVER cache audio or PDFs (see CLAUDE.md). Bump SPOEL when caching changes.
api/                    Vercel functions; _*.js are shared helpers (_geheim.js = the only secret comparison)
firestore.rules         security rules (may be edited; deploying them is a separate manual step)
public/                 static files, go.html (install router), gab/ (Bible text), beelde/ (images)
android/, capacitor.config.json, android-web/   the Play Store app
docs/                   deep dives: android-app, afrikaanse-bybel, volg-jesus-groepe, pastorale-sorg, vrugtefees
skrifte/                one-off build scripts (GAB Bible, 365-day plan)
vercel.json             crons (06:30 notification, 09:00 email queue), function timeouts, headers
```

`netlify.toml`, `wrangler.toml`, `functions/` and `google-apps-script/` are old
leftovers. Production is **Vercel**.

---

## 5. Rules that must not be broken

Each of these comes from a real incident, and `CLAUDE.md` explains the history.

1. **Do not touch the live Firebase data without asking Dewald first.** This
   means no reads and no writes. Editing `firestore.rules` is allowed;
   publishing them is his decision.
2. **No secrets in code.** Everything in `src/` ships to the public. The admin
   PIN has leaked five times in the past, and the PayFast passphrase once.
3. **Do not touch Luister.jsx's navigation, or Vredepad.** Do not reset any
   game's data.
4. **Android "coloured stripes" rules**, which apply app-wide:
   * no `transform` or `opacity` on `:active`;
   * no `backdrop-filter` and no `filter: blur` over video;
   * full-screen images use a CSS `background-image` on an opaque container,
     never a large `<img>`;
   * use `100svh`, not `dvh`;
   * the rules for canvas elements are in `CLAUDE.md`.
5. **Never cache audio or PDFs in the service worker** (`magKas()` in
   `src/data/kasBesluit.js`). Doing so silently broke the player for days.
6. **The voice-message player must never lie.** Handle `error`, stalls and
   early `ended`. Read the player section of `CLAUDE.md` before touching it.
7. **Firestore `getDocs` and `addDoc` need timeouts**, and the app must never
   accept a response smaller than what it already has.
8. **Bible text (GAB) is used unchanged, with its attribution, and nothing
   commercial appears on the same screen.** Any Bible verse in content must be
   checked by Dewald.
9. **Never ask for money on a day someone typed a prayer request.**
10. **The floating BYBEL button sits over the bottom-right corner of every
    screen.** Anything placed bottom-right must be measured with
    `elementFromPoint`, not assumed to be reachable.

---

## 6. Working with Dewald

* He writes in **Afrikaans**, sometimes in English, and often from his phone
  with screenshots. Reply in the language he used, in short, plain words. He
  is not a programmer, so tell him what changed for his users, not which
  function changed.
* He sends content, especially VOLG JESUS weeks, as long Afrikaans text.
  **Use his exact words.** He has said "MOENIE ENIGE WOORDE VERANDER NIE"
  ("do not change any words"). Where his quote of a Bible verse differs from
  the GAB, he has chosen to keep his own wording. Point out the difference;
  don't silently "fix" it.
* He asks for things to work "100%" and "geen foute nie" (no mistakes). Take
  that literally: test the edge cases, look at screenshots, and say plainly
  what could NOT be tested from here, such as real phones, real SMS, Samsung
  push and the inside of TikTok's player.
* He pushes back quickly and is usually right about what users experience.
  When he says something looks wrong on his phone, believe the screenshot.
* Before writing a new VOLG JESUS week, **check whether that week already
  exists** (`git log -- src/data/volgJesusWeek<N>.js`). Week 8 was once
  overwritten by accident.

---

## 7. Common tasks

* **Add a VOLG JESUS week:** five places must change together. See "Om 'n WEEK
  by te voeg" in `CLAUDE.md`:
  * `volgJesusWeek<N>.js` and its test;
  * the register `volgJesusDae.js`;
  * `volgJesusWeke.js`;
  * the previous week's `WEEK<N-1>_VOLGENDE` bridge;
  * the "next week doesn't exist yet" tests in the previous two weeks and in
    `vjChatOnderwerp`;
  * also add the verses to `volgJesus.toets.mjs`.

  Dewald then uploads the wallpapers and the voice message in the admin,
  checks the five controls, and presses **Publiseer**.
* **Remove a dead reel:** he copies the clip's Share link, pastes it into
  Admin → Reels → "Kyk of 'n clip in is — of haal hom uit", and confirms. No
  code change is needed.
* **A one-day emergency popup** (for example, when WhatsApp is down): add the
  date to `NOOD_DAE` in `src/data/noodDeel.js`, and empty the list again
  afterwards.
* **Radio, e-books, notes and wallpapers:** these are all uploaded by Dewald in
  the admin. Code changes are only needed for new behaviour.

---

## 8. Open items and loose ends (as of 17 December 2026)

* VOLG JESUS **Weeks 17 and 18**: the content is in the code. Dewald still has
  to upload the wallpapers (and the voice message if there is one) and
  publish.
* Hoop Radio: the weekly, weekend and monthly **prayer audio** still has to be
  uploaded by Dewald. The **"NUUT · PROEFLOPIE"** (new, trial run) label stays
  until he says the radio is finished.
* `firestore.rules`: the `magChat()` rule has not been published yet. Until it
  is, someone removed from a group chat can still read the chat through the
  SDK.
* There is no way to send a **newsletter to the English list** (`emailListEn`)
  yet.
* **`.github/workflows/deploy-firebase.yml`** is an old GitHub Actions cron
  (04:00 UTC) that sends a push notification from `devotionals/<date>`. The
  real notification is the Vercel cron at 04:30 UTC, protected by a
  once-per-day lock (`api/_dagslot.js`). This old job does not use that lock.
  It only skips because `devotionals/<date>` probably doesn't exist. Ask
  Dewald, then disable or delete it.
* Not testable in a container, so test on real phones: Samsung Internet push,
  the SMS app opening, TikTok's player internals, and the screen-off audio in
  the Android app.
* The browser tests are not saved in the repo (see §3).

---

## 9. First-day checklist for whoever takes over

1. Get access to GitHub, Vercel, Firebase and Play Console (§2). Confirm the
   env vars exist on Vercel; don't read the values.
2. Clone, run `npm install` and `npm run build`, and run a handful of
   `*.toets.mjs` files. All must be green.
3. Read `CLAUDE.md` fully, then `docs/android-app.md` and
   `docs/afrikaanse-bybel.md`.
4. Open the live site on a phone-sized viewport and walk through Luister,
   Tyd met God, Bid Saam, E-boeke, Reels and Radio.
5. Ask Dewald what is next. Don't start "improving" working screens. Several
   past regressions came from exactly that.
