// Single entry point for site content. Components import from here only.
//
// Profile, projects and experience come from Notion (src/data/notion.json,
// written by `bun run sync`). Without that file (no Notion key) everything
// falls back to src/data/dummy.ts. Skills and tools always come from dummy.ts.
import * as dummy from '../data/dummy'
import type { Experience, Profile, Project, Skill, Tool } from '../types/content'

interface NotionData {
  profile: Partial<Profile>
  projects: Project[]
  experiences: Experience[]
}

// Glob instead of a plain import, so a missing file is not a build error.
const notion = Object.values(
  import.meta.glob<NotionData>('../data/notion.json', { eager: true, import: 'default' }),
)[0]

// Notion fields override the dummy profile; ones not in Notion (e.g. email,
// timezone) keep their dummy.ts values.
const profile: Profile = { ...dummy.profile, ...notion?.profile }
const projects = notion?.projects.length ? notion.projects : dummy.projects
const experiences = notion?.experiences.length ? notion.experiences : dummy.experiences
const { skills, tools } = dummy

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order

export function getProfile(): Profile {
  return profile
}

export function getProjects(): Project[] {
  return [...projects].sort(byOrder)
}

export function getFeaturedProjects(): Project[] {
  return getProjects().filter((p) => p.featured)
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

// The project after this one (wraps around), for the "Next project" link.
export function getNextProject(slug: string): Project | undefined {
  const list = getProjects()
  const i = list.findIndex((p) => p.slug === slug)
  return i === -1 ? undefined : list[(i + 1) % list.length]
}

export function getExperiences(): Experience[] {
  return [...experiences].sort(byOrder)
}

export function getSkills(): Skill[] {
  return skills
}

export function getTools(): Tool[] {
  return [...tools].sort(byOrder)
}
