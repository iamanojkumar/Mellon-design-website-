# Mellon brand voice

Derived from the existing en-US copy (`content/en-US/`: home, about, services, contact, `site.json`). It describes how the site already sounds, so new pages match it. Update it when the voice deliberately changes.

## The voice in one line

A small, senior studio talking plainly to a busy peer: confident, specific, a little dry, never salesy.

## What the existing copy does

- **Says the specific thing.** "Component libraries in Figma, mirrored in code", not "world-class solutions". Deliverables, tools and industries are named.
- **Short declaratives, often fragments.** "Twelve disciplines. One studio." "Start with a conversation."
- **Points at the agency cliché and steps around it.** "A conversation, not a proposal template." "Not a set of files thrown over a wall." "Without re-litigating the same button." One wry line per page is the ceiling.
- **Honest about fit.** "We'll tell you plainly whether we're the right studio." No claim that can't be backed.
- **"We" for the studio, "you/your team" for the reader.** Never "Agencies do X" or "the client".
- **Sentence-case headings, ending in a period** when they are a statement: "Tell us what you're building." Labels/eyebrows are short nouns ("Selected work").
- **Em dashes for asides**, US spelling on en-US (`color`, `organization`), numerals spelled out when small ("Twelve", "Sixteen").
- **Outcome over process.** Every claim ends in what the reader gets: consistency, speed, no lost intent between design and build.
- **CTAs:** "Start a project" is the standard label. Form/quote flows can say "Send message".

## Avoid

- Superlatives and unverifiable claims: "best", "world-class", "leading", "glorious success".
- Filler maxims: "Communication is the key", "Efficiency is the way to go".
- Vague authority: "We follow global standards" (which ones?).
- Third person about ourselves ("Agencies collaborate…"), Title Case headings, exclamation marks, buzzwords (synergy, cutting-edge, seamless, holistic).
- Sentences that say nothing without the company name swapped in. Test: could a competitor paste it unchanged?

## Copy review checklist (run on every page the team supplies)

1. Does every claim name something specific (deliverable, tool, outcome) or get cut?
2. First-person plural for us, second person for the reader; no third-person "agencies".
3. Sentence-case headings; statements end in a period.
4. No superlatives or clichés from the avoid list.
5. Facts agree with the rest of the site (counts of services/industries, response time, tools).
6. Includes the page's target search phrase naturally in title, H1, first paragraph and at least one H2, without stuffing.
7. Reads cleanly aloud in the target locale's spelling.

## Known inconsistencies in existing copy (open)

- **Industry count:** `home.json` says "a dozen industries besides"; `about.json` says "Sixteen industries". Pick one.
- **Two company descriptions:** `org.shortDescription` (brand, product, design systems) vs `org.description` ("UI/UX and product design agency specializing in SaaS, web, mobile…"). They lead with different things, so JSON-LD and meta can disagree.
- **Slogan:** `org.slogan` ("Redefining Experience for a Smarter and Responsible Future.") is the one line in buzzword register; nothing else on the site sounds like it. Not surfaced in the UI today.
- **Meta title formats differ:** home is `Mellon — …`; every other page is `… — Mellon`.
- **CTA labels:** "Start a project" everywhere except where the copy drifts to "Contact us" or "Get Your Quote" — use the standard label unless the context is a form.
- **Unverified specifics on the SaaS UI landing page** (`saas-ui-design-agency-india/copy.ts`): "six to twelve weeks", "one to two weekly syncs", "RICE", "VS Code", and "reply within one business day". Confirm each is true before more pages reuse them. The dashboard page reuses only the response time and the Figma handoff.
- **Landing-page CTA label:** the hero button now uses `nav.cta.label` ("Start a project") on landing pages, so the page matches the header button; the form heading still says "Get a quote."
- **Naming and packaging removed (2026-10-02):** the owner does not offer brand naming or packaging design. They were removed from the Branding service, the Bangalore branding landing page and the Consumer Electronics industry. Don't reintroduce them.
- **New-market landing pages (Dubai, Toronto, Singapore, Australia):** the cost FAQs publish local-currency price bands from the owner's market research. Confirm before leaving them live, and check whether UAE VAT, Singapore GST and Australian GST are included. "Based in India" and "video calls and shared files" are assumed, as on the Bangalore pages.
- **Concept case studies (VeloMotors, 2026-10-12):** self-initiated projects must say so in the facts list and FAQ, and anything not built for real (the VeloMotors AI assistant is a front-end demo) must be labeled where it is described, not only in the deliverables list. Performance claims ("without slowing it down") need a measurement before they are published. Case-study copy supplied in British spelling ("colour", "labelled") is converted to US spelling on en-US.
- **Explainer videos vs the Motion service (2026-10-23):** the `saas-explainer-video` landing page offers 3D explainer and product demo videos, but the Motion & Interaction Design service (`content/en-US/services.json`) excludes "Video production and filming" and "3D, VFX and game animation", and its FAQ says "Our work is motion inside product interfaces and websites, not video production." One of them must change before both are live. The page's film (Kryvex) is a self-initiated concept and is labeled so in the intro and FAQ. "Premium product explainer video" was added at the owner's request; "premium" is the only quality adjective on the site, so it is defined in an FAQ (own interface, timed script, rendered 3D) rather than left as a claim. Don't spread it to other pages without the same backing. The page now exists in all twelve enabled locales (demand rule overridden by the owner); each names its market, and every version says "we work with teams in {market} over video calls and shared files", the same unconfirmed assumption as the new-market pages. The en-IN version says Mellon is based in India. The de/fr/es/nl versions are machine-quality translations by Claude: have a native speaker review them before promoting them.
- **Spelling per market:** en-AE, en-SG, en-AU use British spelling; en-CA uses Canadian (colour, centre); the Paid Advertising copy is written once in US spelling and inherited, so it has no spelling differences to fix.
- **UK and India pages (2026-12-07):** `en-GB` and `en-IN` have their own home, about, services and contact copy, written by Claude. Confirmed by the owner (2026-12-07): **Mellon has no office and works remotely with clients in all countries.** Don't write "our studio in…" or anything that suggests premises to visit. For the owner to confirm: "meet on video calls during your morning", "the people you meet at the start are the people who do the work", and the UK and India pages inviting readers to the published price ranges, which `content/pricing.json` still marks as a draft. The service and industry pages they link to are inherited, so they keep US spelling.

- **Home hero on phones (2026-12-12):** every home page has a shorter headline and subtext for phones (`headlineShort`, `subheadShort`), written by Claude from the full copy with no new claims. The de/es/fr/nl versions need the same native-speaker review as the rest of that copy.

## Project case studies (audit 2026-11-18)

- **Each project reads as its own case study.** The older localised projects were written as "editions" of a US concept (US-versus-local comparison lists, "the same X with a local accent", "shares every template with the US edition", "Copy was rewritten, not just respelt"). All of that was rewritten across the 11 non-US locales: standalone intro and brief, a "market-specific details" list that shows only the local side, no "One system, twelve markets" section, FAQs that don't compare with another market. Don't reintroduce "edition", "localised for", "keeps the US original" or find-and-replace framing, and never mention the US version from a non-US page.
- Fictional clients stay labelled "(fictional)" in the project facts; the invented specifics (offices, prices, regulators) are fine as concept data.
- Every project row has its own `meta_title` (60 characters or fewer), `meta_description` (the intro's first sentence, about 120–160 characters) and `focus_keyword` (service phrase plus country). English variants follow the market: "estate agent" for UK and Ireland, "real estate" for US, Canada, UAE and Australia, "property" for India and Singapore.
- The German, French, Spanish and Dutch copy is machine-quality: have a native speaker review it before treating it as final.
- **Client backlinks (2026-11-19):** every real client project now links out to the client's live site (first paragraph, the Client line in the facts, and one to two deep links), per the rule in `CLAUDE.md`. Cogitx links to `cogitx.ai` in all 12 locales; the animation projects link the name in their first paragraph. Beveledge and Studio Ruh also deep-link to the pages the copy describes.
- **Beveledge project name:** the copy said "The Lakeview Residence"; the live site calls it "The Lakefront residence" (`/company/projects/the-lakefront-residence`). Fixed to "The Lakefront Residence". Recheck other Beveledge names against the live site when editing.
- **Kestrel brand identity (2026-11-29):** new en-US branding project `kestrel-fintech-brand-identity` (service `branding`, rich text on, 10-image gallery, FAQ). Focus phrase "fintech brand identity agency": demand **Unknown** (listed with no volume in `Fintech/docs/keywords`, absent from `all_demand_units.csv`; the broader "branding identities" has volume). It is a self-initiated concept, so it has no client backlink and is labeled "(fictional)" in the facts. It and `kestrel-fintech-website-design` link to each other; the website project's palette now quotes the brand book hexes (#1F3D36 / #F3EDE0 / #B08A3E), and its page-weight figures were re-measured after the en-US brand theme was added (about 22 KB gzipped on the homepage).
- **Still unverified against the clients' sites:** Studio Ruh's founding year (2018) and partner names, the "11 pages" count, the "accolades" page name (the live site has `/testimonials`, no `/accolades`), and Cogitx's 204 glossary entries and 29 articles (the 12 team profiles and 3 AI apps match the live sitemap).

## Mellon Apps (2026-12-01)

- **Owner's line:** "we design light weight apps for simple use cases". This became the hub H1 "Lightweight apps for simple jobs." and an intro that keeps their wording ("We design lightweight web apps for simple use cases"). "Lightweight" is one word.
- **App copy describes only what the app actually does.** The Dot Matrix Logo Animator copy comes from the editor's own controls and help text: marks, palettes, sweep shapes, 3 MB upload, five-second MP4 loop in three sizes, and processing happening in the browser (the script makes no network requests). No "free", "fast" or quality claims. Add a new app's facts the same way.
- **English only, US spelling,** shared by every locale. The footer label is translated (Apps / Aplicaciones / Applications); the pages are not.
- **SEO copy on the details page** targets "logo animation maker" and "dot matrix logo animation" in the title, the H1, the first paragraph and an H2. Search volume is unknown and was not checked. "Loops cleanly" is backed by the exports: the frame at 5.0 s matches frame 0.
- **"Seamless" is on the avoid list**, so the copy says "loops cleanly" instead.
- **Open: third-party logos.** The editor's built-in logo picker includes third-party brand marks (ChatGPT, Claude Code, GitHub, Meta, Microsoft). The details-page hero marquee shows sample loops of four of them, with a note that they belong to their owners. Showing other companies' logos on Mellon's own page can read as endorsement. The owner should decide whether to keep them, or replace them with Mellon or client logos.
- **Subscribe block (2026-12-01):** the owner's copy is "heading: Subscribe / subtext: Be the first to try our upcoming apps. we have something for everyone". I capitalized "We" and added the final period. "We have something for everyone" fails the voice test: it says nothing specific, and a competitor could paste it unchanged. A specific alternative is "Small tools for brand and design work, one at a time." I kept the owner's line until they decide. The privacy line ("We'll only use your email to tell you about new apps") is a promise: keep it true.
- **App name chosen for search (2026-12-01).** "Logo Wave" was renamed to **Dot Matrix Logo Animator**, and its slug is now `dot-matrix-logo-animator`.
  - The broad phrases ("logo animation maker", "animated logo maker") are clearly searched, but Canva, Adobe Express, CapCut, Kapwing and Renderforest own them.
  - "Dot matrix logo animation" is a niche with real interest: paid Framer components, an After Effects LED dot-matrix logo template and LottieFiles packs exist. No free browser tool owns it.
  - So the name and H1 carry the niche phrase, and the title tag adds "animated logo maker".
  - Volumes were not checked. Confirm with Search Console or a keyword tool before naming the next app the same way.
  - In body copy, after the first mention, it's "the animator".

## Mellon Product Canvas (2026-12-10)

- **Search phrase:** "product discovery canvas", in the title, the eyebrow, the H1, the first paragraph and two H2s. Volume was not checked. "Product canvas" alone belongs to Roman Pichler's framework, a Google Labs experiment and Miro templates; "product discovery canvas" results are mostly static templates. So the copy leads with what they lack: every card is a real document.
- **Facts come from the app's own README** (`code/mellon-canvas`): cards that open files in a side panel, text files dropped onto the canvas, text cards, connections, groups that collapse, feasibility score badges (green 7+, orange 4–6, grey below), copying a card's trail for AI agents, a home page of canvases, a file manager, and a research chat on the visitor's own Anthropic key (kept in the browser, not stored, backups before writes, changes applied by the user). Guests get a blank canvas in that tab only; files and chat need a Mellon account.
- **Left out on purpose:** the Jotform and Granola strips in the walkthrough are presentation mock-ups, and GitHub and Vercel are an idea, not a feature. Don't describe any of them as integrations until they exist.
- **It is an early version,** and the FAQ says so. The CRM admin case in the walkthrough is the owner's own research; the copy names its one figure (36 online discussions) as the owner's video does.
- **The hub no longer says "no account to create":** the canvas has accounts. The owner's line "We design lightweight web apps for simple use cases" is kept.

