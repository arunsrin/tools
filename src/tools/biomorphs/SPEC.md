# Biomorphs (Moved) - Modular Tool Specification

## 1. Overview
The embedded Biomorphs prototype in Tools Hub has been deprecated and replaced with a lightweight placeholder page pointing to the standalone full-fledged implementation at [https://biomorphs.arunsr.in/](https://biomorphs.arunsr.in/) and its source repository at [https://github.com/arunsrin/biomorphs](https://github.com/arunsrin/biomorphs).

## 2. Functional Requirements
- **Deprecation Placeholder**: Clearly informs visitors that the older embedded tool has moved to its standalone site.
- **External Links**:
  - Primary link to the live standalone app: `https://biomorphs.arunsr.in/` (`target="_blank"`, `rel="noopener noreferrer"`).
  - Secondary link to the GitHub repository: `https://github.com/arunsrin/biomorphs` (`target="_blank"`, `rel="noopener noreferrer"`).
- **Hub Navigation**: Uses shared `ToolHeader` (`"← Back to Tools Hub"` calling `onBack()`).
- **Document Title**: Updates `document.title` via `useDocumentTitle` and restores the previous title on unmount.

## 3. Acceptance Criteria
- **Legacy Code Removed**: All old engine, persistence, ecosystem, and subcomponent files are removed from `src/tools/biomorphs/`.
- **Route Preserved**: `/biomorphs` remains registered in `src/routes.ts`, `src/App.tsx`, and `src/App.test.tsx` so existing links continue to land on the placeholder cleanly.
- **Links & Security Attributes**: Both external links point to exact HTTPS URLs with `target="_blank"` and `rel="noopener noreferrer"`.
- **Theme & Mobile Scaling**: Consumes `src/styles/tokens.css` (Forest Sage `#131815` / `#d2dad4` / `#8fb99e` and `Fira Sans`), prefixes classes (`.biomorphs-*`), and stacks buttons cleanly on `<= 480px` viewports.
- **Modular Isolation & Test Coverage**: `Biomorphs.tsx` exports only `default function Biomorphs`, with companion tests in `Biomorphs.test.tsx` exceeding 80% coverage.
