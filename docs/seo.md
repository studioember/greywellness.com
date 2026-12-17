# SEO and answer-engine review

## Maintaining bilingual structured data

- The homepage and therapist profiles share the same person identifier as Mónica’s blog bylines and the founder on each service. Update the profile details in `_includes/macros/practice.njk` and the corresponding biography when credentials change.
- Consultation and referral contact points use `_data/site.json` for phone and email and `_data/referrals.json` for the referral fax and instructions. Only the consultation contact point lists email.
- Edit session prices and durations once in `_data/rates.json`. Both visible tables and their USD offers use those records. The localized `paymentPolicy` entries also supply the homepage, FAQ, referral guide, rates page and AI context files. Keep the policy aligned with informed consent in both languages. Direct readers to confirm participation and active coverage with the practice. Verification of benefits does not guarantee payment.
- Sleep treatment names and descriptions live in `_data/i18n/`. Anxiety and trauma use each page’s `therapy_name` for its treatment heading and medical page markup.
- Breadcrumbs follow localized routes. Blog articles link through their own category archive. The locale homepages and non-indexable pages omit the trail.

Run `yarn build` to verify the generated profiles, contacts, fees, treatment links, and breadcrumbs along with the existing sitemap and form checks.

## Service area guides

The English and Spanish directories at `/en/locations/` and `/es/locations/` use `_data/locations.json`. Each community has one guide per language, including a distinct question, an explanation, an outside resource and a way to request a consultation directly. The place in `spatialCoverage` describes the page. The service retains the practice’s full virtual coverage. Never add a street address or local business listing for a virtual service area.

### How the first communities were selected

Using the [2020–2024 Census ACS five-year files](https://www.census.gov/programs-surveys/acs/data/summary-file.2024.html), join population (B01003) and median household income (B19013) by GEO_ID for Census places (summary level 160). Within each state, take the three highest estimates among places with at least 15,000 residents. This editorial cutoff balances reach and income. The estimates have sampling error and cannot measure search demand or an individual's ability to pay.

| State | Selected places and estimated median household income in 2024 dollars |
| --- | --- |
| Maryland | Potomac $236,675, Bethesda $192,237, North Potomac $186,514 |
| Virginia | Great Falls, McLean and Wolf Trap all at the $250,000+ reporting ceiling |
| Florida | Pinecrest $206,417, Parkland $198,669, Lake Butler (Orange County) $182,500 |

Travilah, Maryland also reaches the reporting ceiling but has fewer than 15,000 residents. Germantown addresses the specific sleep therapy search that prompted the review. Washington, DC has one citywide page covering cross-border visits, including a Northwest DC example.

### When to expand

After deployment, inspect both languages of a sample of guides in Search Console. Check indexing and Google's chosen canonical. Compare non-brand queries, impressions and clicks for the directories, guides and original treatment pages over comparable periods. Check whether new queries bring additional visits or simply shift clicks between pages.

Expand only if local questions warrant a separate, useful answer. Review resource links and both translations. Keep overlapping topics on the same page and avoid city-by-service combinations or pages that differ only in a place name. See [Google's doorway abuse guidance](https://developers.google.com/search/docs/essentials/spam-policies#doorway-abuse). The build checks for repeated copy, but editorial review is still necessary.

## Earlier review

Reviewed October 30, 2026. This is a source and generated-output audit, not a measurement of search rankings or AI citations.

## Changes in this PR

- Added Washington, DC to English and Spanish homepages, service pages, biography, contact, rates, landing pages, blog consultation copy, FAQ, and AI context files. The client must be physically located in Maryland, Virginia, or DC for sessions. Insurance remains Maryland-only; Virginia and DC are self-pay.
- Centralized structured service areas in `_data/site.json`; DC uses `AdministrativeArea`, not `State`. Kept the practice as `MedicalOrganization` without implying an in-person business location. Removed organization homepages that were incorrectly used as identity (`sameAs`) links.
- Fixed category hreflang links that previously mixed unrelated categories and repeated language codes. Explicitly paired the two translated article URLs with different slugs. Navigation, HTML metadata, and sitemap now share the route mapping.
- Included all paginated category archives and indexable insomnia landing pages in the sitemap; landing pages now have language alternate links.
- Removed hard-coded 1200×630 social-image dimensions, which were incorrectly applied to different image sizes.
- Added missing group-page headings. The Spanish group detail page is an untranslated placeholder: it now has `noindex`, is excluded from the sitemap, and is not advertised as an English-page translation.
- Replaced independently maintained AI clinical assertions and fee lists with concise practice facts, official links, and FAQ answers generated from the same data as the public FAQ. This removes unsupported numerical success claims from those context files.
- Added `yarn test:seo` to the production build.

## Verification

`yarn test:seo` checks generated content pages for canonical URLs, nonempty titles/descriptions, one H1, Open Graph URLs/images, parseable JSON-LD, DC in all service-area schemas, local navigation/image targets, unique and reciprocal language links, exact sitemap coverage, sitemap/head alternate agreement, known translated route pairs, robots sitemap reference, and AI context links. It also verifies blog links, directory coverage, service area content, consultation forms and payment wording. Run after a clean production build to avoid testing obsolete generated files.

The existing `yarn test:forms` can also run with `FORMS_STRICT=1` to verify live Google Form schemas without submitting data. The deployment workflow already builds Eleventy and runs the build checks before upload.

## Follow-up outside this PR

- After merging/deploying, inspect representative English/Spanish URLs and the sitemap in Google Search Console. Indexing status, canonical selection, rich-result eligibility, search traffic, and Core Web Vitals require live tools/data; they are not established by these checks.
- Review the closed April 2026 group page before reusing it: its description says six weeks while its session metadata says eight. Translate the Spanish page fully before removing `noindex` and enabling its language pairing.
- A clinical editorial review of existing articles/service copy remains separate. Some older consultation copy promises outcomes too strongly. This PR changes geographic availability there, without rewriting approved clinical articles or certifying every medical claim.
- Keep actual directory profiles consistent with DC licensure and Maryland-only insurance. No directory profiles or external listings were changed.
- For new translated slugs, update `translatedRoutes` in `eleventy.config.js` and the semantic-pair assertions in `scripts/verify-seo.mjs`.

## Search and answer-engine guidance

Clear public answers, crawlable pages, accurate practice facts, and structured data matching visible content are the foundation. `llms.txt` is an optional context resource; it does not guarantee indexing or AI citations. Google states that its AI search features use ordinary SEO foundations and do not require special AI markup or files.

Sources:
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: Tell Google about localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
