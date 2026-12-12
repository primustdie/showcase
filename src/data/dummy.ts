import type { Block, RichText } from '../types/blocks'
import type { Experience, Profile, Project, Skill, Tool } from '../types/content'

// Placeholder images from picsum.photos (seeded so they stay stable).
const cover = (seed: string) => `https://picsum.photos/seed/${seed}/1200/800`

export const profile: Profile = {
  name: 'Gede Apriana',
  role: 'Frontend Developer & Designer',
  currentRole: 'Software Engineer',
  location: 'Denpasar, Indonesia',
  timezone: 'Asia/Makassar', // WITA, UTC+8 (covers Bali)
  timezoneLabel: 'WITA',
  tagline: 'I’ve been building for the web for 5+ years. I craft software that is fast, useful & enjoyable for the people using it.',
  heroNote: 'I’ve worked with banks, travel brands, agencies and startups, from first idea to launch.',
  bio: 'Frontend developer with 5+ years of experience turning ideas into polished web products. I care about motion, details, and performance, and I enjoy working where design and code meet.',
  email: 'hello@example.com',
  avatar: 'https://picsum.photos/seed/avatar/600/600',
  available: true,
  cvUrl: '/cv.pdf', // put your CV at public/cv.pdf
  socials: [
    { platform: 'github', label: 'GitHub', url: 'https://github.com/' },
    { platform: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/' },
    { platform: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
    { platform: 'dribbble', label: 'Dribbble', url: 'https://dribbble.com/' },
  ],
}

const baseProjects: Omit<Project, 'content'>[] = [
  {
    id: 'p1',
    slug: 'lumen-banking',
    title: 'Lumen Banking',
    summary: 'Mobile-first banking dashboard with real-time charts.',
    description:
      'Redesigned and rebuilt the customer dashboard for a digital bank. Focused on clarity of balances, smooth transitions between accounts, and sub-second load times.',
    year: 2026,
    client: 'Lumen Bank',
    role: 'Lead Frontend',
    tags: ['React', 'TypeScript', 'GSAP', 'D3'],
    cover: cover('lumen'),
    liveUrl: 'https://example.com',
    featured: true,
    order: 1,
  },
  {
    id: 'p2',
    slug: 'nomad-travel',
    title: 'Nomad Travel',
    summary: 'Immersive travel booking site with scroll storytelling.',
    description:
      'A booking experience built around scroll-driven storytelling for destinations, with pinned sections and parallax imagery powered by GSAP ScrollTrigger.',
    year: 2025,
    client: 'Nomad Co.',
    role: 'Frontend & Motion',
    tags: ['React', 'GSAP', 'ScrollTrigger'],
    cover: cover('nomad'),
    liveUrl: 'https://example.com',
    featured: true,
    order: 2,
  },
  {
    id: 'p3',
    slug: 'kopi-kita',
    title: 'Kopi Kita',
    summary: 'E-commerce storefront for a local coffee roaster.',
    description:
      'Headless storefront with product filtering, subscription checkout, and a playful animated menu.',
    year: 2025,
    client: 'Kopi Kita',
    role: 'Full-stack',
    tags: ['React', 'Node.js', 'Stripe'],
    cover: cover('kopi'),
    liveUrl: 'https://example.com',
    repoUrl: 'https://github.com/',
    featured: true,
    order: 3,
  },
  {
    id: 'p4',
    slug: 'pulse-analytics',
    title: 'Pulse Analytics',
    summary: 'Internal analytics tool for marketing teams.',
    description:
      'Data-heavy dashboard with configurable widgets, saved views, and CSV export.',
    year: 2024,
    role: 'Frontend',
    tags: ['React', 'TypeScript', 'Recharts'],
    cover: cover('pulse'),
    repoUrl: 'https://github.com/',
    featured: false,
    order: 4,
  },
  {
    id: 'p5',
    slug: 'arka-studio',
    title: 'Arka Studio',
    summary: 'Portfolio site for an architecture studio.',
    description:
      'Minimal, image-led portfolio with page transitions and a custom cursor.',
    year: 2024,
    client: 'Arka Studio',
    role: 'Design & Development',
    tags: ['React', 'GSAP', 'Figma'],
    cover: cover('arka'),
    liveUrl: 'https://example.com',
    featured: false,
    order: 5,
  },
]

// Placeholder case study, built from each project's fields. Replaced by the
// project's Notion page later.
const t = (text: string): RichText[] => [{ text }]

function caseStudy(p: Omit<Project, 'content'>): Block[] {
  const id = (n: number) => `${p.id}-b${n}`
  return [
    { id: id(1), type: 'heading', level: 2, text: t('Overview') },
    { id: id(2), type: 'paragraph', text: t(p.description) },
    {
      id: id(3),
      type: 'paragraph',
      text: [
        { text: 'As ' },
        { text: p.role, bold: true },
        { text: `${p.client ? ` for ${p.client}` : ''}, I owned the work from early prototypes to launch, built with ` },
        { text: p.tags.join(', '), italic: true },
        { text: '.' },
      ],
    },
    {
      id: id(4),
      type: 'image',
      src: `https://picsum.photos/seed/${p.slug}-1/1600/1000`,
      alt: `${p.title}: main screen`,
      width: 1600,
      height: 1000,
      caption: t('The main screen, designed for clarity at a glance.'),
    },
    { id: id(5), type: 'heading', level: 2, text: t('The challenge') },
    {
      id: id(6),
      type: 'paragraph',
      text: t('The existing experience was slow and hard to navigate. People dropped off before finding what they came for, and the team could not ship changes quickly.'),
    },
    {
      id: id(7),
      type: 'list',
      ordered: false,
      items: [t('Cut load time on mid-range phones'), t('Make the core journey obvious without a tutorial'), t('Give the team components they can reuse')],
    },
    { id: id(8), type: 'quote', text: t('It finally feels like the product we always described in meetings.') },
    { id: id(9), type: 'heading', level: 2, text: t('Approach') },
    {
      id: id(10),
      type: 'paragraph',
      text: [
        { text: 'We rebuilt the interface around a small set of primitives, and kept animation on ' },
        { text: 'transform', code: true },
        { text: ' and ' },
        { text: 'opacity', code: true },
        { text: ' so it stays smooth on any device.' },
      ],
    },
    {
      id: id(11),
      type: 'code',
      language: 'ts',
      code: [
        "gsap.from('.card', {",
        '  yPercent: 20,',
        '  autoAlpha: 0,',
        '  stagger: 0.08,',
        "  scrollTrigger: { trigger: '.grid', start: 'top 80%' },",
        '})',
      ].join('\n'),
    },
    {
      id: id(12),
      type: 'image',
      src: `https://picsum.photos/seed/${p.slug}-2/1600/1000`,
      alt: `${p.title}: detail view`,
      width: 1600,
      height: 1000,
    },
    { id: id(13), type: 'divider' },
    { id: id(14), type: 'heading', level: 2, text: t('Outcome') },
    {
      id: id(15),
      type: 'list',
      ordered: true,
      items: [t('Pages load in under a second on 4G'), t('Fewer support tickets about finding things'), t('A component library the team still uses')],
    },
    { id: id(16), type: 'callout', icon: '✦', text: t('Placeholder content. This page will show the Notion write-up for this project.') },
  ]
}

export const projects: Project[] = baseProjects.map((p) => ({ ...p, content: caseStudy(p) }))

export const experiences: Experience[] = [
  {
    id: 'e1',
    company: 'Lumen Bank',
    position: 'Senior Frontend Engineer',
    startDate: '2024-03-01',
    description: 'Leading the web dashboard team and the internal design system.',
    order: 1,
  },
  {
    id: 'e2',
    company: 'Studio Garis',
    position: 'Frontend Developer',
    startDate: '2022-01-01',
    endDate: '2024-02-28',
    description: 'Built animated marketing sites and web apps for agency clients.',
    order: 2,
  },
  {
    id: 'e3',
    company: 'Freelance',
    position: 'Web Developer',
    startDate: '2020-06-01',
    endDate: '2021-12-31',
    description: 'Websites and landing pages for small businesses.',
    order: 3,
  },
]

export const skills: Skill[] = [
  { id: 's1', name: 'TypeScript', icon: 'typescript', category: 'frontend' },
  { id: 's2', name: 'Rust', icon: 'rust', category: 'backend' },
  { id: 's3', name: 'Python', icon: 'python', category: 'backend' },
]

export const tools: Tool[] = [
  { id: 't1', name: 'Docker', icon: 'docker', category: 'devops', order: 1 },
  { id: 't2', name: 'Vim', icon: 'vim', category: 'editor', order: 2 },
  { id: 't3', name: 'Claude', icon: 'claude', category: 'ai', order: 3 },
  { id: 't4', name: 'Notion', icon: 'notion', category: 'productivity', order: 4 },
  { id: 't5', name: 'VS Code', icon: 'code', category: 'editor', order: 5 },
  { id: 't6', name: 'RustRover', icon: 'jetbrains', category: 'editor', order: 6 },
]
