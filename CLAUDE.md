# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, SEO-optimized, multi-locale marketing website for Mellon (a design agency) — Next.js App Router, hosted on Vercel, fully statically generated (`generateStaticParams` for every locale × route). No app/product, no user accounts, no e-commerce. See `SCOPE.md` for the full product spec, stack rationale, and open decisions — treat it as the source of truth and update it when scope decisions change; don't let it drift from the repo.

## Commands

```
npm run dev      # next dev
npm run build    # next build
npm run start    # next start (serve a production build)
npm run lint     # eslint .
```

There is no test suite configured. `npx tsc --noEmit` is the way to typecheck without building.

## Architecture

### Locale routing (`middleware.ts` + `lib/locale.ts`)

Every route lives under `app/[locale]/...`. `middleware.ts` redirects (not rewrites) unlocalized paths to `/{locale}/...`, resolved from: a `mellon_locale` cookie override → `Accept-Language` header → `defaultLocale` (`en-US`). Locale layout (`app/[locale]/layout.tsx`) calls `notFound()` for any locale not in `enabledLocaleCodes` — that explicit check, not `dynamicParams`, is what keeps unknown locales from rendering. The layout deliberately leaves `dynamicParams` at its default (`true`): a nested route's own `dynamicParams = true` (e.g. `projects/[slug]`, published from Supabase without a redeploy) is silently forced to `fallback: false` if an ancestor segment sets `dynamicParams = false` — confirmed via the prerender manifest and a known Next.js issue (vercel/next.js#87738) — so routes that *do* want strict enumeration (`services/[slug]`, `industries/[slug]`, the locale-only pages) set `dynamicParams = false` themselves at their own segment. `app/[locale]/[...rest]/page.tsx` catches unknown paths under a valid locale so 404s still render inside the header/footer chrome.

**Retired URLs (`middleware.ts`, `lib/url-rules.ts`, `/admin/indexing`).** The old WordPress site left URLs Google still knows. `middleware.ts` answers 410 (with a small HTML page) for known legacy patterns, 301s a few old pages to their replacements (`LEGACY_REDIRECTS`), and also enforces rules stored in the Supabase `url_rules` table (cached ~60s). Those rules are managed in `/admin/indexing` → 404 pages tab: upload a Search Console CSV, then set 410 / 301 / ignore. Paths that look like live pages are refused. Never `Disallow` these URLs in robots — Google must be able to fetch them to see the 410.

`content/locales.json` is the single registry of all locales (enabled and not), each with a `fallback` locale for content inheritance. **Adding a new enabled locale is a content + config change, not a restructuring**: create `content/<locale>/` files, import them in `content/registry.ts`, set `"enabled": true` in `content/locales.json`. Nothing else in code changes.

### Content model (`lib/blocks.ts`, `lib/content.ts`, `content/`)

Pages are `{ meta, blocks[] }` (`PageDoc`), stored as JSON under `content/<locale>/pages/*.json` and rendered by `components/blocks/BlockRenderer.tsx`, which switches on `block.type` (`hero`, `servicesGrid`, `industriesChips`, `process`, `closingCta`, `pageHero`, `textSections`, `serviceCards`, `industryCards`, `contact`, `film` — a full-bleed muted video on its own, rendered by `components/landing/LandingVideo.tsx`, the same player as the explainer landing page). Adding a new block type means: a variant in the `Block` union in `lib/blocks.ts` + a component in `components/blocks/` + a case in `BlockRenderer`.

Two levels of inheritance, both driven by each locale's `fallback` chain (`lib/content.ts: getLocaleChain`, always terminating at `defaultLocale`):
- **`site.json`** (global strings: nav, footer, forms, common labels) is **deep-merged** key-by-key along the chain — a locale only needs to list what differs from its fallback.
- **Page docs, `services.json`, `industries.json`** are inherited **whole** — a locale either owns its entire page/list or inherits the fallback's entirely (arrays are never merged).

`content/registry.ts` is the manually-maintained map from locale code → its imported JSON files; this is the file to touch when wiring up a new locale's content. Copy is git-versioned JSON for now (`lib/content.ts` is the single seam where a future CMS would plug in); Supabase is only used for contact submissions, never for copy.

### Theming (`styles/tokens.css` + `styles/themes/`)

One base token file defines the full palette/type/spacing scale. Per-market files (`styles/themes/us.css`, etc.) declare only *deltas* under `:root[data-market="XX"]` — never redeclare the full palette. The `data-market` attribute is set on `<html>` in the locale layout, sourced from `LocaleConfig.market` (country, not language — e.g. `en-GB` and `en-US` are different markets but the same language).

### SEO (`lib/seo.ts`, `app/sitemap.ts`, `app/robots.ts`)

`buildMetadata()` is the shared helper every page's `generateMetadata` calls: canonical URL, per-locale `hreflang` alternates (plus `x-default`), OpenGraph/Twitter defaults. OG image falls back per-locale (`LocaleConfig.ogImage`) then to `DEFAULT_OG_IMAGE`. JSON-LD builders (`organizationJsonLd`, `breadcrumbJsonLd`, `serviceJsonLd`) pull facts from `content/organization.json` (shared, non-localized) merged with the localized `org` block of `site.json`. `app/robots.ts` disallows all on preview deployments (gated by `VERCEL_ENV`) and allows all in production.

### Contact form (`components/contact-form/`)

One shared `ContactForm` component/validation schema used on every locale's contact page — locale only changes displayed copy/fields, never logic. Required fields (name, email, message) carry a red asterisk on their label; optional ones say "(optional)" in the label copy. Flow on submit (`actions.ts`, a server action): honeypot check → zod validation (schema built per-locale from `site.forms.contact.validation` copy) → `saveContactSubmission` (writes to Supabase via direct PostgREST call, `lib/submissions.ts`, using `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`) → best-effort `notifyNewSubmission` (POSTs to a Zoho Flow webhook, `lib/notify.ts`, `CONTACT_WEBHOOK_URL`). A failed Supabase write must surface as an error to the visitor; a failed notification must not (the enquiry is already safely stored). See `.env.example` for the required server-only env vars and `supabase/migrations/` for the table schema.

**Subscribe forms (`components/subscribe-form/`, `lib/subscribers.ts`, `/api/subscribe`).** These are email-only sign-ups for upcoming apps. They are collect only: the address is stored and nothing is sent, so there's no webhook and no confirmation email. `handleSubscription` runs honeypot, then email check, then Turnstile (action `subscribe`), then a Supabase insert into `subscribers`. The table is unique on email + list (migration `20261201…`), so a repeat sign-up is silently ignored. Two front ends share that pipeline:
- `SubscribeForm` is a reusable block for any page, like `ContactForm`, with copy in `site.forms.subscribe`.
- `/api/subscribe` takes same-origin JSON for static apps that can't call a server action, such as `public/apps/dot-matrix-logo-animator/subscribe.js`, the block at the bottom of the app's control panel. The host page passes `?locale=` and `?sitekey=` in the iframe URL.

A failed save shows an error, never a fake success.

**The contact page leads with the assistant** (`components/assistant/ContactAssistant.tsx`): the same quick-chat conversation as the floating button (`useAssistantChat.ts` + `/api/assistant`, both surfaces share the hook), embedded at the site's content width, centered (`max-width: var(--content-max)`, same gutter as `Container`; no borders, radius, shadow or section tint) with no intro column (the card's heading is the page `h1` and its intro is the contact block's `headline`/`subhead`, written to work above both the chat and the form; the direct email address sits in the card footer). It has its own larger type scale in `ContactAssistant.module.css`. In the chat view the card is exactly the screen below the sticky header (the component measures the header into `--header-h`; minimum 34rem), so only the log scrolls; the log takes over the wheel (`data-lenis-prevent`) only while it overflows and chains to the page at its ends, which is what avoids a page-scroll / chat-scroll conflict. The form view is its natural height. At the end of the chat it shows `ContactForm` (`wide`: four columns on a wide screen, two on a tablet, one on a phone, inside a 64rem cap; the message box takes the full form width and is tall) pre-filled for the visitor to check and send; "Prefer to fill in the form yourself?" swaps to the plain form at any point, and if the assistant cannot answer at all the page opens on the form. The floating button is hidden on the contact page. Copy is `site.assistant` (`contactUseForm` added to en-US; other locales inherit it).

### Motion system (`components/motion/`, `lib/motion-settings.ts`)

`lib/motion-settings.ts` is a plain external store (no React context) holding live-tunable settings for every motion effect, so both React components and non-React code (e.g. WebGL render loops) can read current values without re-rendering. Effects: `SmoothScroll` (Lenis), `CursorFx` (WebGL iridescent cursor trail/liquid blob), `ScrollBlur` (progressive blur on scroll), `ImageLiquify` (drag-to-liquify on images), `NavHoverVars` (nav link hover state). All respect `prefers-reduced-motion`. `components/debug/DebugPanel.tsx` is a dev-only live tuner for these settings — it's dynamically imported in `app/[locale]/layout.tsx` behind a `NODE_ENV === "development"` check so the bundler drops it entirely from production bundles.

**Entrance animations — required on every new page, section, block, and form.** Content animates in on load or when it scrolls into view. Use these building blocks, never one-off CSS animations, so timing and behavior stay identical site-wide:
- **Headings and body text** → `<SwiftUpText text={…} whenVisible />` (`components/motion/SwiftUpText.tsx`): slides up line by line. Put it *inside* the `<h1>`/`<h2>`/`<p>`/label element, keeping the real element for semantics and SEO. Give body text following a heading `lineDelay={0.12} delay={0.2}`. Use `whenVisible` everywhere except a page-load sequence inside `HeroSequence` (`components/blocks/Hero.tsx`), where `step` orders the pieces.
- **Buttons, tags/chips, eyebrow overlines, marquees, form controls, and other small standalone elements** → `<FadeIn whenVisible [as="span"] [delay={…}]>` (`components/motion/HeroSequence.tsx`). Stagger rows of tags/chips by ~0.04s each.
- **Card groups, FAQ lists, and any repeated grid/list of items** → render the grid/list container as `<RevealGroup [as="ul"] className={…}>` (`components/motion/RevealGroup.tsx`): the first item rises in with a fade and the rest follow one by one. It keeps the container's layout, so pass the original className. Draw dividers between cards on the cards themselves (e.g. an inset `box-shadow`), not through a grid `gap` showing the grid background — an invisible card would otherwise leave a coloured hole.
- **Header/chrome** (logo, nav links, header buttons) fade in on load at the shared `LOAD_DELAY` in `components/layout/Header.tsx`.
- Don't animate the same element with two of these, and don't add them to admin UI. All of them already respect `prefers-reduced-motion` and show content as-is with scripting off — keep that true for anything new. Landing pages built on `ServiceLanding` inherit this; a page with its own layout (including copies of `_template/`) must apply it itself.

### Route groups and landing pages (`app/[locale]/(site)/`, `app/[locale]/(landing-pages)/`, `lib/landing-pages.ts`)

`app/[locale]/layout.tsx` owns only `<html>`/`<body>`, fonts, head tags and the motion effects. Header/footer/`<main>` live one level down, in route groups (which add nothing to the URL; `(fullscreen)` holds chrome-free pages such as a running app, see Mellon Apps below): `(site)` holds every marketing route and renders the site header/footer; `(landing-pages)` renders its own minimal header/footer (`components/landing/`); `(legal)` (currently just `privacy`) reuses that minimal chrome so the site and landing pages can link *to* a legal page but it links to nothing else. New marketing routes go in `(site)`; new legal pages go in `(legal)`.

Landing pages are lead-magnet / search-traffic pages at `/{locale}/{slug}`. **Nothing on the site links to them** — they're reached from search results and campaigns only, so never add them to nav, footer, or a listing; the sitemap is how they're discovered. Unlike core pages, each exists only in the locales listed for it in `lib/landing-pages.ts` — others 404 (per-page `generateStaticParams` + `dynamicParams = false`), and that same list limits the page's hreflang (`buildMetadata({ locales })`) and sitemap entries. `indexable: false` makes a page `noindex` and drops it from the sitemap. Start a new one by copying `_template/`; see the README in the group folder.

**Copy and voice — whenever the user supplies copy for any page (landing or core), first read `docs/brand-voice.md`, review the copy against its checklist, rewrite it to match the voice and for the page's target search phrase (title, description, H1, first paragraph, an H2), and tell the user what you changed and why. Flag anything that contradicts other pages, and add new voice observations or inconsistencies to that doc. Never publish superlatives ("best…") or invented facts (results, prices, timelines) that the user didn't give.**

**Thin-content rule — run this check every time a landing page is created or edited, before registering it in `lib/landing-pages.ts`.** Landing pages get no internal links, so they rank on their own content, and near-duplicate pages funnel-ing to one offer risk Google's doorway/thin-content penalties. Report the result of each check to the user; don't register the page if any fails (or set `indexable: false` if it must ship anyway).
1. **Substance:** an `indexable: true` page has ≥ 300 words of unique visible body copy (not counting header/footer/CTA labels) and at least one section beyond hero + CTA (e.g. what's included, who it's for, how it works, FAQ).
2. **Unique intent:** the page targets one search intent that no other landing or core page already serves. Never create pages that differ only by a swapped keyword, city or industry name — put those variants in one page or use different, genuinely distinct content.
3. **Not a near-duplicate:** compare against existing `copy.ts` files and core pages; > ~60% shared body copy means merge, differentiate, or mark `indexable: false`.
4. **Unique metadata:** `metaTitle`, `metaDescription` and `headline` (H1) are distinct across the site and describe what this page actually offers.
5. **Real value:** the lead magnet is described concretely (what the visitor gets, format, what happens next) — no placeholder, lorem or generic filler copy.
6. **Locales:** every locale in `locales` either has its own copy entry or is a deliberate fallback (same language, e.g. en-GB → en-US); never list a locale just to multiply pages.
7. **Structure:** exactly one `<h1>`, a logical heading order, and a working CTA.

**Demand rule — before creating a landing page, or adding a locale to an existing one, check that people search for it in that market, and warn the user if demand is low or unknown.** Translating a page is not free of SEO cost: a page nobody searches for is upkeep, a crawl-budget spend, and a possible near-duplicate of the page that does rank.
1. Name the primary search phrase in the *target language and market* (research it there; don't translate the English phrase) plus its close variants.
2. Get evidence, in this order: the user's Search Console / keyword-tool volumes for that phrase and market; else `WebSearch` proxies (do localized results exist for the phrase, who ranks, is there autocomplete/related-search support). You cannot see search volumes yourself — never invent numbers, and say so.
3. Give a verdict before writing any copy: **Demand confirmed** (evidence of meaningful volume, roughly 50+ combined monthly searches for the primary phrase and close variants), **Low** (under that, or only a handful of results/queries), or **Unknown** (no evidence). For **Low** or **Unknown**, warn the user plainly, recommend not building it (or building it `indexable: false`, or waiting for Search Console data from the existing pages), and build only if they confirm after seeing the warning.
4. Same-language locales (en-GB, en-IN) that would fall back to identical copy count as no new page: don't list them for a page unless they get their own copy for that market.
5. Record the verdict and the evidence in a comment at the top of the page's `copy.ts`.
6. **Exception — brand and trust pages.** Pages under `/about/` (`lib/company-pages.ts`: how Mellon uses AI, process, security, and similar) exist to build trust, not to rank, so the demand rule does not apply to them: no volume check, verdict or `copy.ts` comment is needed, and they may be built in any enabled English locale. The other rules still apply (voice review, no invented facts, unique metadata, no near-duplicates). A page that is meant to rank for a buying or search phrase (e.g. a pricing explainer) is *not* a brand page and keeps the demand rule.

**Pages created in the admin (`/admin/landing-editor`, `lib/landing-db.ts`, `app/[locale]/(landing-pages)/[slug]/`).** Landing pages can also be created without code: a `landing_pages` row (slug, copy locale, served locales, status, indexable, service, demand note, copy as JSON) rendered by the same `ServiceLanding` layout. The copy shape is `landingCopySchema` in `lib/landing-content.ts`, which also holds the rule checks (300 words, unique metadata, near-duplicate overlap, no superlatives, demand note) that the editor shows and that block publishing. Code-defined pages (the folders in `(landing-pages)`) always win over the dynamic segment and are never edited by the admin; `lib/landing-code-pages.ts` mirrors them read-only for the checks and the assistant's context, so add a new code page there too. The distilled rules the assistant reads are in `docs/landing-rules.md`; update it when the thin-content or demand rules above change.

**Admin AI chat (`components/admin/EntityChatPanel.tsx`, `lib/admin-chats.ts`, `/admin/api/{landing,blog}-chat`, `/admin/api/chat` for projects).** One panel serves landing pages, blog posts and projects. Each page keeps its own saved chats (`admin_chats`: scope + entity id; chats started before a page's first save are attached on save), with create, rename and delete. The assistant gets the page's current state on every request, the brand voice and rules, and can take several keyword CSVs (`lib/keyword-csv.ts`, capped summaries sent inside the message). Its single-page tools are `auto`: they write straight into the editor draft with an Undo, and nothing is saved until Save; tools that create rows (bulk projects) wait for a click. The parent editor must give the panel a `key` that is stable for the editing session, not the entity id, or the first save remounts it.

**Projects index (`components/blocks/ProjectCards.tsx`, `ProjectsExplorer.tsx`).** The listing is grouped, with a By service / By industry toggle. A project sits in exactly one service group (its primary `service`, not `also_services`) and one industry group (`category`), so group counts add up to the project total. Groups are built on the server and ordered by project count, then registry order; the client component only holds the toggle, the quick-select chips and each group's reveal count (3 at first, 3 more per "Show more"). Chips are multi-select and remembered per grouping; none selected shows every group, exactly one hides that group's visible label (kept as a screen-reader-only heading), two or more show the labels again. "View all" goes to `/{locale}/services/{slug}` or `/industries/{slug}`, and so does the group heading (label and count are one link). Its copy is the optional `grouping` object on the `projectCards` block (translated in each locale's `pages/projects.json`; English defaults in `project-grouping.ts`), and plural forms are separate strings (`countOne`/`countOther`).

**Image-led projects (`lib/project-gallery.ts`, `components/projects/MasonryCard.tsx`, `GalleryMarquee.tsx`).** Two separate switches. The *service* decides the listing: `GALLERY_SERVICES` (branding, graphic-design, motion-interaction-design) show as a masonry wall of image + title tiles (CSS columns, 8 per "Show more") in the index's By service groups and in those service pages' Related work; industry groups keep the normal cards. The project's `rich_text` flag (admin: "Rich text case study") decides the detail page: off = image-only — no body/blocks/sidebar, a full-bleed horizontal row of the images that drifts as a looping marquee when it overflows (swipe/wheel/drag/keys pause it briefly, hover/focus pause it, a pause button stops it; left-aligned with the content, and still under reduced motion), then the title and "More {service} work". Images are the hero (cover, still the OG image) plus the `gallery` jsonb list, edited in `GalleryEditor`. A tile with several images is a slider that also auto-slides through `components/projects/slideshow.ts`: one page-wide queue, so only one on-screen tile moves at a time, in reading order (top to bottom, left to right), skipping hovered/touched/focused tiles; off under reduced motion.

**Backlinks in project copy — whenever a project is created or edited (admin, bulk, or by script), link out to the client's website wherever it is real and useful.** A case study that names a client without linking to them wastes the relationship and the SEO signal.
1. **Where:** the client name in the first paragraph, the "Client" line in the project facts, and each place the copy talks about a specific client page (e.g. its fabrication page, project archive, the page we fixed) as a deep link to that page. Link the result you describe (e.g. the Google result for their site) to the live page too.
2. **How:** plain `<a href="https://…">` links in the body HTML, descriptive anchor text (the client name or what the page is, never "click here"), no `rel="nofollow"`/`sponsored`/`ugc` (we vouch for the client; a followed link is the point), opening in the same tab. Use the exact canonical URL (https, final host, no tracking parameters) and open it first to confirm it loads and is the right page.
3. **How many:** one to four per project. Link the same URL once per section at most; don't link every mention.
4. **Skip, and say so, when:** the client has no public website, asked not to be linked, the project is a self-initiated concept (e.g. Fieldmark), or the site is down or unrelated. Never invent a URL; if you can't confirm one, ask the user.
5. **Tell the user** which links were added and to which URLs. This is separate from the contact/legal sensitivities in the copy itself.

### Related work, related articles and blog media (`lib/related-pick.ts`, `lib/related-work.ts`, `/admin/related`, `components/blog/`)

"Related work" (service, industry and landing pages) and "Related articles" (blog posts) are **match-only**: unrelated items are never used as filler, and a section with nothing to show is not rendered. `lib/related-pick.ts` is the one ordering rule both use: pinned items first (in the order picked), then automatic matches that are not hidden. Service and industry pages show the first 3 and reveal 3 more per "Show more" (`components/projects/RelatedProjectsGrid.tsx`), beside a "View all N projects" button that reveals every match in place (N = that page's matches; it never navigates, and is hidden when 3 or fewer remain); landing pages keep the plain list capped at 3 (`expandable={false}`). Projects match on `service`, the `also_services` list (set in the project editor), or `category` for industry pages; articles match on the same `category`. Picks are edited in `/admin/related` (per service/industry page, stored in `related_work`; landing pages read their service's picks) and in each post's editor (`related_pinned`/`related_hidden`), both through `RelatedPicker`. The public read of `related_work` never throws, so pages still render if the table is missing.

Audio is never exposed as a storage URL: pages render it through `/api/media/audio/…` (`lib/protected-media.ts`), which answers only audio/video elements on this site and refuses AI user agents. AI crawlers get text only (`lib/ai-policy.ts` feeds robots.txt and the media headers; rules in `public/ai.txt` and `docs/copyright-and-ai-policy.md`). New media paths must be added to `AI_MEDIA_DISALLOW`.

Animated screen recordings go in as **GIF-style loop videos**, not GIFs (a GIF is 5–7× larger at worse quality): `<video data-loop muted loop playsinline preload="none" poster=…>` with no controls, encoded with `ffmpeg -c:v libx264 -crf 23 -tune animation -movflags +faststart -an` at display size. `ParallaxRichText` plays them only while on screen, adds the pause button and keeps them on the poster for reduced motion. Project pages open every image and loop video full screen (`components/projects/MediaLightbox.tsx`, active inside any `[data-lightbox]` element; labels in `site.projectsPage.lightbox`).

Blog media: the editor inserts images (alt text or "decorative" required), GIFs, video (title + optional WebVTT captions), audio and embeds. A post can also carry a `narration_url` audio version, shown as a native player above the text. `ParallaxRichText` adds a pause/play button to GIFs (frozen at load under `prefers-reduced-motion`) and a title to untitled iframes; the labels live in `site.blogPage`. Allowed upload types are enforced in `lib/upload-project-media.ts` and on the storage bucket (migration `20261008…`); keep the two in sync.

### Company pages (`app/[locale]/(site)/about/[slug]/`, `lib/company-pages.ts`)

Brand and trust pages (how Mellon uses AI, process, security; ownership etc. later) live under `/{locale}/about/{slug}` as a group, with About as the hub. Each is a normal `PageDoc` (`content/en-US/pages/about-<slug>.json`, page key `about-<slug>`) registered in `lib/company-pages.ts`, which lists the locales it exists in (others 404) and a `draft` flag. A `draft` page is `noindex`, left out of the sitemap, 404s on production deploys (visible in dev and previews), and is not linked from anywhere. Flipping `draft` to `false` publishes it: the About hub (`pageLinks` block) and the service pages ("How we use AI" link) start linking to it. Draft copy marks every fact the owner must supply as `[Confirm: …]`; remove all markers before publishing. Adding a page = a JSON file, a registry entry, an entry in `lib/company-pages.ts`.

### Mellon Apps (`lib/apps.ts`, `content/apps.json`, `app/[locale]/(site)/apps/`, `app/[locale]/(fullscreen)/`)

Small browser apps Mellon designs. There are three routes:
- `/{locale}/apps` is the card index.
- `/{locale}/apps/{slug}` is the SEO details page, with a "Try" button.
- `/{locale}/apps/{slug}/editor` is the app itself, full screen. It lives in the `(fullscreen)` route group, so it has no site header, footer or chat widget.

The index and details pages use the normal site chrome. The footer links to the index ("Apps", after "Shop", in each locale's `site.json`).

**Shared, not translated.** The copy is English and lives once in `content/apps.json`, not per locale. The pages are served in every locale so visitors keep their own chrome, but every locale declares the `en-US` URL canonical (`APPS_CANONICAL_LOCALE`) with only that in hreflang. Only those URLs are in the sitemap, and the `/editor` page is `noindex`.

**What an app is:**
- its static editor files in `public/apps/{slug}/` (served `noindex`, framed by `components/apps/AppFrame.tsx`)
- sample loops and posters in `public/media/apps/{slug}/`
- images in `public/images/apps/`
- a JSON entry in `content/apps.json`

**Sample videos** are silent H.264 MP4s trimmed to the exact loop length, 30 fps, at display size (`-c:v libx264 -preset slow -crf 25 -tune animation -movflags +faststart -an`), plus a WebP poster. They play through `components/apps/LoopVideo.tsx`: loaded only near the screen, playing only while visible, with a pause button, and on the poster under reduced motion. The details page hero is a full-bleed `components/apps/VideoMarquee.tsx`. It drifts and loops continuously; unlike the project gallery marquee, hover, focus, wheel, swipe and drag never stop it, and it can't be scrolled by hand, because its pace times the videos. Only its pause button stops it. Only the tile nearest the middle of the screen plays, once, and play passes along as the row moves. The rest of the details page reuses `PageHero`/`Process`/`ClosingCta` and adds WebApplication, FAQPage and breadcrumb JSON-LD.

### Static generation pattern

Every route under `app/[locale]/` exports `generateStaticParams` (locale × slug where relevant) and `dynamicParams = false`, so unknown combinations 404 instead of rendering on-demand. `services/[slug]` and `industries/[slug]` derive their params from `getServices`/`getIndustries` per enabled locale — a new service/industry is added purely via content JSON, no route changes.

## Conventions

- Path alias `@/*` maps to the repo root (`tsconfig.json`).
- Styling is plain CSS Modules per component/route, plus the shared token files — no CSS-in-JS, no utility framework.
- **Never bold Georgia** (`--font-display`) unless the user explicitly asks: use `font-weight: var(--fw-display)` on anything set in it. Headings (`h1`–`h6`) get Georgia from `styles/globals.css`, so a heading used as a small label (e.g. `<h3>` with a 600 weight) is bold Georgia — set its weight to `--fw-display`, or switch its `font-family` to `--font-body` if it should be bold.
- **Never use a left border as a decorative accent** (e.g. `border-left` on a callout/note/card to add a colored stripe). Distinguish a block with background tint, radius, spacing, or an eyebrow label instead.
- `temp/` is scratch/reference data (not part of the site) and is gitignored; it currently holds locale/country reference JSON and a draft consent-banner copy file, consulted when deciding which locales to launch next.
