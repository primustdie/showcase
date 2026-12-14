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
| Content | Notion, synced at build time (see [Content](#content)) |
| Lint | oxlint |

## Getting started

```bash
bun install
bun run dev       # http://localhost:5173
```

| Script | What it does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run sync` | Pull content from Notion |
| `bun run build` | Sync, type-check and build to `dist/` |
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
├── data/                 # dummy.ts (fallback, skills, tools), notion.json (generated)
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

Profile, projects and experience come from **Notion**. Skills (marquee) and tools (Toolkit) live in `src/data/dummy.ts`.

### Notion setup

The root page holds three inline databases, found by title:

| Database | Columns used |
|---|---|
| **Information** (one row) | `Username`, `Job`, `Hero Text 1`, `Hero Text 2`, `About Text`, `Status` ("Open to Work" shows the badge), `CV` (file), `Profile Picture` (file), `github_url`, `instagram_url`, `x_url`, `facebook_url`; optional `Email`, `Location`, `linkedin_url` |
| **Projects** | `name`, `description`, `Role`, `client`, `tech`, `cover` (file), `deploy_url`, `github_repository`, `start_date`, `status` ("Not started" rows are hidden); optional `featured` (checkbox) and `slug` |
| **Experience** | `Name` (position), `Company`, `Description`, `Date` (an end date in the future shows "Now") |

Column names are matched ignoring case, spaces and underscores.

- **Project pages:** whatever you write inside a project's Notion page becomes its case study at `/work/:slug`. Supported blocks are headings, paragraphs, bulleted and numbered lists, quotes, callouts, images, code and dividers.
- **Featured projects:** Selected Work shows the projects with `featured` ticked. Without that column it shows the 3 newest.
- **Missing values:** any field missing in Notion falls back to `src/data/dummy.ts`.

### Syncing

```bash
bun run sync      # pull from Notion (also runs automatically before `bun run build`)
```

`.env` (git-ignored) must contain:

```bash
NOTION_API_KEY=ntn_...        # integration secret (read-only), never prefixed with VITE_
NOTION_ROOT_PAGE=https://...  # link to the root page
```

The sync script `scripts/notion-sync.ts` does three things:

- Writes the content to `src/data/notion.json`.
- Downloads images as resized WebP files, plus the CV, into `public/notion/`. Notion's file links expire, so the site can't link to them directly.
- Removes files that are no longer used.

Both outputs are git-ignored. Without the key, the sync is skipped and the site uses the dummy data. On a hosting provider, set the same two variables as environment variables so the build can sync.

### Icons

Icons come from simple-icons. To add one:

1. Import it in `src/lib/icons.ts`.
2. Add it to `ICONS`.
3. Use its key in the data.

VS Code and RustRover aren't in simple-icons, so they use stand-in icons.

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

- [ ] Add an `Email` column to Information (Contact still shows the placeholder email)
- [ ] Add a `featured` checkbox to Projects to choose the Selected Work projects
- [ ] Add covers to projects that have none (they show placeholder photos)
