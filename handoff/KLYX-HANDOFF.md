# KLYX website · Edition 5 handoff

Saved 27 December 2026, Cairo time. Start with [the next-chat prompt](./KLYX-NEXT-CHAT.md). Continue the existing design in the local workspace. The preview is unpublished.

## Open the right site

| Item | Location or action |
| --- | --- |
| Workspace | `/Users/moashraf/Desktop/klyx` on `main`. Base commit `8529cc4f2fd8722ce3a84408f301f28416a3cfac`. Recheck the working tree. |
| Design under review | [Edition 5](http://127.0.0.1:5277/field.html) · [Partners](http://127.0.0.1:5277/field.html#partners). Check the server first. Restart from the workspace with `npm run dev -- --host 127.0.0.1 --port 5277 --strictPort` if needed. |
| Standalone review | [Offline HTML](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/../KLYX Continuum/KLYX.html>) · [Partner motion](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/../KLYX Continuum/Partners.mp4>) · [Mobile](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/../KLYX Continuum/Partners-mobile.png>) · [Arabic](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/../KLYX Continuum/Partners-Arabic.png>). Edition 4 videos predate Partners. |
| Existing public site | [klyxtech.com](https://klyxtech.com/). The normal local `/` route and `npm run build` still use `index.html` and `src/main.jsx`. The redesign has a separate entry. |
| Private evidence | `/Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff` contains the source archive, checksums, saved browser checks, public HTML samples and a local build helper. Keep this directory outside deployment paths. |

**Protect the working tree.** At handoff, changes to `package.json` and `package-lock.json` were tracked. `field.html`, `scripts/field-preview.mjs` and the entire `src/field/` directory were untracked. A checkout of HEAD alone loses the redesign. Avoid reset, clean, stash tricks, blanket staging and overwriting newer work. The handoff documents are separate from the source snapshot.

**Scope for the next chat.** Finish and measure the design locally. Prepare a separately built, production-ready candidate for search review while retaining the existing homepage and private preview. Leave deployment, live homepage replacement, DNS, Cloudflare rules, analytics settings, external submissions and outreach for explicit approval. KLYX is a React/Vite studio site. Shopify and Salla are partner content here. No merchant admin or theme writes are involved.

## What to preserve

- Position KLYX as a Cairo design and technology studio for websites, software and business systems, with commerce as one capability. Keep English and natural Arabic with right-to-left layout. Use the established wordmark, IBM Plex typography, mint, silver and deep green. Use SVG icons with accessible names.
- One persistent Three.js mesh runs through all nine transitions. The metal pieces change geometry in both directions with native scrolling. Keep the object visible and stable in the viewport. Avoid a radio hero, object resets, decorative fade swaps, scroll locking or requiring a drag before visitors can read or act. [Awwwards 3D](https://www.awwwards.com/websites/3d/) was the original reference for motion quality.
- Preserve the current hero headline, rotating knot, orbit and wave options unless a specific usability finding supports a refinement. Keep a visible path to work and a project inquiry. On phones retain a useful reading area below the pinned scene.
- Keep Shopify and Salla as the two partners shown by the owner. Kashier is **upcoming** in the artwork, copy and inquiry. Odoo and Foodics are **planned** in Business systems. Do not add claims of certification, approval, delivered integrations, named clients or commercial outcomes without evidence.
- The featured software is **vertexPS**, a PlayStation café system with room timing, café orders and checkout. Preserve the six real storefront examples and the English and Arabic product captures. Keep case-specific, service-specific, package-specific and partner-specific inquiry drafts. Inspect draft URLs without sending messages.

| In order | Interaction to verify |
| --- | --- |
| `#top` → `#work` | Sculpture unfolds into project windows. Index and grid open the matching case. Verify vertexPS tabs, zoom and “Discuss a similar project”. |
| `#reel` → `#partners` | Storefront phones turn into three logo panels. Click, swipe or use the text controls. Check all three brief contexts, including Kashier’s status. |
| `#services` → `#builds` | Service keys change the package category. Check tier selection, scope, comparison, full catalog and selection carried into the brief. |
| `#how-we-work` → `#faq` | Phone layers assemble across three steps. Search and disclosure controls change the question mark into the selected number. |
| `#contact` → `#signature` | Envelope opens the brief. The final K returns to the top. Verify footer inquiry, copy-email, Escape, focus return and both draft links. |

## Source map

All preview modules below live under `src/field/` unless a different path is given.

| Area | Files and behavior |
| --- | --- |
| Entry and navigation | `field.html`, `main.jsx`, `Field.jsx`, `story.js`. Section order, anchors, prompts, colors and counters must stay in sync. |
| Motion | `Continuum.jsx` measures native scroll, manages the canvas, pointer and touch input, raycasting, motion preferences and fallback. `forms.js` contains geometry, pose interpolation and shaders. `artwork.js` paints the 2048 × 2048 texture. `motion.js` tracks process progress. Current mesh uses 168 desktop or 120 mobile pieces at initialization. |
| Content | `Gallery.jsx`, `CaseStudy.jsx`, `vertex.js`, `vertex/`, `Partners.jsx`, `partnerData.js`, `partners/`, `Offer.jsx`, `Closer.jsx`. Also inspect shared `src/data/`, `src/components/Modal.jsx`, `src/config/site.js` and locale handling. |
| Styling | `main.jsx` imports shared global and studio CSS followed by `field.css`, `edition.css`, `continuum.css` and `chapters.css`. Audit cascade order, RTL and responsive variants before removing selectors. |
| Public build | `index.html`, `src/main.jsx`, `src/App.jsx`, `src/pages/`, `src/config/siteMetadata.js`, `src/hooks/useRouteMeta.js`, `scripts/postbuild.mjs`, `public/_headers`, `public/_redirects` and `wrangler.jsonc`. The normal entry initializes Microsoft Clarity. Isolate tests from live tracking. |
| Offline export | `npm run field -- "<new private parent>"` creates `KLYX Continuum/KLYX.html` with inlined assets. Use a fresh location and check that it works offline. If splitting chunks, update the exporter to preserve all imports. It currently assumes one JS chunk. |

## Evidence and recovery

The [private snapshot](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/snapshot/edition-5-source.tar.gz>) contains 139 source files, including untracked preview files. It was compared byte for byte with the working files. It excludes the real `.env`, dependencies, builds and Git history. Before editing, compare the hashes and preserve intervening edits in a fresh snapshot. To recover, extract into an empty private directory, compare, then restore only the intended files.

```sh
cd /Users/moashraf/Desktop/klyx
H='/Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff'
git status --short
(cd "$H/snapshot" && shasum -a 256 -c ARCHIVE.sha256)
shasum -a 256 -c "$H/snapshot/SOURCE.sha256"
```

**Prior verified behavior.** The saved Edition 5 logs show lint and build success, offline desktop and touch-emulated journeys, English and Arabic width checks from 320 to 1440 px, a reduced-motion layout check and a WebGL-disabled fallback check. The forward and reverse test sampled all nine transitions at 1366 and 390 px without a canvas swap. These checks establish functional behavior. Physical-phone smoothness, accessibility conformance, real conversion lift, search positions and field performance remain unverified.

**Saved test references.** See [QA inputs and logs](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/qa/>). Copy them to a new scratch folder before reuse. The scripts contain original temporary screenshot paths, a local Playwright import, coordinates and some hardcoded URLs. Repoint those to the current browser, target and scratch output. Keep prior evidence intact. The old tests used Chrome with software WebGL enabled. Include actual hardware if available and label emulation.

## Working order for the next pass

1. **Audit before editing.** Read `$klyx-performance-audit`, `$klyx-code-optimization` and `$klyx-performance-optimization` under `/Users/moashraf/.codex/skills/`, including the React, measurement, rollback and regression guidance. The audit phase is read-only. Recheck earlier evidence for the first valid matching performance baseline. No matching controlled series was located in the repository or Edition 5 review evidence.
2. **Measure an untouched optimized build.** The following helper creates a fresh local Vite production-mode build of `field.html` with external assets. It preserves the preview’s noindex setting. It was smoke-tested at `#partners`. Use the printed path and serve only that directory on loopback. Avoid benchmarking the dev server or the standalone inlined export. Record any differences from a later deployment candidate.

```sh
H='/Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff'
bash "$H/build-local.sh"
# Use the new directory printed by the helper below.
python3 -m http.server 5897 --bind 127.0.0.1 --directory "<printed directory>"
# Open http://127.0.0.1:5897/field.html
```

3. **Keep measurements comparable.** Record source and build IDs, URL, timestamp, language, viewport, browser and Lighthouse versions, device, network, CPU, GPU, cache, storage, consent and tracking isolation. Collect at least three valid cold runs per primary route and profile, preferably five. Apply the skill’s extra-run and variation rules. Keep raw traces, invalid attempts, manifests and the first valid median and range immutable. Separate mobile and desktop, current public site and candidate, local lab and eligible field data. Never count a preview’s Lighthouse score as a public outcome.
4. **Prioritize evidence.** The smoke build emitted 884,734 bytes of minified JS and 90,267 bytes of CSS. These are file sizes only. Vite warned about the large JS chunk. Check Three.js initialization, texture repainting, redundant frame work, image decode and request priority before choosing fixes. Trace slow and fast reverse scrolling, hero rotation, partner taps, switching languages, opening a case, comparing packages and typing in the brief. Record frame times, long tasks, actual LCP element and chain, FCP, TBT, CLS, bytes and requests. If field data is available, record p75 LCP, INP and CLS separately with dates, coverage and URL or origin scope.
5. **Polish and optimize locally.** Check motion pacing, reading space on short screens, sticky navigation, focus visibility and contrast at the dark footer. Make the clearest next action easy to reach. Preserve native swipes, touch scrolling, cancellation, keyboard controls, reduced motion and non-WebGL functionality. Trace imports, lazy routes, string lookups, CSS state, locales, shared pages and offline references. `Monitor.jsx`, `Sculpture.jsx`, `models.js`, `scene.js` and `device.js` are investigation candidates only. Remove only proven dead items, recording evidence and rollback. Fix measured bottlenecks in small passes and retest the causal trace.
6. **Verify the exact saved candidate.** Run `npm run check`, `git diff --check`, explicitly build and inspect the redesign, regenerate the offline version and repeat matched measurements and interaction checks. Check private preview protection and the prospective public build separately. Cover unknown URLs, legal pages, canonical tags, Arabic navigation, dialog keyboard behavior, slow networks and asset failure. Report original → final medians, ranges, count, exclusions, causal evidence and any regression. If a new route has no comparable original, start its own series. Keep measurements inside the observed spread inconclusive.

## Search and AI discovery

**Verified starting point on 27 December 2026.** Plain HTTP GETs returned 200 for the [homepage](https://klyxtech.com/), [robots file](https://klyxtech.com/robots.txt) and [sitemap](https://klyxtech.com/sitemap.xml). [Saved responses](</Users/moashraf/.codex/visualizations/2026/12/27/01a2b554-0d22-7542-8fb3-504700c03685/Edition 5/Handoff/public-check/>) contain the raw samples. The home response has a canonical URL, title, organization and FAQ JSON-LD. Its initial visible HTML has a recovery heading, “We could not finish loading this page.” The web reader also surfaced that copy. This is a concrete discovery risk for readers that do not run the app. It does not establish that the rendered site is broken or that every crawler sees the same thing. The sitemap lists only `/`, `/privacy` and `/terms`.

1. **First priority — useful HTML.** Build a local release candidate with meaningful text in the initial response. Include who KLYX serves, services, Cairo/Egypt positioning, project evidence, partner status and contact paths. Use shared data to keep the initial and interactive versions consistent. Show the recovery message only on a real failure. A person with JavaScript or WebGL disabled should still be able to understand the business, read relevant case details and contact KLYX.
2. **Make evidence linkable.** Give substantial services and case studies such as vertexPS stable, directly loadable pages with real links. Preserve in-page navigation, browser history and modal deep links. Use distinct English and Arabic URLs for complete translations, accurate language and direction, self-canonicals and reciprocal hreflang. Check localized metadata after rendering. Populate the sitemap with canonical, successful public pages only. Keep legal redirects and genuine HTTP 404s. Avoid thin pages for every keyword or city.
3. **Clarify identity and corroboration.** Use verified business details, a consistent organization identity and relevant service, website and breadcrumb markup that matches visible content. Add clear client problems, implementation details and approved proof. Preserve correct partner status in both languages. Do not invent ratings, case metrics, client statements, awards, office addresses or credentials. Identify legitimate external profile improvements separately for owner review.
4. **Check search access separately from model training.** The live response includes Cloudflare-managed directives. It disallows GPTBot and has no explicit OAI-SearchBot block. The generic allow rule alone does not verify real crawler access through the CDN. Preserve owner preferences for training. Check actual search-agent access and eligible logs where available. Do not alter infrastructure or remove the source preview protections. `scripts/postbuild.mjs` uses `VITE_SITE_URL` to generate metadata, sitemap and robots rules. Inspect generated responses, including HTTP headers, instead of inferring live behavior from `public/robots.txt`.
5. **Measure first mentions honestly.** Use [the query sheet](./AI-VISIBILITY.csv) as an unmeasured starter. Freeze query wording, market and languages before a comparison. Use fresh sessions and log tool, model, search mode, date, location, answer evidence and cited URL. Test ChatGPT Search, Google AI search features, Bing/Copilot and Perplexity where available. Keep branded queries separate from non-branded recommendations. Count the first correct business recommended separately from the first linked source. Track correct mentions, own-domain citations, competitors and wrong-entity matches. Report first recommendations divided by valid non-branded recommendation responses, with counts and the number of unanswered or inaccessible runs. Record no-result responses separately. Compare repeated runs under matched conditions after an approved release and recrawl. No private change can prove a public ranking gain.

[OpenAI’s crawler guide](https://developers.openai.com/api/docs/bots) explains the separate search and training controls. [Google’s AI search guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) describes search fundamentals and useful, accessible content. [Bing’s AI Performance guide](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) explains why citation counts alone cannot establish placement. Recheck official guidance when implementing. No placement is guaranteed.

## Final handback

Provide a working local link, portable HTML, desktop and mobile motion captures, a concise change list, matched performance results, a removal inventory and rollback path. Include an SEO verification table for raw and rendered responses plus the dated AI visibility sheet. Separate local implementation, checks passed, missing evidence, and any release steps still requiring authorization. Do not publish.
