// Skills (marquee) and tools (Toolkit section). They live in code because each
// one needs an icon from src/lib/icons.ts.
import type { Skill, Tool } from '../types/content'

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
