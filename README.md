# Showcase

Personal portfolio of **Gede Apriana**, a software engineer based in Denpasar, Bali.

A lightweight single-page site with Awwwards-style motion: smooth scrolling, a cursor-reactive dot field, a pinned horizontal project gallery, page transitions, and dark/light themes.

## Stack

| | |
|---|---|
| Runtime & package manager | [Bun](https://bun.sh) |
| Framework | React 19 + TypeScript, built with Vite |
| Animation | [GSAP](https://gsap.com) (ScrollTrigger, SplitText) + [Lenis](https://lenis.darkroom.engineering) smooth scroll |
| Routing | [wouter](https://github.com/molefrog/wouter) (~2 KB) |
| Icons | [simple-icons](https://simpleicons.org) (CC0, tree-shaken) |
| Fonts | Self-hosted via Fontsource: Inter Tight, Instrument Serif, Anton |
| Content | Dummy data for now; Notion later (see [Content](#content)) |
| Lint | oxlint |

## Getting started

```bash
bun install
bun run dev       # http://localhost:5173
```

| Script | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Type-check and build to `dist/` |
| `bun run preview` | Serve the production build locally |
| `bun run lint` | Lint with oxlint |

## Pages

- `/`: home, with Hero, About, Selected Work (horizontal scroll), All projects, Skills marquee, Experience, Toolkit and Contact.
- `/work/:slug`: one page per project, with details, a cover, the case study and a link to the next project. It loads as a separate chunk.
- Anything else shows the 404 page.

## Project structure

```
src/
├── main.tsx              # fonts, global CSS, React root
├── App.tsx               # header, routes, page transition, smooth scroll
├── pages/                # HomePage, ProjectPage (lazy), NotFoundPage
├── components/           # one component + CSS file per section
│   └── blocks/           # renderer for project case-study content
├── data/dummy.ts         # ← all placeholder content lives here
├── lib/
│   ├── content.ts        # data access: the only module components read content from
│   ├── gsap.ts           # GSAP setup, shared eases, media queries
│   ├── scroll.ts         # Lenis smooth scroll
│   ├── navigation.ts     # page transitions + scroll restoration
│   ├── theme.ts          # dark/light theme with View Transition reveal
│   └── icons.ts          # brand icons in use
├── hooks/                # useLocalTime, useReveal
├── styles/global.css     # design tokens (colours, fonts, spacing), base styles
└── types/                # content and block types
```

## Content

All text and data come from `src/data/dummy.ts`, accessed through `src/lib/content.ts`:

| Data | Used for |
|---|---|
| `profile` | Name, roles, intro text, location and timezone (`Asia/Makassar`, shown as WITA), email, socials, CV link |
| `projects` | Selected Work (`featured: true`), All projects, and each `/work/:slug` page |
| `experiences` | Experience section |
| `skills` | Marquee (TypeScript, Rust, Python) |
| `tools` | Toolkit grid |

### Project case studies

A project's page content (`content`) is a list of **blocks**, a simplified version of Notion's block model, defined in `src/types/blocks.ts`. The supported blocks are heading, paragraph, list, quote, callout, image, code and divider. Text supports bold, italic, inline code and links.

### Icons

Icons come from simple-icons. To add one:

1. Import it in `src/lib/icons.ts`.
2. Add it to `ICONS`.
3. Use its key in the data.

VS Code and RustRover aren't in simple-icons, so they use stand-in icons.

### Moving to Notion

The plan is a **build-time** fetch, so the Notion API key is never shipped to the browser:

1. Put the key in `.env` as `NOTION_API_KEY`. It is git-ignored. Do **not** use a `VITE_` prefix, because Vite exposes those variables to client code.
2. A script run before `vite build` queries the Notion databases. It maps the results to the types in `src/types/` and maps each project's page (`notionPageId`) to `Block[]`.
3. Point `src/lib/content.ts` at the generated data. Components don't change.

Notion image URLs expire, so download images during the build instead of linking to them.

## Theming

Colours are CSS custom properties in `src/styles/global.css` (`--bg`, `--fg`, `--muted`, `--accent` and others), with a light override on `:root[data-theme='light']`. An inline script in `index.html` applies the saved or system theme before first paint, so the page doesn't flash the wrong theme.

## Performance & accessibility

- About 141 KB gzipped of JS for the home page; the project page adds about 2 KB.
- Only `transform` and `opacity` are animated. The dot field redraws only near the cursor and stops when idle.
- With `prefers-reduced-motion`, every animation is off and the gallery becomes a native swipe strip.
- Cursor effects only run on devices with a fine pointer (mouse or pen).
- Animated text keeps accessible copies for screen readers.

## Deploying

The output is a static site in `dist/`. Because routing is client-side, the host must **serve `index.html` for unknown paths**. Otherwise opening or refreshing `/work/...` returns a 404.

| Host | Setting |
|---|---|
| Netlify | `public/_redirects` containing `/* /index.html 200` |
| Vercel | `vercel.json` rewrite `{ "source": "/(.*)", "destination": "/" }` |
| Cloudflare Pages | Works automatically when there is no `404.html` |

## To do

- [ ] Add the real CV at `public/cv.pdf`
- [ ] Replace the placeholder profile, projects, experience and images
- [ ] Notion build-time fetch
