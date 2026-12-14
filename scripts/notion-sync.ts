// Pulls site content from Notion into src/data/notion.json, and downloads
// images and files into public/notion/ (Notion's file links expire after an
// hour, so they can't be linked to directly).
//
//   bun run sync          (also runs automatically before `bun run build`)
//
// Needs NOTION_API_KEY and NOTION_ROOT_PAGE in .env (Bun loads it). Without
// them it does nothing and the site uses src/data/dummy.ts.
//
// The root page holds three inline databases, found by title:
//   Information  one row: profile, hero texts, CV, photo, social links
//   Projects     one row per project; the row's page body is the case study
//   Experience   one row per role
// Columns are matched by name, ignoring case, spaces and underscores, so
// "Hero Text 1", "hero_text_1" and "HeroText1" all work.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import type { Block, RichText } from '../src/types/blocks'
import type { Experience, Profile, Project, SocialLink, SocialPlatform } from '../src/types/content'

const ROOT = join(import.meta.dir, '..')
const OUT_JSON = join(ROOT, 'src/data/notion.json')
const ASSET_DIR = join(ROOT, 'public/notion')
const ASSET_URL = '/notion'

const KEY = process.env.NOTION_API_KEY
const ROOT_PAGE = process.env.NOTION_ROOT_PAGE?.match(/([0-9a-f]{32})(?:[?#/]|$)/i)?.[1]

if (!KEY || !ROOT_PAGE) {
  console.warn('[notion] NOTION_API_KEY / NOTION_ROOT_PAGE not set: skipping sync (the site uses dummy data).')
  process.exit(0)
}

// ── Notion API ──────────────────────────────────────────────────────────────

type Json = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

async function api(path: string, body?: unknown): Promise<Json> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.notion.com/v1/${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${KEY}`, 'Notion-Version': '2025-09-03', 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 429 && attempt < 5) {
      await Bun.sleep(Number(res.headers.get('retry-after') ?? 1) * 1000)
      continue
    }
    const json = (await res.json()) as Json
    if (!res.ok) throw new Error(`Notion ${path}: ${res.status} ${json.code}: ${json.message}`)
    return json
  }
}

// Every result of a paginated endpoint.
async function all(path: string, body?: Json): Promise<Json[]> {
  const results: Json[] = []
  let cursor: string | undefined
  do {
    const page = body
      ? await api(path, { ...body, page_size: 100, start_cursor: cursor })
      : await api(`${path}?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`)
    results.push(...page.results)
    cursor = page.has_more ? page.next_cursor : undefined
  } while (cursor)
  return results
}

async function queryDatabase(databaseId: string): Promise<Json[]> {
  const db = await api(`databases/${databaseId}`)
  const rows: Json[] = []
  for (const source of db.data_sources) rows.push(...(await all(`data_sources/${source.id}/query`, {})))
  return rows
}

// ── Property helpers ────────────────────────────────────────────────────────

const norm = (s: string) => s.toLowerCase().replace(/[\s_-]/g, '')

function prop(row: Json, ...names: string[]): Json | undefined {
  const wanted = names.map(norm)
  for (const [name, value] of Object.entries(row.properties as Json)) if (wanted.includes(norm(name))) return value
}

const plain = (rich: Json[] = []) => rich.map((t) => t.plain_text).join('').trim()

function text(row: Json, ...names: string[]): string {
  const p = prop(row, ...names)
  if (!p) return ''
  switch (p.type) {
    case 'title':
    case 'rich_text':
      return plain(p[p.type])
    case 'select':
    case 'status':
      return p[p.type]?.name ?? ''
    case 'url':
    case 'email':
    case 'phone_number':
      return (p[p.type] ?? '').trim()
    case 'number':
      return p.number == null ? '' : String(p.number)
    case 'files':
      return fileUrl(p.files[0]) ?? ''
    default:
      return ''
  }
}

const list = (row: Json, ...names: string[]): string[] => prop(row, ...names)?.multi_select?.map((o: Json) => o.name) ?? []
const checkbox = (row: Json, ...names: string[]): boolean | undefined => prop(row, ...names)?.checkbox
const date = (row: Json, ...names: string[]): { start?: string; end?: string } => prop(row, ...names)?.date ?? {}
const files = (row: Json, ...names: string[]): Json[] => prop(row, ...names)?.files ?? []

function fileUrl(file?: Json): string | undefined {
  if (!file) return undefined
  return file.type === 'external' ? file.external.url : file.file?.url
}

const withProtocol = (url: string) => (!url || /^[a-z]+:/i.test(url) ? url : `https://${url}`)

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// ── Assets ──────────────────────────────────────────────────────────────────

const used = new Set<string>()

// Name files by a hash of the source URL without its (expiring) signature, so
// an unchanged file is not downloaded again.
const assetName = (url: string, ext: string) =>
  `${createHash('sha1').update(url.split('?')[0]).digest('hex').slice(0, 16)}${ext}`

async function fetchBytes(url: string): Promise<Buffer> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`download failed (${res.status}): ${url.split('?')[0]}`)
  return Buffer.from(await res.arrayBuffer())
}

interface Image {
  src: string
  width: number
  height: number
}

// Download an image, resize it to at most `maxWidth` and save it as WebP.
async function saveImage(url: string, maxWidth: number): Promise<Image> {
  const name = assetName(url, `-${maxWidth}.webp`)
  const path = join(ASSET_DIR, name)
  used.add(name)
  if (!existsSync(path)) {
    await sharp(await fetchBytes(url))
      .rotate() // respect camera orientation
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path)
  }
  const { width = maxWidth, height = maxWidth } = await sharp(path).metadata()
  return { src: `${ASSET_URL}/${name}`, width, height }
}

async function saveFile(url: string, ext: string): Promise<string> {
  const name = assetName(url, ext)
  const path = join(ASSET_DIR, name)
  used.add(name)
  if (!existsSync(path)) await writeFile(path, await fetchBytes(url))
  return `${ASSET_URL}/${name}`
}

// ── Page body → blocks ──────────────────────────────────────────────────────

const rich = (items: Json[] = []): RichText[] =>
  items
    .filter((t) => t.plain_text)
    .map((t) => ({
      text: t.plain_text,
      ...(t.href ? { href: t.href } : {}),
      ...(t.annotations?.bold ? { bold: true } : {}),
      ...(t.annotations?.italic ? { italic: true } : {}),
      ...(t.annotations?.code ? { code: true } : {}),
    }))

async function pageBlocks(pageId: string, title: string): Promise<Block[]> {
  const out: Block[] = []
  for (const b of await all(`blocks/${pageId}/children`)) {
    const id = b.id as string
    const last = out.at(-1)
    switch (b.type) {
      case 'paragraph': {
        const text = rich(b.paragraph.rich_text)
        if (text.length) out.push({ id, type: 'paragraph', text })
        break
      }
      case 'heading_1':
      case 'heading_2':
      case 'heading_3':
        out.push({ id, type: 'heading', level: b.type === 'heading_3' ? 3 : 2, text: rich(b[b.type].rich_text) })
        break
      case 'bulleted_list_item':
      case 'numbered_list_item': {
        const ordered = b.type === 'numbered_list_item'
        const item = rich(b[b.type].rich_text)
        // Notion stores each list item separately; group consecutive ones.
        if (last?.type === 'list' && last.ordered === ordered) last.items.push(item)
        else out.push({ id, type: 'list', ordered, items: [item] })
        break
      }
      case 'quote':
        out.push({ id, type: 'quote', text: rich(b.quote.rich_text) })
        break
      case 'callout':
        out.push({ id, type: 'callout', icon: b.callout.icon?.emoji, text: rich(b.callout.rich_text) })
        break
      case 'code':
        out.push({ id, type: 'code', language: b.code.language, code: plain(b.code.rich_text) })
        break
      case 'divider':
        out.push({ id, type: 'divider' })
        break
      case 'image': {
        const url = fileUrl(b.image)
        if (!url) break
        const caption = rich(b.image.caption)
        const img = await saveImage(url, 1600)
        out.push({ id, type: 'image', ...img, alt: plain(b.image.caption) || title, ...(caption.length ? { caption } : {}) })
        break
      }
      default:
        console.warn(`[notion]   skipped unsupported block "${b.type}" in "${title}"`)
    }
  }
  return out
}

// ── Databases → site content ────────────────────────────────────────────────

const SOCIALS: { platform: SocialPlatform; label: string; columns: string[] }[] = [
  { platform: 'github', label: 'GitHub', columns: ['github_url', 'github'] },
  { platform: 'linkedin', label: 'LinkedIn', columns: ['linkedin_url', 'linkedin'] },
  { platform: 'instagram', label: 'Instagram', columns: ['instagram_url', 'instagram'] },
  { platform: 'x', label: 'X', columns: ['x_url', 'twitter_url', 'x'] },
  { platform: 'dribbble', label: 'Dribbble', columns: ['dribbble_url', 'dribbble'] },
]

async function readProfile(rows: Json[]): Promise<Partial<Profile>> {
  const row = rows[0]
  if (!row) return {}
  const profile: Partial<Profile> = {}
  const set = <K extends keyof Profile>(key: K, value: Profile[K] | '' | undefined) => {
    if (value !== '' && value !== undefined) profile[key] = value as Profile[K]
  }

  set('name', text(row, 'Username', 'Name'))
  set('currentRole', text(row, 'Job'))
  set('role', text(row, 'Role', 'Job'))
  set('tagline', text(row, 'Hero Text 1'))
  set('heroNote', text(row, 'Hero Text 2'))
  set('bio', text(row, 'About Text', 'About'))
  set('email', text(row, 'Email'))
  set('location', text(row, 'Location'))
  const status = text(row, 'Status')
  if (status) profile.available = /open/i.test(status)

  const photo = fileUrl(files(row, 'Profile Picture', 'Photo')[0])
  if (photo) profile.avatar = (await saveImage(photo, 900)).src
  const cv = fileUrl(files(row, 'CV')[0])
  if (cv) profile.cvUrl = await saveFile(cv, '.pdf')

  const socials: SocialLink[] = []
  for (const s of SOCIALS) {
    const url = withProtocol(text(row, ...s.columns))
    if (url) socials.push({ platform: s.platform, label: s.label, url })
  }
  if (socials.length) profile.socials = socials
  return profile
}

async function readProjects(rows: Json[]): Promise<Project[]> {
  const live = rows.filter((r) => !/not started/i.test(text(r, 'status')) && text(r, 'name'))
  // Order by the "order" column (smallest first). Projects without one go
  // last; ties are broken by start date, newest first.
  const rank = (r: Json) => {
    const n = prop(r, 'order')?.number
    return typeof n === 'number' ? n : Infinity
  }
  const newest = (a: Json, b: Json) => (date(b, 'start_date').start ?? '').localeCompare(date(a, 'start_date').start ?? '')
  live.sort((a, b) => rank(a) - rank(b) || newest(a, b))
  const hasFeatured = live.some((r) => checkbox(r, 'featured') !== undefined)
  const slugs = new Set<string>()

  const projects: Project[] = []
  for (const [i, row] of live.entries()) {
    const title = text(row, 'name')
    let slug = text(row, 'slug') || slugify(title) || row.id
    while (slugs.has(slug)) slug += '-2'
    slugs.add(slug)
    console.log(`[notion]   project: ${title}`)

    const coverUrl = fileUrl(files(row, 'cover')[0]) ?? fileUrl(row.cover)
    const coverImage = coverUrl ? await saveImage(coverUrl, 1600) : undefined
    const description = text(row, 'description')
    const start = date(row, 'start_date').start
    projects.push({
      id: row.id,
      slug,
      title,
      summary: description,
      description,
      year: start ? Number(start.slice(0, 4)) : new Date().getFullYear(),
      client: text(row, 'client') || undefined,
      role: text(row, 'Role'),
      tags: list(row, 'tech'),
      cover: coverImage?.src ?? `https://picsum.photos/seed/${slug}/1200/800`, // no cover yet: placeholder
      coverSize: coverImage ? { width: coverImage.width, height: coverImage.height } : { width: 1200, height: 800 },
      liveUrl: withProtocol(text(row, 'deploy_url', 'live_url')) || undefined,
      repoUrl: withProtocol(text(row, 'github_repository', 'repo_url')) || undefined,
      // A "featured" checkbox column wins; otherwise the first 3 in order are featured.
      featured: hasFeatured ? Boolean(checkbox(row, 'featured')) : i < 3,
      order: i + 1,
      notionPageId: row.id,
      content: await pageBlocks(row.id, title),
    })
  }
  return projects
}

function readExperiences(rows: Json[]): Experience[] {
  const today = new Date().toISOString().slice(0, 10)
  return rows
    .map((row) => {
      const { start = '', end } = date(row, 'Date')
      return {
        id: row.id,
        position: text(row, 'Name'),
        company: text(row, 'Company'),
        description: text(row, 'Description'),
        startDate: start.slice(0, 10),
        // An end date in the future means the role is ongoing ("Now").
        endDate: end && end.slice(0, 10) <= today ? end.slice(0, 10) : undefined,
        order: 0,
      }
    })
    .filter((e) => e.position)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))
    .map((e, i) => ({ ...e, order: i + 1 }))
}

// ── Run ─────────────────────────────────────────────────────────────────────

const started = performance.now()
await mkdir(ASSET_DIR, { recursive: true })

const databases = new Map<string, string>()
for (const b of await all(`blocks/${ROOT_PAGE}/children`)) {
  if (b.type === 'child_database') databases.set(norm(b.child_database.title), b.id)
}
const need = (title: string) => {
  const id = databases.get(norm(title))
  if (!id) throw new Error(`[notion] no inline database named "${title}" on the root page (found: ${[...databases.keys()].join(', ')})`)
  return id
}

console.log('[notion] reading Information…')
const profile = await readProfile(await queryDatabase(need('Information')))
console.log('[notion] reading Projects…')
const projects = await readProjects(await queryDatabase(need('Projects')))
console.log('[notion] reading Experience…')
const experiences = readExperiences(await queryDatabase(need('Experience')))

await writeFile(OUT_JSON, JSON.stringify({ syncedAt: new Date().toISOString(), profile, projects, experiences }, null, 2) + '\n')

// Remove files no longer referenced.
for (const name of await readdir(ASSET_DIR)) if (!used.has(name)) await rm(join(ASSET_DIR, name))

console.log(
  `[notion] synced ${projects.length} projects, ${experiences.length} experiences, ${used.size} files in ${Math.round(performance.now() - started)} ms`,
)
