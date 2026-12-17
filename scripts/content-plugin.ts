// Vite plugin: turns the files in content/ (edited with Pages CMS, or by hand)
// into the `virtual:content` module that src/lib/content.ts imports.
//
//   content/profile.yml       profile, hero texts, CV, photo, social links
//   content/experience.yml    list of roles
//   content/projects/*.md     one file per project; the file name is the URL
//                             slug and the Markdown body is the case study
//   content/media/            images as uploaded, used as "/media/name.jpg"
//   content/files/            other files (the CV), used as "/files/name.pdf"
//
// Images are resized to WebP in public/generated/ (git-ignored). A mistake in
// the content (missing title, missing image) stops the build with a message
// naming the file, so the live site keeps its last good version.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { copyFile, mkdir, readFile, readdir, rm } from 'node:fs/promises'
import { basename, extname, join, sep } from 'node:path'
import { marked, type Token, type Tokens } from 'marked'
import sharp from 'sharp'
import type { Plugin } from 'vite'
import { parse } from 'yaml'
import type { Block, RichText } from '../src/types/blocks'
import type { Experience, Profile, Project, SiteContent, SocialPlatform } from '../src/types/content'

type Data = Record<string, unknown>

const ASSET_URL = '/generated'
const SOCIAL_LABELS: Record<SocialPlatform, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  dribbble: 'Dribbble',
  x: 'X',
  email: 'Email',
}

// ── Values ──────────────────────────────────────────────────────────────────

const str = (v: unknown): string => (v == null ? '' : String(v).trim())
const optional = (v: unknown): string | undefined => str(v) || undefined
const records = (v: unknown): Data[] => (Array.isArray(v) ? (v as Data[]) : [])
const withProtocol = (url?: string) => (!url || /^[a-z]+:/i.test(url) ? url : `https://${url}`)

function required(data: Data, key: string, file: string): string {
  const value = str(data[key])
  if (!value) throw new Error(`[content] ${file}: "${key}" is empty`)
  return value
}

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// ── Markdown → blocks ───────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }
const decode = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name])

type Style = Omit<RichText, 'text'>

function richText(tokens: Token[] = [], style: Style = {}): RichText[] {
  const out: RichText[] = []
  const push = (text: string, s: Style = style) => {
    const last = out.at(-1)
    // Join neighbours with the same formatting.
    if (last && last.href === s.href && last.bold === s.bold && last.italic === s.italic && last.code === s.code) last.text += text
    else if (text) out.push({ text, ...s })
  }
  for (const token of tokens) {
    const children = 'tokens' in token ? token.tokens : undefined
    const nested = (s: Style) => richText(children, { ...style, ...s }).forEach(({ text, ...rest }) => push(text, rest))
    switch (token.type) {
      case 'strong':
        nested({ bold: true })
        break
      case 'em':
        nested({ italic: true })
        break
      case 'link':
        nested({ href: (token as Tokens.Link).href })
        break
      case 'codespan':
        push((token as Tokens.Codespan).text, { ...style, code: true })
        break
      case 'br':
        push('\n')
        break
      case 'html':
        if (/^<br\s*\/?>$/i.test(token.raw.trim())) push('\n')
        break
      case 'escape':
        push((token as Tokens.Escape).text)
        break
      default:
        if (children) nested({})
        else push(decode('text' in token ? String(token.text) : token.raw).replace(/\n/g, ' '))
    }
  }
  return out
}

const isEmpty = (text: RichText[]) => !text.some((t) => t.text.trim())

// "> 💡 Some text" is a callout; a quote without a leading emoji is a quote.
const CALLOUT = /^(\p{Extended_Pictographic}️?)\s+/u

async function toBlocks(markdown: string, title: string, file: string, image: SaveImage): Promise<Block[]> {
  const blocks: Block[] = []
  const add = (block: Block extends infer B ? (B extends Block ? Omit<B, 'id'> : never) : never) =>
    blocks.push({ id: `b${blocks.length + 1}`, ...block } as Block)

  for (const token of marked.lexer(markdown)) {
    switch (token.type) {
      case 'space':
      case 'def':
        break
      case 'heading':
        add({ type: 'heading', level: (token as Tokens.Heading).depth >= 3 ? 3 : 2, text: richText(token.tokens) })
        break
      case 'paragraph': {
        // Markdown puts images inside paragraphs; the page shows them as blocks.
        let text: Token[] = []
        const flush = () => {
          const value = richText(text)
          if (!isEmpty(value)) add({ type: 'paragraph', text: value })
          text = []
        }
        for (const child of token.tokens ?? []) {
          if (child.type !== 'image') {
            text.push(child)
            continue
          }
          flush()
          const { href, text: alt, title: caption } = child as Tokens.Image
          add({
            type: 'image',
            ...(await image(href, 1600, file)),
            alt: decode(alt) || title,
            ...(caption ? { caption: [{ text: decode(caption) }] } : {}),
          })
        }
        flush()
        break
      }
      case 'list': {
        const items: RichText[][] = []
        // Nested lists are flattened: the design has one level.
        const collect = (list: Tokens.List) => {
          for (const item of list.items) {
            const own = richText(item.tokens.filter((t) => t.type !== 'list' && t.type !== 'space' && t.type !== 'checkbox'))
            if (!isEmpty(own)) items.push(own)
            for (const t of item.tokens) if (t.type === 'list') collect(t as Tokens.List)
          }
        }
        collect(token as Tokens.List)
        if (items.length) add({ type: 'list', ordered: Boolean((token as Tokens.List).ordered), items })
        break
      }
      case 'blockquote': {
        const paragraphs = (token.tokens ?? []).filter((t) => t.type !== 'space').map((t) => richText([t]))
        const text = paragraphs.flatMap((p, i) => (i ? [{ text: '\n' }, ...p] : p))
        if (isEmpty(text)) break
        const icon = CALLOUT.exec(text[0].text)
        if (icon) {
          text[0] = { ...text[0], text: text[0].text.slice(icon[0].length) }
          add({ type: 'callout', icon: icon[1], text: text.filter((t) => t.text) })
        } else add({ type: 'quote', text })
        break
      }
      case 'code':
        add({ type: 'code', language: (token as Tokens.Code).lang || 'text', code: (token as Tokens.Code).text })
        break
      case 'hr':
        add({ type: 'divider' })
        break
      default:
        console.warn(`[content] ${file}: skipped unsupported Markdown (${token.type}): ${token.raw.trim().slice(0, 60)}`)
    }
  }
  return blocks
}

// ── Reading content/ ────────────────────────────────────────────────────────

interface SavedImage {
  src: string
  width: number
  height: number
}
type SaveImage = (ref: string, maxWidth: number, from: string) => Promise<SavedImage>

export async function readContent(root: string): Promise<SiteContent> {
  const dir = join(root, 'content')
  const outDir = join(root, 'public', ASSET_URL)
  await mkdir(outDir, { recursive: true })
  const used = new Set<string>()

  // "/media/a.jpg" → the uploaded file, plus a generated name that changes
  // with the file's bytes, so browsers never show an old version.
  async function locate(ref: string, from: string) {
    const path = join(dir, decodeURIComponent(ref))
    if (!/^\/(media|files)\//.test(ref) || !path.startsWith(dir + sep) || !existsSync(path))
      throw new Error(`[content] ${from}: file not found: ${ref}`)
    const ext = extname(path).toLowerCase()
    const hash = createHash('sha1').update(await readFile(path)).digest('hex').slice(0, 8)
    return { path, ext, name: `${slugify(basename(path, extname(path))) || 'file'}-${hash}` }
  }

  async function output(name: string, write: (to: string) => Promise<unknown>): Promise<string> {
    used.add(name)
    const to = join(outDir, name)
    if (!existsSync(to)) await write(to)
    return `${ASSET_URL}/${name}`
  }

  const saveImage: SaveImage = async (ref, maxWidth, from) => {
    if (/^https?:\/\//.test(ref)) throw new Error(`[content] ${from}: upload the image instead of linking to it: ${ref}`)
    const { path, ext, name } = await locate(ref, from)
    const meta = await sharp(path).metadata()
    const small = (meta.autoOrient.width ?? Infinity) <= maxWidth
    // Vectors, animations and images that are already small WebPs stay as they are.
    if (ext === '.svg' || ext === '.gif' || (ext === '.webp' && small)) {
      const src = await output(`${name}${ext}`, (to) => copyFile(path, to))
      return { src, width: meta.width, height: meta.pageHeight ?? meta.height }
    }
    const file = `${name}-${maxWidth}.webp`
    const src = await output(file, (to) =>
      sharp(path).rotate().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 80 }).toFile(to),
    )
    const { width, height } = await sharp(join(outDir, file)).metadata()
    return { src, width, height }
  }

  const yaml = async (file: string) => parse(await readFile(join(dir, file), 'utf8')) as unknown

  // Profile
  const p = (await yaml('profile.yml')) as Data
  const need = (key: string) => required(p, key, 'profile.yml')
  const cv = optional(p.cv)
  const cvFile = cv ? await locate(cv, 'profile.yml') : undefined
  const profile: Profile = {
    name: need('name'),
    role: need('role'),
    currentRole: need('currentRole'),
    location: need('location'),
    timezone: need('timezone'),
    timezoneLabel: optional(p.timezoneLabel),
    tagline: need('tagline'),
    heroNote: need('heroNote'),
    bio: need('bio'),
    email: need('email'),
    available: p.available === true,
    avatar: optional(p.avatar) && (await saveImage(str(p.avatar), 900, 'profile.yml')).src,
    cvUrl: cvFile && (await output(`${cvFile.name}${cvFile.ext}`, (to) => copyFile(cvFile.path, to))),
    socials: records(p.socials).map((s) => {
      const platform = required(s, 'platform', 'profile.yml') as SocialPlatform
      return { platform, label: SOCIAL_LABELS[platform] ?? platform, url: withProtocol(required(s, 'url', 'profile.yml'))! }
    }),
  }

  // Experience, in the order of the file
  const experiences = records(await yaml('experience.yml')).map(
    (e, i): Experience => ({
      id: `e${i + 1}`,
      position: required(e, 'position', 'experience.yml'),
      company: required(e, 'company', 'experience.yml'),
      description: str(e.description),
      startDate: required(e, 'startDate', 'experience.yml'),
      endDate: optional(e.endDate),
      order: i + 1,
    }),
  )

  // Projects: smallest order first, the ones without an order last
  const projects: Project[] = []
  for (const name of (await readdir(join(dir, 'projects'))).sort()) {
    if (!name.endsWith('.md')) continue
    const file = `projects/${name}`
    const source = (await readFile(join(dir, file), 'utf8')).replace(/\r\n/g, '\n')
    const match = /^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/.exec(source)
    if (!match) throw new Error(`[content] ${file}: no front matter (the part between the --- lines)`)
    const d = (parse(match[1]) ?? {}) as Data
    if (d.published === false) continue

    const slug = slugify(basename(name, '.md'))
    const title = required(d, 'title', file)
    const description = str(d.description)
    const cover = optional(d.cover) ? await saveImage(str(d.cover), 1600, file) : undefined
    projects.push({
      id: slug,
      slug,
      title,
      summary: description,
      description,
      year: Number(d.year) || new Date().getFullYear(),
      client: optional(d.client),
      role: str(d.role),
      tags: Array.isArray(d.tags) ? d.tags.map(str).filter(Boolean) : [],
      cover: cover?.src ?? `https://picsum.photos/seed/${slug}/1200/800`, // no cover yet: placeholder
      coverSize: cover ? { width: cover.width, height: cover.height } : { width: 1200, height: 800 },
      liveUrl: withProtocol(optional(d.liveUrl)),
      repoUrl: withProtocol(optional(d.repoUrl)),
      featured: d.featured === true,
      order: typeof d.order === 'number' ? d.order : Infinity,
      content: await toBlocks(match[2], title, file, saveImage),
    })
  }
  projects.sort((a, b) => (a.order === b.order ? b.year - a.year || a.title.localeCompare(b.title) : a.order - b.order))
  projects.forEach((project, i) => (project.order = i + 1))

  // Remove generated files nothing uses any more.
  for (const name of await readdir(outDir)) if (!used.has(name)) await rm(join(outDir, name))

  return { profile, projects, experiences }
}

// ── Plugin ──────────────────────────────────────────────────────────────────

const ID = 'virtual:content'
const RESOLVED = `\0${ID}`

export function content(): Plugin {
  let root = process.cwd()
  return {
    name: 'showcase-content',
    configResolved(config) {
      root = config.root
    },
    resolveId: (id) => (id === ID ? RESOLVED : undefined),
    async load(id) {
      if (id === RESOLVED) return `export default ${JSON.stringify(await readContent(root))}`
    },
    // Reload the page when a content file is added, changed or removed.
    configureServer(server) {
      const dir = join(root, 'content') + sep
      let timer: ReturnType<typeof setTimeout> | undefined
      server.watcher.on('all', (_event, path) => {
        if (!path.startsWith(dir)) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          const module = server.moduleGraph.getModuleById(RESOLVED)
          if (module) server.moduleGraph.invalidateModule(module)
          server.ws.send({ type: 'full-reload' })
        }, 100)
      })
    },
  }
}
