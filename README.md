# Abijith G — Portfolio

Football/eFootball-themed single-page portfolio. Dark navy, acid-lime accent,
condensed display type, and a Rive character who follows your cursor across the
page.

Built from the design handoff in `../Design Hand off/` as a proper application:
one stack, typed content, components, and a build step.

## Stack

| Layer      | Choice                        | Why                                                    |
| ---------- | ----------------------------- | ------------------------------------------------------ |
| Build      | **Vite 5**                    | Fast dev server, static output, zero-config deploys     |
| UI         | **React 18 + TypeScript**     | Typed content model; the strict, boring, stable pair    |
| Styling    | **CSS Modules + CSS tokens**  | Scoped styles, no runtime cost, no framework to upgrade |
| Animation  | **Rive**, **three.js**, **Lenis** | Same three the design depends on, as npm deps       |
| Fonts      | **Self-hosted** (@fontsource) | No CDN dependency; latin subsets; Anton preloaded       |

Everything is a dependency in `package.json` and there are no CDN `<script>`
tags. One caveat: the Rive runtime fetches its WebAssembly from unpkg at run
time, so the site is not fully self-contained — see
[Known gap](#known-gap-rive-fetches-its-wasm-from-a-cdn).

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Script              | Does                                          |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | Dev server with hot reload                    |
| `npm run build`     | Typecheck, then build to `dist/`              |
| `npm run preview`   | Serve the production build locally            |
| `npm run typecheck` | Types only, no output                         |

## Deploy

`npm run build` produces a fully static `dist/`. No server, no environment
variables.

- **Vercel / Netlify** — build command `npm run build`, output directory `dist`.
- **GitHub Pages** — the site must know its sub-path:

  ```bash
  VITE_BASE=/your-repo-name/ npm run build
  ```

  Then publish `dist/`.

## Content and the CV

`Abijith_G_Resume_Master.pdf` is the source of truth. It ships at
`public/resume.pdf` (the hero keycap, the contact tile and the Rive keycaps all
link to it), and the site copy in `src/data/` tracks it — projects, skills,
fixtures, education and awards. **When the CV changes, update both.**

Two things on the page are *not* from the CV:

1. **The 0–99 ratings** in `src/data/attributes.ts` are self-assessed estimates
   — the skills are from the CV, the numbers are a design device. Worth a read
   before publishing.
2. **The football framing** — positions, shirt numbers, "OVERALL 84". Same
   deal: presentation, not claims.

**Profile photo.** `src/data/profile.ts` points at the GitHub avatar URL. Drop a
file in `public/` and change `profile.photo` to self-host it.

## Where things live

```
public/
  rive/                     Both .riv artboards
  resume.pdf                The CV the whole site tracks
  fonts/                    anton-400.woff2, preloaded by index.html
  favicon.svg
src/
  data/                     ALL copy and content — edit here, not in components
    profile.ts              Name, intro, stats, nav, contact tiles, ticker
    projects.ts             The five starters + their panel contents
    attributes.ts           Skill departments and ratings
    timeline.ts             Fixtures and trophy cabinet
  types/content.ts          Shapes for the above
  styles/
    tokens.css              Colour, type, spacing, z-index, motion tokens
    global.css              Reset, fonts, keyframes, reduced-motion rules
  lib/                      Framework-free runtime
    ticker.ts               The single shared requestAnimationFrame loop
    ballIntro.ts            The drop-bounce-fly-to-cursor opening sequence
    introGate.ts            Holds entrance animations until the curtain lifts
    pointer.ts              Shared pointer state (no re-renders)
    sceneStage.ts           Element registry the scene director drives
    smoothScroll.ts         Lenis setup, anchor scrolling, scroll lock
    inview.ts               One shared IntersectionObserver + watchdog
    env.ts                  Device capability gates
    math.ts                 clamp / smoothstep / frame-rate-independent damp
    rive.ts                 Rive mounting, viewport pointer forwarding
  hooks/
    useSceneDirector.ts     The pinned hero → squad choreography
    useSceneWatchdog.ts     Fallback if the choreography never starts
    useInViewOnce.ts, useReducedMotion.ts, useProjectModal.ts
  components/
    layout/                 Header, Footer, Backdrop, ScrollProgress
    sections/               Hero, SquadScene, SquadCompact, Ticker,
                            Attributes, SeasonLog, TrophyCabinet,
                            OffThePitch, Contact
    ui/                     Reveal, CountUp, Keycap, TiltCard, SectionHeading,
                            ProjectCard, ProjectModal
    visuals/                RiveCharacter, RiveKeycaps, BallCursor,
                            IntroCurtain
```

**To change content, edit `src/data/`.** No copy is hard-coded in a component.

## How the page works

### The pinned scene

`SquadScene` is 420vh tall with its contents stuck to the first screen. That
extra height is a timeline: as you scroll it, the hero copy dissolves, the
character walks from the right to the centre spot, and the five project cards
resolve outward around him in sequence. All of it is one screen.

`useSceneDirector` runs that per frame. It reads elements from `lib/sceneStage`
and writes styles directly — no React state is involved, so scrolling causes
zero re-renders. Every layout read happens at the top of the frame and every
write at the bottom, so the browser never has to flush a forced reflow mid-loop.

The beat timings live in one `BEATS` object at the top of that file. Change a
number there to re-time the sequence.

### The cursor intro

On load, a football drops in from above the fold, bounces once big in the
centre, then flies out to the pointer and *becomes* the cursor. The
choreography lives in [`src/lib/ballIntro.ts`](src/lib/ballIntro.ts); its beat
lengths are one `BEATS` object at the top of the file. Handoff lands at ~1.7s.

The ball plays against an empty screen: `IntroCurtain` is an opaque panel in the
page colour at `--z-curtain` (119), directly under the cursor's 120, so the ball
is the only thing above it. As the ball begins its flight out — the `seek`
phase, ~1.1s in — the curtain fades over 0.62s and the page arrives behind the
ball rather than after it.

**This does cost LCP.** Content is held back for about a second, so Lighthouse
will score lower than it would without a curtain. That is the deliberate trade
for the entrance.

Four details make it behave:

- **Entrances wait for the curtain.** The hero letters, the counters and the
  scroll reveals would otherwise run behind it and be sitting finished when it
  lifted. `lib/introGate.ts` holds them: `useInViewOnce` does not start
  observing until the reveal, and the headline's per-letter animation is held at
  `animation-play-state: paused` until `html.page-revealed` appears.
- **It waits for a pointer it cannot see.** The browser does not reveal cursor
  position until the mouse moves, so on a cold load there is nothing to fly to.
  The ball instead settles at a marker in the hero (`[data-ball-rest]`, next to
  the Résumé keycap), idles there, and hops to the cursor the moment it moves.
  Move that span to move the resting spot.
- **Any real input cancels it.** A wheel, click or keypress ends the sequence
  and reveals the page immediately — the live cursor's trail is seeded at the
  ball's current position, so a cancel is a continuation, not a jump. Scroll is
  locked while the curtain is up, since there is nothing to read yet.
- **The native cursor stays until the ball arrives.** `has-custom-cursor` is
  only applied at handoff; taking the pointer away for the length of the intro
  would leave the user with nothing to aim with.

It runs only where the custom cursor does — fine pointer, non-touch, capable
hardware, motion allowed — because on a phone the handoff has no ending. On
every other device the gate opens on first call and **no curtain is ever
rendered**, so content is never held back for an intro that will not happen. If
three.js takes longer than 2.5s to arrive the intro is skipped, and a 3s safety
timer in the curtain reveals the page regardless — a stalled intro must never
leave someone staring at an empty screen.

### Performance

- **One rAF loop.** `lib/ticker.ts` drives the character, the cursor, the
  progress bar, the counters and Lenis from a single frame callback, and stops
  entirely when the tab is hidden or nothing is subscribed.
- **Nothing heavy on the critical path.** The initial payload is ~67 KB of JS
  and ~7 KB of CSS gzipped. three.js (175 KB gz) is a dynamic import that only
  capable desktops ever fetch; the Rive runtime (53 KB gz) loads at first idle.
- **The 2.8 MB keycaps artboard** is fetched only when the contact section comes
  within 600px of the viewport — it never competes with the first screen.
- **Frame-rate independent easing.** `damp()` normalises by frame delta, so
  motion feels identical on 60Hz and 120Hz displays.
- **Anton is preloaded.** It sets the hero headline, so it is served from
  `public/fonts/` with a stable URL that `index.html` preloads and a
  `font-display: fallback` face — the largest type on the page no longer swaps
  in late. The other three families come from `@fontsource` as normal.
- **Compositor-only animation.** Transforms and opacity throughout; the progress
  bar animates `scaleX`, not `width`.

### Device handling

| Condition                          | Behaviour                                        |
| ---------------------------------- | ------------------------------------------------ |
| Width ≤ 860px                      | Pinned scene is replaced by `SquadCompact`: a normal hero screen plus a card grid. Same content, same panels. |
| Touch input                        | Cursor forwarding to the character is skipped; he idles. Scroll stays native. |
| Coarse pointer / low-end / ≤4 cores | The three.js ball cursor never loads.            |
| `prefers-reduced-motion`           | Reveals, the headline rise, the marquee, tilt and smooth scroll all resolve to static states. |

Smooth scrolling is **wheel only** — `syncTouch: false`. Hijacking touch scroll
costs the browser's compositor-thread momentum and is the most common source of
"janky on mobile".

> Note: `html { scroll-behavior: smooth }` is deliberately absent. CSS smooth
> scrolling animates every programmatic scroll write and fights Lenis frame for
> frame. Easing is Lenis's job, with an explicit fallback in `scrollToTarget`.

### Never losing content

Two layers of the page start invisible and are revealed by JavaScript — the
scroll reveals, and the squad itself. If those loops never ran, the page would
read as blank. Both have watchdogs:

- `useSceneWatchdog` — if the director draws no frame within 2 seconds of
  visible time, the scene drops its choreography and lays the cards out
  statically.
- The sweep in `lib/inview.ts` — if the observer never delivers, anything
  already inside the viewport is revealed.

Both are armed only while the document is actually visible, because a
background tab throttling rAF and IntersectionObserver is correct behaviour,
not a failure.

### Accessibility

- The project panel is a real `role="dialog"` with focus trapping, focus
  restoration on close, and Escape to dismiss.
- The character, cursor, backdrop and progress bar are all `aria-hidden` —
  they carry no information.
- The marquee is `aria-hidden` with its text available to screen readers
  separately.
- Counters ship their final value in the markup, so the numbers are correct
  before any script runs.

## The 404 page

`404.html` is a second Vite entry rendering [`NotFound.tsx`](src/components/sections/NotFound.tsx)
— "OFFSIDE", in the same squad-sheet language. A `404.html` at the output root
is the convention Netlify, Vercel and GitHub Pages all serve for an unmatched
path, so one file covers every host; `public/_redirects` states it explicitly
for Netlify rather than relying on the default.

It returns a real **404 status** rather than redirecting to a pretty 200 page,
because a redirect would be a soft 404 and tells crawlers the broken URL is a
real page. It is `noindex`, and deliberately carries no Rive artboards and no
WebGL cursor — an error page is the worst place to spend a megabyte.

The requested path is echoed back on the page. That is the only
attacker-controlled value the site renders anywhere: React escapes it as a text
node, and it is truncated at 96 characters so an enormous URL cannot break the
layout.

## Security notes

This is a static site with no server, no database, no accounts, no forms and no
API. Most of the usual checklist therefore does not apply — there is no login to
rate-limit, no query to parameterise, no password to hash, no session cookie to
secure. What *does* apply:

- **Security headers** ship in `public/_headers` (Netlify) and `vercel.json`
  (Vercel): `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, HSTS, `Cross-Origin-Opener-Policy`, plus long-lived
  immutable caching for content-hashed assets. **GitHub Pages cannot set
  response headers** — if you deploy there, these do not apply and Netlify or
  Vercel is the better host.
- **CSP ships in two parts.** An enforced policy containing only directives
  that cannot break this site (`base-uri`, `object-src`, `form-action`,
  `frame-ancestors`), and the full policy alongside it as **Report-Only**.
  Promote it to enforcing once you have loaded the site and confirmed no
  violations are logged. The reasoning behind each directive is commented in
  `public/_headers`.
- **No secrets.** No API keys, tokens, `.env` files or credentials exist in the
  source. Worth stating plainly: a static site has no server, so any key placed
  in it would be readable by every visitor. If this ever gains a contact form or
  an API, the key belongs behind a serverless function, never in `src/`.
- **XSS.** No `dangerouslySetInnerHTML`, no `innerHTML`, no `eval`. All content
  comes from typed modules in `src/data/`, and React escapes by default.
- **Dependencies.** `npm audit --omit=dev` reports **zero** vulnerabilities in
  what actually ships. The advisories `npm audit` shows are all in the Vite and
  esbuild dev server, which never reaches production. Re-check with:

  ```bash
  npm audit --omit=dev
  ```

### Known gap: Rive fetches its WASM from a CDN

`@rive-app/canvas` does not bundle its WebAssembly — it fetches `rive.wasm` from
unpkg (falling back to jsdelivr) **at runtime**. Consequences:

1. The character and keycaps depend on a third party being up, and on that third
   party never serving something hostile.
2. `connect-src` in the CSP has to allow both CDN origins, which weakens it.
3. The site is not genuinely offline-capable.

The fix is swapping to `@rive-app/canvas-single`, which embeds the WASM. Same
API, no visual change, but a heavier initial chunk — so it is **left as a
decision**, not applied.

## Licence note

The two `.riv` files are Rive Marketplace assets. Check their licence terms
before using this commercially.
