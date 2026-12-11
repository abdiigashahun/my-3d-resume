<h1 align="center">Abdi Gashahun · 3D Résumé</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-blue.svg?style=flat" alt="License MIT"></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/three.js-r169-000000?style=flat&logo=three.js&logoColor=white" alt="three.js r169">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite 5">
</p>

<p align="center"><b>Full Stack Developer · Addis Ababa, Ethiopia</b></p>

<p align="center">
  <a href="https://github.com/abdiigashahun">GitHub</a> ·
  <a href="https://linkedin.com/in/abdi-gashahun-915a27406">LinkedIn</a> ·
  <a href="https://www.upwork.com/freelancers/~011732724bf6d1d427">Upwork</a> ·
  <a href="https://t.me/abdi_mik">Telegram</a> ·
  <a href="https://instagram.com/abdi_mik">Instagram</a> ·
  <a href="mailto:abdigashahun0@gmail.com">Email</a>
</p>

A scroll-driven personal résumé built on **React Three Fiber + TypeScript**: a lightweight animated 3D atmosphere (gradient, blue bokeh, drifting dust) sits behind scrollable HTML content, with a premium portrait card in the hero. The scene reacts to the pointer and scroll position, while Bloom and film grain add depth. Everything is a pure front-end SPA — `npm run build` produces a static `dist/` that runs anywhere, with no 3D models or HDR maps to download.

## About me

I design, build and maintain complete web applications, from the interface to the server, database and deployment. I create responsive frontends, build secure APIs and integrate services like authentication, payments and cloud storage. I turn requirements into reliable, scalable products, with hands-on experience from two internships and several AI-powered projects.

## Features

- A split hero: introduction on the left, a 3D portrait card on the right that tilts to the pointer and turns through depth as you scroll (portrait first on mobile).
- A lightweight procedural 3D backdrop — pointer parallax and scroll drift, with no external model files.
- A section indicator rail that fades in while scrolling and highlights the part of the page in view.
- A dark, blue-accented visual design built for readability and contrast.
- A projects gallery with markdown-authored detail pages and clean gradient placeholders.
- Bloom and film grain for depth, with a reduced-motion friendly layout.
- Responsive layout with a dedicated mobile treatment.
- Fully static: no backend, no database, no API keys.
- Deployable to any subdirectory (`base: './'`, fully relative output).

## Quick start

The front-end app lives in [`web/`](web). **All code and asset paths below are relative to `web/`** (for example, `src/App.tsx` means `web/src/App.tsx`), and npm commands run inside `web/`.

```bash
git clone https://github.com/abdiigashahun/my-3d-resume.git
cd my-3d-resume/web
npm install
npm run dev        # http://localhost:5173
```

Other commands:

```bash
npm run build      # type-check + bundle to dist/
npm run preview    # preview the build output
npm run typecheck  # type-check only (tsc -b)
npm run lint       # ESLint
```

**Requirements:** Node.js 20+.

## Make it yours

Content and presentation are separated, so changing content mostly means editing data files:

| What you want to change | Where |
| --- | --- |
| Hero copy, name, role, call-to-action labels | `COPY` in `src/App.tsx` |
| Hero portrait | `public/portrait.jpg` |
| Résumé entries, skills and social links | `src/ui/Resume.tsx` |
| Project sections and project list | `src/data/works.ts` |
| A single project's detail page | `src/content/works/<slug>.md` (frontmatter + markdown; format in `src/data/workDocs.ts`) |
| Entry order and count | `FOCUS_POINTS` in `src/data/focusPoints.ts` (keep it in sync with `Resume.tsx`) |
| Background colours, bokeh, dust, camera parallax, Bloom | **Plain constants** at the top of `src/scene/Scene.tsx` |
| Portrait card glow, tilt and scroll movement | `.hero-portrait` / `.portrait-*` rules in `src/styles.css`; scroll values in `HeroPortrait` (`src/App.tsx`) |
| Section indicator labels and icons | `SECTIONS` and `ICONS` in `src/ui/SectionNav.tsx` / `.section-nav` rules in `src/styles.css` |
| Title, description, social preview and favicon | `index.html` and `public/favicon.svg` |

Project details use minimal markdown: one `.md` per project, linked via the `slug` on each item in `works.ts`. A project with no matching `.md` falls back to a shared placeholder detail.

## The portrait

The hero portrait is a regular image (`public/portrait.jpg`, recommended 7:10 aspect ratio), framed by an HTML/CSS card with a subtle blue grade, grid overlay, corner ticks and pointer tilt. Replace that one file to swap the portrait — or drop in a Blender-style render later; no code changes are needed. The 3D canvas only supplies atmosphere behind it, so the page stays fast and the portrait stays crisp at every size.

## Project structure

| Directory | Contents |
| --- | --- |
| [`web/`](web) | The front-end app (React Three Fiber + TypeScript) |
| [`tutor/`](tutor) | Step-by-step deployment guides |
| [`CLAUDE.md`](CLAUDE.md) [`AGENTS.md`](AGENTS.md) | Conventions for AI coding assistants |
| [`LICENSE`](LICENSE) [`NOTICE`](NOTICE) | License and content notice |

Inside `web/`:

```text
web/
  src/
    App.tsx              Canvas + scroll-content assembly, hero + portrait, overlays
    main.tsx             entry point
    store.ts             global interaction state (zustand)
    data/
      works.ts           project sections / project list
      workDocs.ts        build-time inlining of content/works/*.md
      focusPoints.ts     entry ids / ordering used by the résumé timeline
    content/works/       project-detail markdown
    scene/
      Scene.tsx          procedural 3D backdrop: gradient, bokeh, dust, parallax
    ui/
      Resume.tsx         résumé timeline, skills and social links
      Works.tsx          projects gallery + detail modal
      NoiseOverlay.tsx / SectionNav.tsx / SocialIcons.tsx
  public/
    fonts/ portrait.jpg favicon.svg   static assets
  scripts/compress-media.sh           media compression helper (ffmpeg)
```

## Deploy

```bash
cd web
npm run build    # → dist/
```

`vite.config.ts` sets `base: './'`, so output uses relative paths — `dist/` opens by double-click and can live in any subdirectory. At runtime public assets are joined with `import.meta.env.BASE_URL`. Deploying is just uploading `dist/` to any static host (GitHub Pages, Cloudflare Pages, Netlify, Vercel, object storage, or your own server). The repository ships [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), so pushing to `main` publishes to GitHub Pages automatically.

## Credits

**Built from the open-source sen-3d-resume (MIT)** — <https://github.com/dayinji/sen-3d-resume>.

The code is MIT-licensed. Personal content and assets are © 2026 Abdi Gashahun and are not covered by MIT — see [`NOTICE`](NOTICE). Third-party fonts keep their own licenses; check them before redistributing.
