# Great Books - Tool Specification

## Overview
A curated, interactive digital catalogue of Mortimer J. Adler's reading recommendations from *How to Read a Book* (1972), categorized by era and genre with verified Project Gutenberg public domain ebook download links.

## Functional Requirements
- **Complete Adler Corpus:** Covers all 137 authors (263 curated works) from Appendix A of Mortimer J. Adler & Charles Van Doren's *How to Read a Book* (1972).
- **Dual View Modes:**
  - *Chronological Timeline:* Sequential 1–137 order grouped into 6 Historical Eras.
  - *By Genre:* Grouped by 9 Discipline Categories.
- **Search & Multi-Filter:**
  - Real-time search by author, book title, genre, era, or note.
  - Fast filter pills: All Works, Free Ebooks Only, Great Books of the Western World (`*`), Gateway to the Great Books (`**`), In Copyright.
  - Dropdowns for Era and Genre filtering with instant active count and reset.
- **Verified Public Domain Ebook Downloads:**
  - Direct links to canonical Project Gutenberg eBook pages (`https://www.gutenberg.org/ebooks/<id>`), verified against Project Gutenberg's official catalog feed (`pg_catalog.csv.gz`).
  - Format badges: ePub, Kindle, Read Online, Plain Text.
  - Public domain works not currently hosted in English on Project Gutenberg marked honestly as "Not Available on Project Gutenberg".
  - Modern titles under active copyright marked as "In Copyright · Reference Only".
- **Project Gutenberg Tribute & Donation CTA:** High-contrast header banner giving full credit to Project Gutenberg with independent non-affiliation disclaimer and direct donation link (`https://www.gutenberg.org/donate/`).
- **Zero Distraction / High Readability:** Clean, fast exploration focused strictly on Adler's curated corpus, works, and verified download destinations.
- **Hub Navigation:** Clear "← Back to Tools Hub" button with URL synchronization to `/`.

## Technical Requirements
- **Framework:** React 19 + TypeScript.
- **Styles:** Scoped CSS (`GreatBooks.css`) consuming unified design tokens from `src/styles/tokens.css`.
- **Data Bundle:** Self-contained static TypeScript data (`adlerBooksData.ts`), zero runtime backend or third-party fetching.
- **Testing:** Comprehensive companion unit tests (`GreatBooks.test.tsx` and `greatBooksHelpers.test.ts`).

## Acceptance Criteria
1. All 137 authors and 263 works from Adler's Appendix A are catalogued with accurate eras (including Old & New Testaments under Early Christian & Middle Ages) and genres.
2. Public domain works link strictly to verified English Project Gutenberg eBook URLs (206 direct links) or display "Not Available on Project Gutenberg" (33 unhosted works).
3. Modern copyrighted works (24 works) display "In Copyright · Reference Only" with no download link.
4. Tribute banner credits Project Gutenberg, states non-affiliation, and links to `https://www.gutenberg.org/donate/`.
5. Timeline/Genre view toggle, instant search, quick filter chips, dropdown filters, and empty state reset all work cleanly.
6. Hub card, direct `/greatbooks` route, `ToolErrorBoundary` wrapping, and `"← Back to Tools Hub"` navigation are verified with passing automated tests.
