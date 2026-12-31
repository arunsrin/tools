# Tools Hub

A centralized static hub for hosting multiple small, self-contained utilities. Built with React 19, TypeScript, and Vite, and optimized for deployment on Cloudflare Workers using Workers Assets.

**Live Site:** [https://tools.arunsr.in](https://tools.arunsr.in)  
**Author:** Authored by [Arun](https://www.arunsr.in) · Co-authored by LLM  
**Repository:** [GitHub](https://github.com/arunsrin/tools)  

---

## 🚀 Featured Tools

- **[Big Text](https://tools.arunsr.in/big)**: A high-visibility full-screen text display. Scale text to fill your entire screen for use in noisy environments, presentations, or at a distance.
- **[Biomorphs](https://tools.arunsr.in/biomorphs)**: Moved placeholder pointing to the standalone Biomorphs app at [biomorphs.arunsr.in](https://biomorphs.arunsr.in/) ([GitHub](https://github.com/arunsrin/biomorphs)).
- **[Cute Pomo](https://tools.arunsr.in/pomo)**: A playful Pomodoro and focus timer featuring Sprouting Tomato Buddy, synthesized Web Audio chimes, and cycle tracking.
- **[Desktop Pals](https://tools.arunsr.in/pals)**: An interactive canvas companion toy with physics playgrounds, obstacles, toys & treats (Pip the Penguin, Barnaby the Pup, Sprout the Sprite).
- **[Fractal Explorer](https://tools.arunsr.in/fractal)**: An interactive Mandelbrot, Julia, and Burning Ship fractal explorer with deep continuous zoom and 4K wallpaper export studio.
- **[Great Books](https://tools.arunsr.in/greatbooks)**: Curated digital catalogue of Mortimer Adler's recommended reading list from *How to Read a Book* (1972) with verified legal public domain ebook downloads (ManyBooks/Gutenberg) and reading progress tracker.
- **[Random Picker](https://tools.arunsr.in/picker)**: A playful decision maker with 3D coin toss, multi-dice roll, customizable spinning wheel, and raffle picker.
- **[Timezone Converter](https://tools.arunsr.in/timezone)**: A visual 3-day world clock, overlapping working hours analyzer, and meeting planner with time scrubber and clipboard export.

---

## 🎨 Theme & Easter Eggs

- **Forest Sage Theme & Fira Sans Typography (Dark Theme by Default):** Consistent dark forest palette across the hub and every tool — background `#131815`, surface `#1b211d`, primary text `#d2dad4`, and sage hyperlink/secondary accent `#8fb99e` — paired with **Fira Sans** typography everywhere via `--font-family-sans`.
- **Interactive Chessboard Watermark:** A subtle SVG 8×8 corner watermark fading gracefully into the screen. Click the knight (♞) for famous quotes on chess, art, and strategy from Marcel Duchamp, Garry Kasparov, Savielly Tartakower, and more.
- **Hidden ASCII Banner:** Curious developers inspecting page source will discover a hidden ASCII Owl of Athena and philosophical greeting.

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/)

### Local Development
To start the development server:
```bash
npm install
npm run dev
```
Then open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🏗️ Building & Testing

- **Strict Test Pipeline:**
  ```bash
  ./scripts/test.ps1    # PowerShell (Windows)
  ./scripts/test.sh     # Bash (Linux / macOS / WSL)
  ```
- **Individual Commands:**
  - `npm test`: Run Vitest tests
  - `npm run coverage`: Run Vitest with v8 coverage
  - `npm run build`: Production build (outputs to `dist/`)
  - `npm run lint`: ESLint static analysis

---

## ☁️ Deployment (Cloudflare Workers Assets)

This project is designed to be hosted as a static-only Worker using **Cloudflare Workers Assets**.

1. Ensure your `wrangler.json` is configured correctly (points to `./dist`).
2. Deploy using:
   ```bash
   npm run build && npx wrangler deploy
   ```

---

## 📖 Project Structure

- `SPEC.md`: Master specification for the hub.
- `src/App.tsx`: Central hub dashboard, view switcher, and `ToolErrorBoundary` wrapper.
- `src/routes.ts`: Central `TOOL_REGISTRY`, direct tool routes (`TOOL_ROUTES`), and URL parser/normalizer.
- `src/styles/`: Unified dark-theme design tokens (`tokens.css`) and base accessibility/UI primitives (`primitives.css`).
- `src/shared/`: Reusable cross-tool building blocks:
  - `src/shared/components/`: `ToolHeader`, `Modal`, `SegmentedControl`, `InlineAlert`, `Toast`, `ToolErrorBoundary`, and shared `types.ts`.
  - `src/shared/hooks/`: `usePersistedState`, `useTimeoutRegistry`, `useCopyFeedback`, and `useDocumentTitle`.
  - `src/shared/utils/`: `clipboard.ts`, `canvas.ts`, and `audio.ts`.
- `src/components/`: Hub-level components (`ChessWatermark`).
- `src/tools/`: Directory containing individual modular tools:
  - `src/tools/big/`: The Big Text tool module.
  - `src/tools/biomorphs/`: Deprecated placeholder redirecting visitors to [biomorphs.arunsr.in](https://biomorphs.arunsr.in/).
  - `src/tools/fractal/`: The Fractal Explorer and wallpaper studio tool module.
  - `src/tools/greatbooks/`: The Great Books digital catalogue and public domain ebook downloader tool module.
  - `src/tools/pals/`: The Desktop Pals interactive companion sandbox tool module.
  - `src/tools/picker/`: The Random Picker and Decision Maker tool module.
  - `src/tools/pomo/`: The Cute Pomo / Focus Timer tool module.
  - `src/tools/timezone/`: The Timezone Converter tool module.
- `docs/specs/`: Feature specifications authored during autonomous sprints.
- `scripts/`: Local verification, CI parity, and sprint lifecycle automation.

---

## ⚖️ License

GPLv3 - See [LICENSE](./LICENSE) for details.
