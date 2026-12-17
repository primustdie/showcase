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
| Content | Markdown and YAML files in `content/`, edited with [Pages CMS](https://pagescms.org) (see [Content](#content)) |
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
├── data/toolkit.ts       # skills (marquee) and tools (Toolkit)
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

Content is stored as files in this repo:

| File | What it holds |
|---|---|
| `content/projects/*.md` | One file per project. The file name is the page address (`/work/<file name>`) and the text is the case study |
| `content/experience.yml` | Roles, shown in the order of the file. No end date means "Now" |
| `content/profile.yml` | Name, hero and about texts, photo, CV, email, social links |
| `content/media/` | Images, used as `/media/name.jpg` |
| `content/files/` | Other files (the CV), used as `/files/name.pdf` |

Skills (marquee) and tools (Toolkit) live in `src/data/toolkit.ts`, because each one needs an icon.

### Editing with Pages CMS

1. Sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub.
2. Install its GitHub App on this repository only.
3. Open the repository. `.pages.yml` defines the forms.

Every save is a commit to `main`, which makes the host rebuild the site. Run `git pull` before working locally.

- **Order:** projects are sorted by `order`, smallest first.
- **Selected Work:** shows the projects with `featured` on.
- **Hiding a project:** turn `published` off. It disappears from the site, but the file is still readable in this public repo.
- **Case studies:** headings, paragraphs, lists, quotes, images, code blocks and dividers. A quote that starts with an emoji becomes a highlighted note. An image's title is its caption. Tables are skipped with a warning.

### How it works

`scripts/content-plugin.ts` is a Vite plugin that reads `content/` and provides it to `src/lib/content.ts`. It resizes images to WebP in `public/generated/` (git-ignored), so originals can be uploaded at any size. In dev, the page reloads when a content file changes. A missing title or image stops the build and names the file, so the live site keeps its last good version.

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
| Vercel | Already set up in `vercel.json` |
| Cloudflare Pages | Works automatically when there is no `404.html` |

## To do

- [ ] Replace the [bracketed] placeholders in the case studies
- [ ] Add a cover for Barberque (it shows a placeholder photo)
