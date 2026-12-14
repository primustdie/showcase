import type { Block } from './blocks'

// Content models. Field names mirror the planned Notion database properties,
// so swapping dummy data for Notion data later won't touch the components.

export type SocialPlatform = 'github' | 'linkedin' | 'instagram' | 'dribbble' | 'x' | 'email'

export interface SocialLink {
  platform: SocialPlatform
  label: string
  url: string
}

export interface Profile {
  name: string
  role: string
  currentRole: string // short, shown in the hero: "I'm a {currentRole}"
  location: string
  timezone: string // IANA zone, e.g. "Asia/Jakarta"
  timezoneLabel?: string // shown after the clock, e.g. 'WITA'
  tagline: string // hero intro, beside the name
  heroNote: string // hero note, beside the role
  bio: string
  email: string
  avatar?: string
  available: boolean
  cvUrl?: string // e.g. "/cv.pdf" (file in public/); shows a Download CV button in the hero
  socials: SocialLink[]
}

export interface Project {
  id: string
  slug: string
  title: string
  summary: string
  description: string
  year: number
  client?: string
  role: string
  tags: string[]
  cover: string
  coverSize?: { width: number; height: number } // real pixel size, so the page reserves the right space
  liveUrl?: string
  repoUrl?: string
  featured: boolean
  order: number
  notionPageId?: string // source page once content comes from Notion
  content: Block[] // the case study shown on /work/:slug
}

export interface Experience {
  id: string
  company: string
  position: string
  startDate: string // ISO date, e.g. "2024-03-01"
  endDate?: string // undefined = present
  description: string
  order: number
}

export interface Skill {
  id: string
  name: string
  icon?: string // key in src/lib/icons.ts
  category: 'frontend' | 'backend' | 'design' | 'tools'
}

export type ToolCategory = 'editor' | 'devops' | 'ai' | 'productivity'

export interface Tool {
  id: string
  name: string
  icon: string // key in src/lib/icons.ts
  category: ToolCategory
  order: number
}
