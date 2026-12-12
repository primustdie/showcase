// Single entry point for site content. Components import from here only.
// Today it serves dummy data; later swap the source to Notion-generated JSON
// without changing any component.
import { experiences, profile, projects, skills, tools } from '../data/dummy'
import type { Experience, Profile, Project, Skill, Tool } from '../types/content'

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
