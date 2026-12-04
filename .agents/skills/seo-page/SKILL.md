---
name: seo-page
description: >
  Deep single-page SEO analysis covering on-page elements, content quality,
  technical meta tags, schema, images, and performance. Use when user says
  "analyze this page", "check page SEO", "single URL", "check this page",
  "page analysis", or provides a single URL for review.
user-invocable: true
argument-hint: "[url]"
license: MIT
metadata:
  author: AgriciDaniel
  version: "2.2.5"
  category: seo
---

# Single Page Analysis

## Article workflow connection

When the analyzed URL is a naklikay.ru article, preserve its slug, canonical, useful existing sections, confirmed facts, and working internal links. Feed the page analysis into the `STANDARD` or `FORECAST` brief before any article text is written. Check cannibalization against real site URLs and do not propose a new competing URL without a confirmed intent gap.

Assess headings by the [project Title and H1 rules](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md#подготовка-title-и-h1). For Naklikay the Title length guideline is 50-70 characters with spaces and natural query forms are valid. Check available rankings, impressions, CTR, and traffic queries before advising a change.

Identify substantive reader questions with missing or shallow answers by inspecting the actual text and strong competing pages. Report the specific gap and the practical explanation, example, or evidence that would close it. Apply the [project content audit](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md#аудит-содержательности-перед-публикацией) for substantive revisions. Check the [direct answer, internal links and related articles](../seo-content/references/seo-agent-stati-prognozy-instruktsii/instructions/02-instruktsiya-dlya-seo-statey-final.md#финальная-проверка-начала-и-перелинковки) against the project criteria. Respect the project's external-attribution rules.

## What to Analyze

### On-Page SEO
- Title tag: unique, uses the primary query naturally, with 50-60 characters as a generic guideline for projects without a site-specific rule
- Meta description: 150-160 characters, compelling, includes keyword
- H1: exactly one, matches page intent and uses a natural formulation
- H2-H6: logical hierarchy (no skipped levels), descriptive
- URL: short, descriptive, hyphenated, no parameters
- Internal links: sufficient, relevant anchor text, no orphan pages
- External links: to authoritative sources, reasonable count

### Content Quality
- Word count vs page type minimums (see quality-gates.md)
- Readability: Flesch Reading Ease score, grade level
- Keyword density: natural (1-3%), semantic variations present
- E-E-A-T signals: author bio, credentials, first-hand experience markers
- Content freshness: publication date, last updated date

### Technical Elements
- Canonical tag: present, self-referencing or correct
- Meta robots: index/follow unless intentionally blocked
- Open Graph: og:title, og:description, og:image, og:url
- Twitter Card: twitter:card, twitter:title, twitter:description
- Hreflang: if multi-language, correct implementation

### Schema Markup
- Detect all types (JSON-LD preferred)
- Validate required properties
- Identify missing opportunities
- Never recommend HowTo (deprecated) or FAQ for rich results (retired May 2026); existing FAQPage need not be removed, use QAPage for genuine Q&A

### Images
- Alt text: present, descriptive, includes keywords where natural
- File size: flag >200KB (warning), >500KB (critical)
- Format: recommend WebP/AVIF over JPEG/PNG
- Dimensions: width/height set for CLS prevention
- Lazy loading: report `lazy_method` per image (native | perfmatters | ewww | js-generic | none). Do not flag "not lazy-loaded" when JS lazy-loaders (Perfmatters, EWWW, lazysizes) are detected, they intentionally strip the native `loading="lazy"` attribute and use `data-src` placeholders

### Core Web Vitals (reference only, not measurable from HTML alone)
- Flag potential LCP issues (huge hero images, render-blocking resources)
- Flag potential INP issues (heavy JS, no async/defer)
- Flag potential CLS issues (missing image dimensions, injected content)

## Output

### Page Score Card
```
Overall Score: XX/100

On-Page SEO:     XX/100  ████████░░
Content Quality: XX/100  ██████████
Technical:       XX/100  ███████░░░
Schema:          XX/100  █████░░░░░
Images:          XX/100  ████████░░
```

### Issues Found
Organized from critical to low priority, with high and medium priorities in between

### Recommendations
Specific, actionable improvements with expected impact

### Schema Suggestions
Ready-to-use JSON-LD code for detected opportunities

## DataForSEO Integration (Optional)

If DataForSEO MCP tools are available, use `serp_organic_live_advanced` for real SERP positions and `backlinks_summary` for backlink data and spam scores.

## Error Handling

| Scenario | Action |
|----------|--------|
| URL unreachable (DNS failure, connection refused) | Report the error clearly. Do not guess page content. Suggest the user verify the URL and try again. |
| Page requires authentication (401/403) | Report that the page is behind authentication. Suggest the user provide the rendered HTML directly or a publicly accessible URL. |
| JavaScript-rendered content (empty body in HTML) | Note that key content may be rendered client-side. Analyze the available HTML and flag that results may be incomplete. Suggest using a browser-rendered snapshot if available. |
