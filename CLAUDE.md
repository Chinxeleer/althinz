# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A love letter website the user is making for their girlfriend, Thinasonke. It is not a portfolio, so write copy and name code around her and their moments together. Built with Astro 7 (server output on Cloudflare Workers, deployed from GitHub), Tailwind CSS v4, GSAP, Barba.js page transitions, and Sanity for the moments content. `AGENTS.md` covers running the dev server in background mode and links to the Astro docs.

## Commands

Use **pnpm only** (`packageManager` is pinned in `package.json`; never use npm or yarn).

- `pnpm dev`: dev server at http://localhost:4321
- `pnpm build`: production build to `dist/` (Cloudflare Worker + assets)
- `pnpm exec sanity schema deploy`: deploy the Studio schema after editing `studio/schema/`
- `pnpm preview`: serve the production build
- `pnpm add <pkg>`: add a dependency

No test runner, linter, or `astro check` is set up. `pnpm build` is the verification step.

Astro requires Node `>=22.23.4`. The user manages Node with nvm.fish (default `v22.23.5`). If the CLI reports an unsupported Node version, the shell is on an older nvm version.

## Architecture

### Barba page transitions (read before touching pages or scripts)

`src/layouts/Layout.astro` is the single shell for every page. `#smooth-content` is the Barba wrapper, and `<main>` is the Barba container whose `data-barba-namespace` comes from the layout's `pageName` prop. On navigation, Barba fetches the next page and swaps **only `<main>`**. This causes two problems:

- **Per-page `<script>` tags don't run after a Barba navigation.** Page JavaScript goes in `src/scripts/page-animations/<page>.ts` instead, and is registered by `pageName` in `src/scripts/page-animations/index.ts`. `animatePageEntrance` runs it on first load (`once`, arrival `'first-load'`) and after every transition (`enter`, arrival `'transition'`). Anything that keeps running, such as `gsap.ticker` callbacks or `resize` listeners, must be undone in the stop function the page animation returns. `stopPageAnimations()` calls it in `leave`.
- **Per-page CSS that a page adds to `<head>` may be missing after a transition.** Prefer Tailwind utilities, which come from the shared `src/styles/global.css`.

`src/scripts/page-transitions.ts` sets up Barba and the transition itself: a GSAP wipe of the `.transition-overlay` element from `TransitionOverlay.astro`. Links with `data-barba-prevent` skip Barba and do a full page load.

The visitor must never see the old page's content change into the new page's. Swap content only while the overlay fully covers the screen. `leave` removes the old container after the cover finishes, because Barba otherwise keeps it in the DOM until `enter` ends, and both pages would show stacked during the reveal. Any new transition must keep that guarantee, or morph between the pages with GSAP.

Don't put Tailwind transform utilities (`scale-*`, `rotate-*`, `translate-*`, `origin-*`) on elements that GSAP transforms. Tailwind v4 compiles them to the separate CSS `scale`/`rotate`/`translate` properties, which stack with GSAP's `transform`. For example, `scale-y-0` kept the overlay invisible no matter what GSAP set. Set the initial transform inline or with `gsap.set`.

### Smooth scrolling

GSAP ScrollSmoother (`src/scripts/smooth-scroll.ts`) uses `#smooth-wrapper` > `#smooth-content` > `<main>`. `data-barba="wrapper"` must stay on `#smooth-content`: Barba appends the incoming `<main>` to its wrapper, and a page appended outside `#smooth-content` has no scroll height and can't scroll. ScrollSmoother scrolls by transforming `#smooth-content`, so `position: fixed` elements inside it stop being fixed to the screen. Keep fixed layers outside it: `TransitionOverlay` sits after the wrapper, and the home intro loader moves itself to `<body>` before it plays. Pause scrolling with `pauseScrolling()`/`resumeScrolling()`, not `overflow: hidden`. After a Barba swap, `jumpToTopOfNewPage()` resets the scroll position and refreshes ScrollTrigger. Create page ScrollTriggers inside a `gsap.context` and revert it in the page's stop function (see `home/moments-gallery-reveal.ts`).

Adding a page:
1. Create `src/pages/<name>.astro` wrapping its content in `<Layout title="..." pageName="<name>">`.
2. Put its sections in `src/components/`.
3. If it needs JavaScript or entrance animation, add `src/scripts/page-animations/<name>.ts` and register it in `page-animations/index.ts`.

### Home page intro

The home hero is modelled on the first-load intro of teriksandersstudio.com. The intro (`src/scripts/home/intro-loader.ts`, markup in `HomeIntroLoader.astro`) plays only on a fresh visit: a reload, no referrer, or an external referrer, and never when prefers-reduced-motion is set. The sequence:
1. Thumbnails wipe in.
2. A crimson fill wipes across them. "I LOVE YOU" is printed inside the fill, so the fill's own wipe reveals the words. It holds for about a second, then the fill wipes away, carrying the words off and revealing the site name. The words must stay inside the fill and must not get an animation of their own.
3. The name flies into the position and size of the hero title (`[data-hero-title]`).
4. The hero moments wipe in and the marquee starts drifting.

Arriving at home through Barba skips the intro and runs the short reveal in `page-animations/home.ts`.

The flight in step 3 only lines up if the intro name and the hero title share the same font, weight, tracking and `leading`. `fitTextToWidth` sizes both to their target widths. The shared ease is `studioEase` (`src/scripts/studio-ease.ts`).

The site name lives in `src/data/site.ts`. There is no nav bar. The moments come from Sanity (see below). The hero marquee, the first 10 intro thumbnails and the gallery all use them.

### Sanity (moments content)

The moments live in Sanity project `vgd0ch88` ("musings"), dataset `production`. That dataset also holds an unrelated site's content (`post`, `musing`, `project`, `category`), which belongs to a different Studio workspace called `bkodze`. This site only reads `_type == "moment"`, and its own Studio workspace is `thinasonke`. Never touch the other types or that workspace.

- The Studio is embedded at `/studio` through `@sanity/astro` (`studioBasePath`). Everything Studio-related lives in `studio/`: `studio/sanity.config.ts`, the schema in `studio/schema/`, and `studio/tile-options.ts`. The root `sanity.config.ts` is a one-line re-export. Keep it, because `@sanity/astro` and the Sanity CLI only look for the config at the project root. Barba is told to ignore `/studio` links.
- After changing the schema, run `pnpm exec sanity schema deploy`. Sanity's API validates documents against the deployed schema.
- `src/lib/moments.ts` holds the GROQ query, the mapping to the `Moment` view model, and `photoUrl()`/`photoSrcset()`. Moments are ordered by `date`, falling back to `_createdAt`.
- Moment photos are resized by the Sanity CDN (`fit=max`, `auto=format`), not Astro's `<Image>`, which would resize them a second time. `MomentPhoto.astro` renders a plain `<img>` with a srcset capped at the original's width, intrinsic `width`/`height` from the asset metadata, and a `sizes` that each caller computes for the photo box (80% of the tile, since the padding sits on the tile). Photos load on demand: `MomentPhoto` puts the URLs in `data-on-demand-src`/`data-on-demand-srcset` and `home/on-demand-photos.ts` swaps them in once a photo is within one screen of view. The IntersectionObserver's root must be `#smooth-wrapper` (`smoothScrollViewport()`), because it clips everything outside the screen and would cancel the margin. Only the centre hero moment and its two neighbours load straight away, and the intro thumbnails load only when the intro plays.
- The tile colour and shape options are shared between the schema and the site in `studio/tile-options.ts`. A tile shape maps to a `heightToWidthRatio`.
- The photos should be transparent PNGs that sit on the tile like stickers (`object-contain`). The original JPGs in `src/assets/images/` have fake checkerboard "transparency" baked in. `src/assets/images/cutouts/` holds the cleaned PNGs, named to match their sources. The first 10 were uploaded as the first moments. Make new cutouts with `python3 -I tools/make-cutout.py src/assets/images/<name>.jpg src/assets/images/cutouts/<name>.png`. It flood-fills the neutral background from the edges. Add `--clear-enclosed-checkerboard` when checkerboard is trapped inside the subject, for example the gap in a pair of heart hands. Pure-white subjects on a light checkerboard leak with this tool. For those, use `python3 -I tools/make-checkerboard-cutout.py <source> <destination>`, which removes only pixels matching the checkerboard's two tones, keeps the largest shape and smooths its outline (`paper-plane` was made this way; `daisy` and `white-flower` came from an earlier pass, hence their soft white edge).
- `index.astro` renders on demand (`output: 'server'`, Cloudflare adapter), and the client uses `useCdn: true`, so a published change shows up in about 20 seconds without a rebuild. `about.astro` is prerendered.
- The project ID and dataset are hard-coded in `studio/sanity-project.ts` and shared by `astro.config.mjs`, `sanity.cli.ts` and the Studio config. They are public (every browser request to Sanity carries them), and hard-coding them means the Cloudflare build needs no environment variables. Don't move them back to env vars.
- Every origin that serves the Studio needs a Sanity CORS entry with credentials. `http://localhost:4321` is already added.

### Love letter

The letter Lala wrote sits between the hero and the gallery (`HomeLoveLetter.astro`). Its words live in `src/data/love-letter.ts` exactly as he wrote them, typos included; don't correct them. Each chapter has a palette, paragraphs made of plain strings and `{ highlight }` phrases, and stickers.

- The font is Wiggle Wiggle (OFL, self-hosted in `public/fonts/wiggle-wiggle/`), used through the `font-marker` utility. Each glyph has three drawings, reached with `ss01` and `ss02`.
- "Boiling" text (`BoilingText.astro`) renders each word three times, one per drawing, stacked in an inline grid so the word's box stays the width of its widest drawing and lines never reflow. `love-letter.ts` cycles `data-boil-frame` on the letter 12 times a second with `gsap.ticker`, only while the letter is on screen, and CSS in `global.css` shows the matching frame. Screen readers get the text once through an `sr-only` copy.
- Body words fade from dim to full as they scroll past (`[data-letter-word]`), chapter labels pin on desktop, stickers drift, and the scribble underlines draw with DrawSVG. Reduced motion skips all of it.
- Stickers are local cutouts rendered with Astro's `<Image>`. The Cloudflare adapter's default image service resizes them at runtime through the `IMAGES` binding, which is free up to 5,000 unique transformations a month. Stickers must never cover text: left ones sit in the label column below the label, right ones in the outer gutter, and only the first sticker of each chapter shows below `lg`.

### Styling

Tailwind v4 is loaded through the `@tailwindcss/vite` plugin in `astro.config.mjs`. There is no `tailwind.config.js`; theme values live in the `@theme static` block of `src/styles/global.css`. It's `static` so every palette CSS variable is always emitted, because components reference them directly as `var(--color-*)`. The font is Inter Tight (`@fontsource-variable/inter-tight`).

The brand palette is the only set of colors to use across the site. Avoid Tailwind's default colors:

| Token | Hex | Role |
|---|---|---|
| `crimson` | `#D72638` | accent |
| `canary` | `#F0F66E` | accent |
| `coffee` | `#22181C` | default text, dark surfaces, transition overlay |
| `forest` | `#2B9720` | accent (white text on it only passes contrast when large or bold) |
| `ghost` | `#F4F4F9` | default page background |

### Barba types

`@barba/core`'s `package.json` points `types` at a path that doesn't exist. `src/types/barba.d.ts` re-exports the real declarations. Keep it, or imports from `@barba/core` become `any`.

## Code conventions (user preferences)

- Give every page and every component its own `.astro` file, so each piece of the UI is easy to find and edit.
- Do all animation with GSAP, including transitions, entrances, hovers and scroll effects. Don't use CSS `@keyframes`, CSS or Tailwind `transition-*`/`animate-*` utilities, or other animation libraries.
- Write few comments. Make code readable through naming instead: functions are named for what they do (`coverScreenWithOverlay`, `animatePageEntrance`), not generic names like `init` or `handle`.
