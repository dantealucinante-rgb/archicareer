# ArchiCareer SEO / AEO Overhaul — Implementation Report

Scope: technical SEO (crawlability, metadata, canonicals, sitemaps, robots, status codes, structured data), programmatic SEO landing pages built from real platform data, AEO (`llms.txt`, editorial content resources), performance, and discovery on Google/Bing.
All changes preserve the existing design, branding, architecture, header, navigation, and auth/UI code paths.

Verification was done against a production build (`next build` + `next start`) with the live Supabase data.

---

## 1. Technical SEO

### 1.1 Centralized structured data — `lib/structured-data.ts`
Single source of truth for Schema.org JSON-LD builders:

- `Organization`, `WebSite` (layout + homepage), `WebPage`
- `BreadcrumbList`, `Person` / `Organization` profile entities
- `ProfilePage`, `CreativeWork` (projects), `JobPosting` (job detail)
- `FAQPage` / `CollectionPage` / `ItemList` / `List` / `ListItem` / `Question` / `Answer`
- `DiscussionForumPosting` for community posts, `Article` for editorial guides, `AboutPage`

Verified rendered JSON-LD types per page (from the served HTML):

| Page | JSON-LD types |
| --- | --- |
| `/` | Organization, WebSite, WebPage |
| `/about` | AboutPage, BreadcrumbList, Organization, WebSite |
| `/resources`, `/resources/[slug]` | CollectionPage / Article, BreadcrumbList, Organization, WebSite (+ FAQPage/Question/Answer on guides) |
| `/jobs`, landing pages | CollectionPage, ItemList, List, ListItem, BreadcrumbList, Organization, WebSite (+ FAQPage on landings with FAQs) |
| `/jobs/[id]` | JobPosting, WebPage, BreadcrumbList, Organization, WebSite |
| `/p/[slug]` | Person, ProfilePage, BreadcrumbList, Organization, WebSite |
| `/firms/[slug]` | Organization, BreadcrumbList, ImageObject, ContactPoint, ListItem |
| `/posts/[id]` | DiscussionForumPosting, WebPage, BreadcrumbList, Person, WebSite, InteractionCounter |
| Programmatic landings | CollectionPage, ItemList, FAQPage (+Question/Answer), BreadcrumbList, Organization, WebSite |

### 1.2 Metadata
Every public page sets: unique `<title>`, `description`, absolute canonical (`https://archicareer.com.ng/...`), `robots: index, follow` (googleBot index/follow settings), Open Graph (`og:title`, `og:description`, `og:url`, `og:site_name`, absolute `og:image` + alt, `og:type`), and Twitter card tags. Absolute image URLs are produced by `absoluteUrl()` in `lib/seo.ts` (verified: home `og:image` = `https://archicareer.com.ng/opengraph-image`).

### 1.3 Robots / crawl policy — `app/robots.ts`
`robots.txt` (served at `/robots.txt`):

```
User-Agent: *
Allow: /
Disallow: /api/
Disallow: /admin, /dashboard, /messages, /applications, /auth/, /login, /signup,
           /join, /reset-password, /onboarding, /profile, /settings, /portfolio,
           /firms/login, /firms/signup, /firms/onboarding, /business/, /jobs/*/edit
Host: https://archicareer.com.ng
Sitemap: https://archicareer.com.ng/sitemap.xml
```

Private/auth/dashboard/edit routes are disallowed and also carry `noindex` metadata on the pages that render (e.g. `/jobs/[id]/edit` → `noindex, nofollow`; `/applications`, `/login`, `/portfolio` → `noindex, nofollow`; `/dashboard` → `noindex`).

### 1.4 Sitemaps — `lib/sitemap.ts`, `app/sitemap.xml/route.ts`, `app/sitemap/[id]/route.ts`
- `/sitemap.xml` is a sitemap index referencing `static.xml`, `profiles-0.xml`, `jobs-0.xml`, `posts-0.xml`, `firms-0.xml`.
- `/sitemap/static.xml` (21 URLs): home, `/discover`, `/jobs`, `/feed`, `/about`, `/pricing`, `/waitlist`, `/resources`, `/privacy`, `/terms`, `/cookies`, the 3 resource guide slugs, and the 7 live landing pages.
- Data sitemaps (Supabase-backed, filtered to public/indexable content):
  - `profiles-0.xml`: 314 profile URLs
  - `jobs-0.xml`: 10 open job URLs (closed listings excluded)
  - `posts-0.xml`: 12 post URLs
  - `firms-0.xml`: 5 firm URLs
- Query filters tightened: public project lookups require `is_published` + `moderation_status = active`; project queries require `is_published`; jobs require `status = open` + `moderation_status = active`; profile/job/firm sitemaps respect `search_indexable` / `account_status = active`.
- Sitemap routes use `revalidate = 1800` to limit origin load.

### 1.5 Status codes (verified)
| URL | Status |
| --- | --- |
| `/robots.txt`, `/sitemap.xml`, `/sitemap/static.xml`, `/sitemap/profiles-0.xml`, `/llms.txt`, `/opengraph-image` | 200 |
| `/`, `/about`, `/resources`, `/jobs`, `/discover`, `/feed`, `/pricing`, `/waitlist`, `/privacy`, `/terms`, `/cookies` | 200 |
| Live landing pages (7) | 200 |
| `/p/{slug}` (valid), `/jobs/{id}` (open), `/firms/{slug}` (valid), `/posts/{id}` (valid), `/resources/{slug}` (valid) | 200 |
| `/p/does-not-exist`, `/jobs/does-not-exist`, `/firms/does-not-exist`, `/posts/does-not-exist`, `/p/{slug}/projects/{id}` (bad), `/architecture-portfolios`, `/architecture-projects-in-nigeria` | 404 |
| Closed job ids (3 in data) | 404 |

Fix applied during verification: `/jobs/[id]` for a missing or closed id returned **200** (the global 404 UI rendered, but with the route's "Opportunity not found" metadata and HTTP 200) because `app/jobs/loading.tsx` created a loading boundary above the job detail segment, which swallowed the `notFound()` status. `app/jobs/loading.tsx` was removed so that `notFound()` now correctly yields 404. The `/jobs` list still returns 200.

### 1.6 Headings / structure
- Every public page has a single `<h1>` in the right place (landing pages, profile, job, firm, post, guide, collection pages). Profile h1 contains nested elements, so the earlier regex-based check missed it; the rendered profile page has an `<h1>` for the profile name.
- Missing resources (bad slugs/ids) render the custom 404 UI (`app/not-found.tsx`).

---

## 2. Programmatic landing pages — `lib/seo-landings.ts`, `app/(seo)/[topic]/`

9 landing definitions; a landing is emitted only when the backing data has at least `MIN_LANDING_ITEMS = 3` real items (`hasEnoughLandingData`).

Live (7) with data and in sitemap/llms:

- `/architecture-jobs-in-nigeria` (open architecture jobs)
- `/architecture-internships-in-nigeria` (internships)
- `/architecture-opportunities` (all open jobs)
- `/architecture-firms-in-nigeria` (firms)
- `/architects-in-nigeria` (indexable architect profiles)
- `/architecture-students-in-nigeria` (indexable student profiles)
- `/built-environment-professionals` (all indexable profiles)

Not live (404): `/architecture-portfolios` and `/architecture-projects-in-nigeria` — there are currently **no published portfolio items** in the data, so the ≥3 threshold fails.

Each live landing has: unique title/description, canonical, `index, follow`, BreadcrumbList + CollectionPage/ItemList/FAQPage JSON-LD, h1, eyebrow, intro copy, item list (links to detail pages), FAQ section.

---

## 3. AEO

- `/llms.txt` (plain text): intro, "Main pages", "Public directories" (the 7 live landings), "Guides" (3 resources), "How ArchiCareer content is structured", "Public and private boundaries", "Organisation", "Crawling". Lists robots and sitemap URLs.
- `/resources` (index) and `/resources/[slug]` (3 original editorial guides) with `Article` JSON-LD, breadcrumbs, OG image, canonical.
- `llms.txt` includes the live landing pages automatically via `getLiveLandingDefinitions()`.

---

## 4. Performance

- `next.config.ts`: `poweredByHeader: false`; image formats AVIF + WebP.
- Deprecated `priority` props on `next/image` replaced with explicit `preload`/lazy handling in `DiscoverExperience`, `HeroRing`, `ProjectImageGallery`, `OnboardingWelcomeStep`.
- Sitemap/landing routes are dynamic (`force-dynamic`) or revalidated (1800s) to limit origin load.

---

## 5. Tests

- `npx tsc --noEmit` — passes.
- `npm test` → `node tests/rls-mock-test.js`: **12/12 security policy checks pass**. `node tests/supabase-integration.mjs`: skipped via `npm test`; with env loaded it fails at "Anonymous profile update request failed unexpectedly: permission denied for table profiles" (the anon key's role lacks that grant in this environment) — environment/data issue, not caused by these changes.
- Production build: succeeds; new routes present: `/sitemap.xml`, `/sitemap/[id]`, `/llms.txt`, `/robots.txt`, `/resources`, `/resources/[slug]`, `/[topic]`, `/discover` data routes, etc.

Pre-existing lint errors remain in `ProfileRecovery`, `ScrollReveal`, `PortfolioDocument`, `OnboardingLinksForm`, onboarding — none introduced in the SEO files.

---

## 6. Observations / limitations

1. **Duplicate URLs for some firms:** a few firm records exist in both the `profiles` (account_type `firm`) and `firms` tables (e.g. `kora-urban-practice`, `northstar-atelier`, `bala-co-studio`). They are reachable at both `/p/{slug}` and `/firms/{slug}`. This is data-driven and pre-dates this overhaul; consolidating (e.g. excluding firm profiles from `/p/{slug}` or canonicalizing) would be a data/backend decision.
2. **No published projects** in the current data, so `/architecture-portfolios` and `/architecture-projects-in-nigeria` correctly 404, and there are no `/p/{slug}/projects/{id}` URLs in sitemaps.
3. **`/applications` renders 200** for anonymous visitors (client-side auth gate), but is `Disallow` in robots.txt and `noindex` in metadata — not crawlable.
4. `app/jobs/loading.tsx` was removed (see §1.5) to make missing/closed job detail return a true 404.

## 7. Files (major)

- New: `lib/structured-data.ts`, `lib/resources.ts`, `lib/seo-landings.ts`, `app/(seo)/[topic]/{page.tsx,LandingView.tsx,seo.module.css}`, `app/resources/page.tsx`, `app/resources/[slug]/page.tsx`, `app/resources.module.css`, `app/llms.txt/route.ts`
- Rewritten/updated: `lib/sitemap.ts`, `app/robots.ts`, `app/layout.tsx`, `app/(marketing)/page.tsx`, `app/p/[slug]/page.tsx`, `app/p/[slug]/projects/[projectId]/page.tsx`, `app/jobs/page.tsx`, `app/jobs/[id]/page.tsx`, `app/jobs/[id]/edit/page.tsx`, `app/firms/layout.tsx`, `app/firms/[slug]/page.tsx`, `app/discover/page.tsx`, `app/posts/[postId]/page.tsx`, `app/(marketing)/about/page.tsx`, `lib/queries/portfolio.ts`, `lib/queries/discover.ts`, `next.config.ts`, plus CSS tweaks in `landing.module.css`, `about.module.css`
- Deleted: `app/jobs/loading.tsx` (restores 404 status for missing/closed job detail)
- Modified (pre-existing in this pass): `app/components/profile-experience/ProfilePageData.ts`, `app/p/[slug]/page.tsx`
