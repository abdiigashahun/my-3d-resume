# CLAUDE.md

Conventions for **AI coding assistants** (Claude Code / Cursor / Copilot, etc.) working in this repo. This is a **scroll-driven personal 3D résumé** built on **React Three Fiber + TypeScript**: a lightweight procedural 3D backdrop plus scrollable HTML content in front (split hero → résumé → projects). `README.md` explains the concept and usage for humans; this file adds the collaboration gotchas without repeating it.

## Repo layout (read this first)

The repo has two parts:

- **[`web/`](web)** — the front-end app (every code convention in this file lives here).
- **[`tutor/`](tutor)** — deployment guides for users.

**Every code / asset path below is relative to `web/`** (e.g. `src/App.tsx` means `web/src/App.tsx`), and npm commands run inside `web/`; docs like `LICENSE` / `NOTICE` / `CLAUDE.md` sit at the repo root.

## Commands

```bash
cd web             # all front-end commands run inside web/
npm install
npm run dev        # dev server at http://localhost:5173 (vite)
npm run build      # type-check + bundle to dist/
npm run preview    # preview the build output
npm run typecheck  # type-check only (tsc -b)
npm run lint       # ESLint (lightweight)
```

No tests. Linting is `npm run lint`, type-checking is `npm run typecheck`; after editing, verify visually in the browser via `npm run dev`.

## Architecture

- **Pure front-end SPA**: `index.html` → `src/main.tsx` → `src/App.tsx` (one fixed `<Canvas>` 3D background + a scrollable HTML overlay). No backend, no router.
- **3D background**: `src/scene/Scene.tsx` — a procedural atmosphere only. A shader sphere supplies the vertical gradient, additive sprites supply blue/cyan bokeh, and a points field drifts as dust. The camera drifts with pointer parallax and scroll; `EffectComposer` adds Bloom + SMAA. **No glb/HDR assets are loaded.**
- **Hero**: `Hero` / `HeroPortrait` in `App.tsx` — split layout with copy on the left and a 3D portrait card (`public/portrait.jpg`) on the right. It tilts to the pointer and turns/drifts through depth on scroll using `useScroll` values plus a `perspective` + `preserve-3d` stack (photo, labels, ticks and a floating chip at different `translateZ` depths). The portrait comes first (above the copy) on mobile.
- **Section indicators**: `src/ui/SectionNav.tsx` — fixed About / Résumé / Projects icons that fade in on scroll and highlight the section in view (right rail on desktop, bottom bar on mobile).
- **Scroll content**: `Hero` (copy lives in `COPY`) → `src/ui/Resume.tsx` (résumé timeline, skills, social links) → `src/ui/Works.tsx` (projects gallery + detail modal).
- **Overlays**: `NoiseOverlay` (film grain), scroll-darken / frosted right rail / hero decorative frame (all in `App.tsx`).
- **Global state**: `src/store.ts` (zustand, lightweight).

## TypeScript conventions

This project is TypeScript (`strict` on). `App` / `ui` / `data` / `store` are fully typed (data shapes and component props are annotated); the imperative Three.js code in `Scene.tsx` (shader uniforms, buffer attributes, DOM refs, etc.) is loosened with a few `any`s — follow that style, don't hard-type the 3D internals just to eliminate `any`. Make sure `npm run typecheck` passes after edits.

## Scene parameters (look here to change the look)

Every tunable in the scene (background gradient, bokeh positions/colours, dust count, camera parallax, Bloom intensity, etc.) is a **plain constant** at the top of `Scene.tsx` (e.g. `const CAMERA = { ... }`, `const BG_TOP = '#16294a'`). To change the default look, edit those constant values directly — there is no tweak panel or extra config file.

## Works content system (look here to change content)

- **List**: `src/data/works.ts` — section / project titles, meta, tags, external links, and cover mapping (`SECTION_COVERS`, resolved through `assetUrl` so sub-path deploys work). Pure data; `Works.tsx` only renders it. Sections without a cover fall back to the built-in gradient placeholder. Covers live in `public/works/covers/`; a project's markdown `banner:` field can reuse the same file for its detail page.
- **Detail**: one `src/content/works/<slug>.md` per project (frontmatter + markdown, spec in `src/data/workDocs.ts`), linked via the `slug` on each item in works.ts.
- **Media**: put images / videos in `public/works/<slug>/` and reference them from the md with `/works/...` absolute paths. `public/works/` is gitignored by default, see `.gitignore`.

## Rendering pipeline notes

- Post-processing is in `Scene.tsx`'s `<EffectComposer>`: Bloom → SMAA; mind the order when changing effects, it affects compositing.
- The Canvas uses `dpr={[1, 1.5]}`, no shadows, and ACES filmic tone mapping. Keep external assets out of the scene — the backdrop is procedural on purpose so the page stays fast.
- `base: './'` (`vite.config.ts`): output uses relative paths, deployable to any subdirectory; at runtime public assets are joined with `import.meta.env.BASE_URL`.

## Making it yours after a fork

- **Swap the portrait**: replace `public/portrait.jpg` (7:10 crop works best — a Blender-style render drops in with no code changes). To reframe, adjust `object-position` on `.portrait-img` in `src/styles.css`.
- **Change the backdrop**: edit the constants in `src/scene/Scene.tsx`, or replace `Scene.tsx` entirely. `App.tsx` only expects the default-exported component and renders it inside `<Canvas>`.
- **Entry order / count**: `FOCUS_POINTS` in `src/data/focusPoints.ts` is shared with `Resume.tsx` (`data-point` ids). It no longer drives a camera path, so it only sets timeline ordering — keep it in sync with the entries.
- Edit the résumé in `src/ui/Resume.tsx`; projects in `src/data/works.ts` + `src/content/works/*.md`; hero copy in `App.tsx`'s `COPY`.
- Personal content / assets / the portrait photograph are © 2026 Abdi Gashahun and **not covered by MIT** (see `NOTICE`) — if you fork the code, replace them with your own.
