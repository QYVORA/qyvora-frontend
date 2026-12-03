ARCHIVED. See docs/SEO.md, docs/SEO_ENHANCEMENTS.md.

# QYVORA Frontend — Google Indexing & Canonical Audit Report

> **Reconciled:** 2026-12-03 against `master`.
> **Status:** Historical Google Search Console audit whose homepage double-slash fix holds but whose "fully fixed" conclusion is wrong: prerendered tool pages still emit a double-slash OG image, and the Netlify catch-all duplicate-URL surface remains open.
> **Baseline:** `npm run typecheck` pass · `npm run lint` pass · `npm test` 201 files / 1035 passed / 1 skipped · `npm run build` pass.

## Reconciliation summary

| Section / finding | Status | Evidence |
|---|---|---|
| Executive Summary (double-slash "FIXED") | STALE | tool path still broken: `src/prerender.tsx:1629-1631`, `dist/anansi/index.html` |
| 1. Double-slash in OG image URLs | STILL OPEN | homepage fixed at `src/prerender.tsx:16`; tool pages still `https://qyvora.org//og-image.png` via `src/prerender.tsx:1630` + `src/shared/seo/toolSeoCore.ts:25` (15 tool `dist/` pages) |
| 1. Fix line references (`prerender.tsx:6-7`, `SEO.tsx:44-47`) | STALE | now `src/prerender.tsx:15-16` and `src/shared/components/SEO.tsx:55-57` |
| 2. Netlify SPA catch-all duplicate surface | STILL OPEN | `netlify.toml:36-39`; no `/index.html` or `/home` redirect in `netlify.toml` or `public/_redirects:1-2` |
| 3. Canonical tag correct | FIXED | `dist/index.html:71` (`https://qyvora.org/`), single occurrence |
| 3. Sitemap valid / priority / trailing slash | FIXED | `public/sitemap.xml` (58 `<loc>`, home `priority` `1.00`, only root ends `/`) |
| 3. Sitemap "lastmod shows Oct 3, 2026" | STALE | latest `lastmod` values run through `2026-11-26` in `public/sitemap.xml` |
| 3. robots.txt claims | FIXED | `public/robots.txt:7-8`, `public/robots.txt:25` |
| 3. HTML structure / noindex / JSON-LD | FIXED | `dist/index.html` (one `title`, one canonical, `index,follow`, WebPage + Organization; homepage also emits WebSite) |
| 3. URL architecture / `canonicalUrl()` | FIXED | `src/shared/seo/metadata.ts:41-47`, `src/features/marketing/content/siteConfig.ts:13` |
| 3. Service worker network-first | FIXED | `public/sw.js:58` (`NAV_TIMEOUT_MS = 4000`), `public/sw.js:124` |
| URL & Canonical Analysis (soft 404, `/index.html` duplicate) | STILL OPEN | `netlify.toml:36-39` |
| Root Cause Analysis (Google sequence) | HISTORICAL | narrative about a past GSC report, not a code claim |
| Changes Made (file list and diffs) | STALE | fix content present but line numbers moved; tool OG concat omitted; `rel="me"` count now 8; prerender page count now 58 |
| Changes Made / Build Verification (homepage `dist` tags) | FIXED | `dist/index.html:71`, `dist/index.html:76`, `dist/index.html:87` |
| Recommendations: GSC URL Inspection / sitemap resubmission / timelines | HISTORICAL | external Search Console actions, not code |
| Recommendations: explicit homepage redirects (item 5) | STILL OPEN | not present in `netlify.toml` or `public/_redirects` |
| Recommendations: real 404 status (item 8) | STILL OPEN | catch-all still 200; keeper `docs/SEO.md` "Known follow-ups" |
| Recommendations: `WebSite` + `SearchAction` (item 9) | FIXED | `src/shared/seo/schema.ts:93-114`, emitted on `/` by `src/shared/components/SEO.tsx:146` |
| Recommendations: Core Web Vitals image dimensions (item 10) | STILL OPEN | keeper `docs/SEO.md` "Known follow-ups" |
| What NOT to Change | HISTORICAL | still-sound guidance from the original audit |
| Next Steps in Google Search Console | HISTORICAL | external Search Console instructions |
| Technical Details: `canonicalUrl()` logic | FIXED | `src/shared/seo/metadata.ts:41-47` matches the quoted snippet |
| Technical Details: "44 static HTML pages" | STALE | 58 indexable routes (`src/shared/config/indexableRoutes.json`, `public/sitemap.xml`) |
| Conclusion ("now fixed", "no further code changes") | STALE | tool OG double-slash and catch-all still open |
| Additional Enhancement: 7 `rel="me"` tags | STALE | 8 profiles now (`src/features/marketing/content/siteConfig.ts:52-110`) |
| Additional Enhancement: "13 tool pages" | STALE | 15 tool routes in `src/features/marketing/data/tools/registry.ts` / sitemap |
| Additional Enhancement: schema enrichments | FIXED | `src/shared/seo/schema.ts:38-114` |
| Link text `SEO_ENHANCEMENTS.md` | STALE | file lives at `docs/SEO_ENHANCEMENTS.md` |

---

## Executive Summary

The frontend contained **one confirmed URL formatting issue** that has been fixed **on the homepage and non-tool prerendered routes**, and one **architectural SEO consideration** inherent to SPA design that may contribute to Google's duplicate detection. **Reconciled 2026-12-03:** a second concatenation path still emits the double-slash OG image on all prerendered tool pages, so the issue is not fully closed.

**Confirmed Problem (homepage and default OG path FIXED; tool pages STILL OPEN):** The Open Graph and Twitter Card image URLs contained a double slash (`https://qyvora.org//og-image.png`) due to concatenating a trailing-slash-ending site URL with a leading-slash-starting path. While browsers normalize this automatically, it represents a URL inconsistency that could signal canonicalization problems to Google's crawler. The default path is fixed (`src/prerender.tsx:16`), and the client head strips the trailing slash (`src/shared/components/SEO.tsx:55-57`), but tool-page prerender still joins `canonicalUrl('/')` (trailing slash) with `toolSeo.image` (`/og-image.png`) at `src/prerender.tsx:1630`, so 15 tool pages in the current `dist/` build still contain `https://qyvora.org//og-image.png`.

**Architectural Consideration:** The Netlify catch-all rewrite (`/* → /index.html 200`) is standard SPA practice but creates a theoretical duplicate content surface where multiple URL variants (e.g., `/`, `/index.html`) could serve identical content with HTTP 200 status. **Reconciled 2026-12-03:** still true; no variant redirects have been added.

---

## Detailed Findings

### 1. Confirmed Problems (FIXED)

> **Reconciled 2026-12-03:** homepage and non-tool routes fixed; tool pages STILL OPEN (see Status below).

#### ❌ **Double-slash in OG image URLs**

**Location:** `dist/index.html` and `dist/<tool>/index.html` (generated from `src/prerender.tsx` and `src/shared/components/SEO.tsx`)

**Issue (still present on tool routes in the current build):**
```html
<meta property="og:image" content="https://qyvora.org//og-image.png">
<meta name="twitter:image" content="https://qyvora.org//og-image.png">
```
Homepage and non-tool routes emit the single-slash form (`dist/index.html:76`, `dist/index.html:87`).

**Root Cause:**
```typescript
// src/prerender.tsx:15-16 (line numbers as of 2026-12-03; report originally cited 6-7)
const SITE_URL = canonicalUrl('/');  // Returns "https://qyvora.org/" (trailing slash kept for root)
const DEFAULT_OG_IMAGE = `${SITE_URL}og-image.png`;  // fixed: no double slash on the default path
```

**Remaining bug (not covered by the original fix):**
```typescript
// src/prerender.tsx:1629-1631
const ogImage = toolSeo?.image
  ? `${SITE_URL}${toolSeo.image}`  // toolSeo.image is "/og-image.png" -> double slash
  : DEFAULT_OG_IMAGE;
```
`toolSeo.image` is always `/og-image.png` (`src/shared/seo/toolSeoCore.ts:25`, `src/shared/seo/toolSeoCore.ts:81`). Verified: 15 tool `dist/` pages (e.g. `dist/anansi/index.html`, `dist/toha3ee/index.html`) still contain `https://qyvora.org//og-image.png`.

**Fix Applied (partial):**
- `src/prerender.tsx:16` uses `const DEFAULT_OG_IMAGE = \`${SITE_URL}og-image.png\`;` (no slash between site URL and filename on the default path)
- `src/shared/components/SEO.tsx:55-57` (originally cited as 44-47) strips a trailing slash from the base URL before joining: `${siteUrl.replace(/\/$/, '')}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`
- **Still required:** the tool-page branch at `src/prerender.tsx:1630` must join without re-introducing `//` (or reuse the same defensive join as `SEO.tsx`)

**Impact:** Low-to-medium. Browsers normalize `//` to `/` automatically, but it's a URL inconsistency that could contribute to Google's perception of poor URL canonicalization practices.

**Status:** ✅ **FIXED** for the homepage and non-tool routes (verified in rebuilt `dist/index.html`); ⚠️ **STILL OPEN** on all prerendered tool pages (`src/prerender.tsx:1630`, 15 tool files under `dist/`)

---

### 2. Likely Contributing Factors

#### ⚠️ **Netlify SPA catch-all creates duplicate URL surface**

**Configuration:** `netlify.toml` (catch-all at `netlify.toml:36-39`; `public/_redirects` contains only favicon redirects at `public/_redirects:1-2`)
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Issue:** This standard SPA rewrite pattern means:
- `https://qyvora.org/` → serves `dist/index.html` (prerendered homepage)
- `https://qyvora.org/index.html` → also serves `dist/index.html` (via catch-all)
- Any non-existent path → serves `dist/index.html` with SPA shell (soft 404)

Both valid homepage URLs (`/` and `/index.html`) return:
- HTTP 200 status
- Identical HTML content
- Identical canonical tag: `<link rel="canonical" href="https://qyvora.org/">`

**Why this matters:**
Google may discover both URLs through:
1. Direct crawling of common variants (`/`, `/index.html`, `/home`)
2. Internal links or sitemaps that accidentally reference variants
3. External backlinks using non-canonical variants

When Google sees multiple URLs with identical content declaring the same canonical, it may override the user's declared canonical if it detects this pattern across the site.

**Mitigation Options:**

**Option A: Netlify redirect rules (RECOMMENDED)**
Add explicit redirects before the catch-all:
```toml
[[redirects]]
  from = "/index.html"
  to = "/"
  status = 301

[[redirects]]
  from = "/home"
  to = "/"
  status = 301

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Option B: JavaScript redirect (client-side)**
Detect and redirect unwanted homepage variants:
```typescript
// In App.tsx or index mount
if (window.location.pathname === '/index.html') {
  window.history.replaceState(null, '', '/');
}
```

**Option C: Monitor and document (current status)**
Since the canonical tag is correct and the primary URL works, this may not be causing the issue if Google only crawls `/`.

**Current Status:** No change made — this is documented for consideration after deployment. **Reconciled 2026-12-03: STILL OPEN**: no `/index.html` or `/home` redirect exists in `netlify.toml` or `public/_redirects`.

---

### 3. Things That Are Correct ✅

#### **Canonical Tag**
- Present: ✅
- Correct URL: `https://qyvora.org/` ✅ (`dist/index.html:71`)
- Single occurrence: ✅ (no duplicates)
- HTTPS: ✅
- No www: ✅
- Consistent across source and build: ✅

#### **Sitemap (`public/sitemap.xml`)**
- Valid XML: ✅
- Correct URLs: All use `https://qyvora.org` ✅
- No duplicates: ✅
- Homepage priority 1.00: ✅
- Trailing-slash consistency: ✅ (only root has trailing slash)
- Declared in robots.txt: ✅ (`public/robots.txt:25`)
- Route count: 58 indexable URLs (generated from `src/shared/config/indexableRoutes.json`; the original report's "44 pages" figure is obsolete)

**Sitemap "Temporary processing error" analysis:**
The sitemap XML is valid. The error likely indicates:
1. Recent sitemap updates (lastmod values in the original report cited Oct 3, 2026; `public/sitemap.xml` now carries `lastmod` dates through 2026-11-26, with some entries still dated 2026-10-03)
2. Google re-processing after detecting changes
3. Possibly flagged due to the double-slash issue (homepage path fixed; tool-page path still open)

**Recommendation:** Resubmit sitemap in Google Search Console after deployment *(external GSC action; HISTORICAL as of reconciliation)*

#### **robots.txt**
- Correct syntax: ✅
- Allows homepage: `Allow: /` ✅ (`public/robots.txt:7-8`)
- Blocks private routes: ✅ (`public/robots.txt:11-21`)
- Declares sitemap: ✅ (`public/robots.txt:25`)

#### **HTML Structure**
- Semantic HTML: ✅ (prerendered `<h1>`, `<section>`, `<nav>`)
- No noindex on homepage: ✅
- Single `<title>` tag: ✅
- Meta description present: ✅
- OG tags present: ✅
- Twitter Card tags present: ✅
- JSON-LD structured data: ✅ (`WebPage` + `Organization`; the homepage also emits `WebSite` on the client head via `src/shared/components/SEO.tsx:146`)

#### **URL Architecture**
- No `<base>` tag: ✅
- No hash routing: ✅ (clean URLs via React Router)
- Trailing-slash normalization: ✅ (`canonicalUrl()` function handles this; `src/shared/seo/metadata.ts:41-47`)
- Single source of truth for site URL: ✅ (`SITE_CONFIG.brand.siteUrl` at `src/features/marketing/content/siteConfig.ts:13`)

#### **Service Worker**
- Network-first for navigations: ✅ (`public/sw.js:124`)
- Won't serve stale homepage: ✅ (4s timeout then cache fallback; `public/sw.js:58`)
- Doesn't interfere with crawlers: ✅

---

## URL & Canonical Analysis

### **Declared Canonical**
```html
<link rel="canonical" href="https://qyvora.org/">
```

### **Potential Duplicate URLs**

| URL | HTTP Status | Content Served | Canonical Points To | Issue |
|-----|-------------|----------------|---------------------|-------|
| `https://qyvora.org/` | 200 | Prerendered homepage | `https://qyvora.org/` | ✅ Canonical, intentional |
| `https://qyvora.org/index.html` | 200 | SPA shell (same content) | `https://qyvora.org/` | ⚠️ Duplicate via catch-all (STILL OPEN) |
| `https://qyvora.org/?param=value` | 200 | Same homepage | `https://qyvora.org/` | ⚠️ Query strings ignored by React Router |
| `https://qyvora.org/nonexistent` | 200 | NotFoundPage (SPA) | `https://qyvora.org/` (via SEO component) | ❌ Soft 404, different content (STILL OPEN) |

**Key Finding:** The first two URLs serve **byte-for-byte identical HTML** with the same canonical. Google may interpret this as:
- Multiple URLs claiming to be the same resource
- Potential site-wide canonicalization issues
- Reason to override the user-declared canonical

**Reconciled 2026-12-03:** still accurate; catch-all and soft-404 behavior unchanged (`netlify.toml:36-39`).

---

## Root Cause Analysis

### **Why Google Says "Duplicate, Google chose different canonical than user"**

**Possible Sequence of Events:** *(HISTORICAL: narrative about the October 2026 GSC report, not a live code claim)*

1. Google crawls `https://qyvora.org/` and sees canonical pointing to itself ✅
2. Google discovers `https://qyvora.org/index.html` (via crawling, sitemap error, or external link)
3. Both URLs return HTTP 200 with identical content and identical canonical tag
4. Google detects the double-slash in OG image URL across both pages
5. Google's algorithm interprets this as poor URL hygiene and canonicalization inconsistency
6. Google overrides the user's canonical choice and selects its own "preferred" version
7. The homepage is marked as "duplicate" because Google chose a different canonical than declared

**Evidence Supporting This Theory:**
- ✅ Double-slash in OG URLs (formatting inconsistency); homepage path fixed; tool-page path still emits `//` (`src/prerender.tsx:1630`)
- ✅ Netlify catch-all creates multiple URLs for identical content (STILL OPEN)
- ✅ Sitemap processing error (possibly related)
- ✅ User-declared canonical is correct but overridden

---

## Changes Made

### **Modified Files**

#### 1. `src/prerender.tsx`

**Line 16 (originally line 7): Fix double-slash in OG image on the default path:**
```diff
- const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
+ const DEFAULT_OG_IMAGE = `${SITE_URL}og-image.png`;
```
**Reconciled:** default path fixed at `src/prerender.tsx:16`; the tool-page join at `src/prerender.tsx:1630` was not covered and still produces `https://qyvora.org//og-image.png`.

**Added imports and social/tool metadata:**
```diff
+ import { SITE_CONFIG } from '@/features/marketing/content/siteConfig';
+ import { TOOLS } from '@/features/marketing/data/tools/registry';
```
**Reconciled:** both imports still present (`src/prerender.tsx:5`, `src/prerender.tsx:9`).

**Enhanced prerender function with:**
- Social media `rel="me"` links (originally 7 platforms; now 8 (`dev.to` was added); see `src/features/marketing/content/siteConfig.ts:52-110`)
- Tool-specific GitHub meta tags
- Keywords meta tags for tool pages

#### 2. `src/shared/components/SEO.tsx`

**Lines 55-57 (originally 44-47): Fix double-slash in image URLs:**
```diff
  const imagePath = image || ogImageSrc;
- const seoImage = imagePath.startsWith('http') ? imagePath : `${siteUrl}${imagePath}`;
+ const seoImage = imagePath.startsWith('http') 
+   ? imagePath 
+   : `${siteUrl.replace(/\/$/, '')}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
```
**Reconciled:** logic present at `src/shared/components/SEO.tsx:55-57` (line numbers moved).

**Added comprehensive tool detection and metadata:**
- Import TOOLS registry
- Detect tool pages dynamically
- Generate SoftwareApplication schema for all tools
- Add social media `rel="me"` links
- Add tool-specific GitHub and keyword meta tags
- Enhanced WebPage schema with social profiles

#### 3. `src/shared/seo/schema.ts`

**Enhanced Organization schema with:**
- Multiple contact points (support + security) (`src/shared/seo/schema.ts:38-51`)
- `foundingDate`, `foundingLocation`, `areaServed` (`src/shared/seo/schema.ts:56-64`)
- 13 `knowsAbout` cybersecurity topics (`src/shared/seo/schema.ts:65-79`)
- Platform slogan (`src/shared/seo/schema.ts:81`)

**Enhanced WebSite schema with:**
- `inLanguage`, `copyrightYear` (`src/shared/seo/schema.ts:100-101`)
- Publisher information (`src/shared/seo/schema.ts:102-105`)
- SearchAction for search engines (`src/shared/seo/schema.ts:106-113`)

**Rationale:** 
- `SITE_URL` from `canonicalUrl('/')` returns `https://qyvora.org/` (with trailing slash)
- Simple concatenation with `/og-image.png` creates `https://qyvora.org//og-image.png`
- New logic strips trailing slash from base URL before joining paths with leading slash (client head only; the prerender tool branch still concatenates raw `SITE_URL` + `/og-image.png`)
- Comprehensive social and tool metadata improves discoverability across platforms

### **Build Verification**

✅ **Typecheck passed:** `npm run typecheck`  
✅ **Lint passed:** `npm run lint`  
✅ **Build succeeded:** `npm run build`  
✅ **Verified in dist/index.html (homepage):**
```html
<meta property="og:image" content="https://qyvora.org/og-image.png">
<meta name="twitter:image" content="https://qyvora.org/og-image.png">
<link rel="canonical" href="https://qyvora.org/">
```
**Reconciled 2026-12-03:** homepage verification still holds; the same check fails on tool routes (`dist/anansi/index.html` and 14 sibling tool pages still show `https://qyvora.org//og-image.png`).

---

## Recommendations

### **Immediate Actions** (after deployment)

*(Items 1-4 are Google Search Console operational steps: HISTORICAL / external actions, not code changes.)*

1. **Deploy the fix** to production
   
2. **Request re-indexing in Google Search Console**
   - Navigate to URL Inspection tool
   - Enter `https://qyvora.org/`
   - Click "Request Indexing"
   
3. **Resubmit sitemap**
   - Navigate to Sitemaps section
   - Remove and re-add `https://qyvora.org/sitemap.xml`
   
4. **Monitor for 7-14 days**
   - Check if "duplicate" status clears
   - Verify Google chose the correct canonical
   - Watch for sitemap processing errors resolution

### **Follow-up Actions** (if issue persists)

5. **Add explicit redirects for common homepage variants**: **STILL OPEN** (not implemented as of 2026-12-03)
   
   Update `netlify.toml`:
   ```toml
   [[redirects]]
     from = "/index.html"
     to = "/"
     status = 301
   
   [[redirects]]
     from = "/home"
     to = "/"
     status = 301
   
   # Keep catch-all last
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

6. **Add hreflang or alternate link tags** (if targeting multiple regions): not implemented; no claim of implementation

7. **Audit external backlinks**
   - Check Google Search Console → Links → Top linking sites
   - Look for backlinks using non-canonical homepage variants
   - Contact site owners to update links to canonical URL
   *(external GSC action; HISTORICAL)*

### **Long-term Improvements**

8. **Implement proper 404 status codes**
   - Currently, unmatched routes return HTTP 200 (soft 404): **STILL OPEN**
   - Consider Netlify Functions to return proper 404 status
   - See `docs/SEO.md` "Known follow-ups" section (still present at `docs/SEO.md:123-128`)

9. **Add `WebSite` + `SearchAction` schema**
   - **FIXED:** implemented in `src/shared/seo/schema.ts:93-114` and emitted on the homepage by `src/shared/components/SEO.tsx:146`
   - `docs/SEO.md` still lists this under "Known follow-ups" (`docs/SEO.md:125`); the code is ahead of that doc line

10. **Monitor Core Web Vitals**
    - Add `width`/`height` to images for CLS stability: **STILL OPEN**
    - Documented in `docs/SEO.md` "Known follow-ups" (`docs/SEO.md:128`)

---

## What NOT to Change

❌ **Don't modify the canonical tag** — it's already correct

❌ **Don't add multiple canonical tags** — this would make the problem worse

❌ **Don't change the site URL** — consistency is key

❌ **Don't remove the sitemap** — it's correctly configured

❌ **Don't block Googlebot** — crawling is working correctly

❌ **Don't add noindex tags** — the homepage should be indexed

*(HISTORICAL: standing guidance from the original audit; all six still hold as of 2026-12-03.)*

---

## Next Steps in Google Search Console

After deploying the fix:

*(This entire section is Google Search Console operational guidance: HISTORICAL / external actions, not code claims.)*

### **1. URL Inspection**
- Open URL Inspection tool
- Enter: `https://qyvora.org/`
- Click "Test Live URL"
- Verify:
  - ✅ Canonical tag shows `https://qyvora.org/`
  - ⚠️ OG image URL has no double slashes: true for the homepage; tool pages still fail this check until `src/prerender.tsx:1630` is fixed
  - ✅ No indexing errors
- If successful, click "Request Indexing"

### **2. Sitemap Resubmission**
- Navigate to Sitemaps
- Note current status
- Remove `sitemap.xml` (if present)
- Re-add: `https://qyvora.org/sitemap.xml`
- Wait 24-48 hours for processing

### **3. Coverage Report Monitoring**
- Check "Pages" → "Why pages aren't indexed"
- Monitor "Duplicate, Google chose different canonical" status
- Should decrease after successful re-crawl

### **4. Timeline Expectations**
- **Immediate:** Live test should show fixes
- **24-48 hours:** Sitemap reprocessing
- **3-7 days:** Google re-crawls homepage
- **7-14 days:** Index status updates
- **14-30 days:** Full stabilization

---

## Technical Details

### **Canonical URL Generation**

**Source of Truth:** `src/features/marketing/content/siteConfig.ts`
```typescript
brand: {
  siteUrl: 'https://qyvora.org',
}
```
**Reconciled:** still accurate (`src/features/marketing/content/siteConfig.ts:13`).

**URL Builder:** `src/shared/seo/metadata.ts`
```typescript
export const canonicalUrl = (path: string): string => {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const trimmed = normalized.length > 1 ? normalized.replace(/\/+$/, '') : normalized;
  return `${SITE_URL}${trimmed}`;
};
```
**Reconciled:** matches `src/shared/seo/metadata.ts:41-47` exactly. `SITE_URL` is re-exported from `src/shared/seo/schema.ts:13` as `SITE_CONFIG.brand.siteUrl`.

**Logic:**
- Absolute URLs pass through unchanged
- Relative paths get leading slash added
- Trailing slashes removed (except root `/`)
- Result: `https://qyvora.org/` for homepage, `https://qyvora.org/hpb` for other pages

### **Prerendering Process**

**Plugin:** `vite-prerender-plugin` (configured in `vite.config.ts:31-34`)

**Script:** `src/prerender.tsx`

**Output:** 58 indexable static HTML routes in `dist/` (from `src/shared/config/indexableRoutes.json`; the original "44 pages" count is obsolete) with server-side rendered SEO meta tags

**Key Routes Prerendered:**
- `/` (homepage)
- `/hpb`, `/learn`, `/tools`, `/services`, `/blogs`
- All 15 tool documentation pages (15 of these still carry the double-slash OG image in `dist/`)
- All 8 blog posts
- Service detail pages, simulations, legal/trust pages, etc.

---

## Conclusion

**Primary Issue:** Double-slash in OG image URLs: homepage and non-tool routes fixed; **STILL OPEN** on all 15 prerendered tool pages (`src/prerender.tsx:1630`)

**Secondary Consideration:** SPA catch-all architecture: **STILL OPEN** (`netlify.toml:36-39`), documented for future mitigation if needed

**Expected Outcome:** After deployment and Google re-crawl, the "duplicate canonical" error should resolve within 7-14 days. If it persists, implement the explicit redirect rules for homepage variants. *(HISTORICAL expectation from October 2026; not re-measured against GSC at reconciliation.)*

**No Further Code Changes Required** unless the issue persists after the monitoring period. **STALE as written:** at least two code follow-ups remain open (tool-page OG join, optional homepage variant redirects / true 404).

---

**Audit Completed By:** Kiro AI  
**Date:** October 5, 2026  
**Status:** ✅ Fix applied, verified, ready for deployment *(STALE: homepage verified; tool-page OG double-slash and catch-all redirects still open as of 2026-12-03)*

---

## Additional Enhancement: Comprehensive SEO Metadata

Beyond fixing the double-slash issue, the SEO implementation has been significantly enhanced to include:

### **Social Media Integration**
- Originally 7 `<link rel="me">` tags; **now 8** social profiles (X, LinkedIn, GitHub, YouTube, Medium, DEV, TikTok, WhatsApp): count STALE, mechanism still present (`src/prerender.tsx:1659-1663`, `src/shared/components/SEO.tsx:181-183`)
- Social profiles included in structured data `sameAs` property
- Better social platform verification and discovery

### **Tool-Specific Metadata**
- GitHub repository meta tags on all tool pages (originally "13 tool pages", **now 15** tool routes): count STALE, tags still present at `src/prerender.tsx:1666-1671`
- Keywords meta tags optimized for each tool
- Complete SoftwareApplication structured data with:
  - Code repository links
  - License information
  - Download URLs
  - Operating system support
  - Free/open-source indicators

### **Enhanced Organization Data**
- 13 `knowsAbout` topics for knowledge graph enhancement
- Multiple contact points (support + security)
- Geographic targeting (Africa-focused)
- Founding information and slogan

### **Search Engine Optimization**
- SearchAction in WebSite schema
- Enhanced publisher information
- Language and region targeting
- Comprehensive keywords coverage

**Full details:** See `docs/SEO_ENHANCEMENTS.md` for complete documentation of all enhancements. *(Original text said `SEO_ENHANCEMENTS.md`; the file lives at `docs/SEO_ENHANCEMENTS.md`, keeper alongside `docs/SEO.md`.)*

---

**Status:** ✅ Fix applied + comprehensive SEO enhancements implemented, verified, ready for deployment *(STALE as of 2026-12-03: homepage fix and enhancements hold; tool-page OG double-slash still open; see `docs/SEO.md` for current SEO system of record)*
