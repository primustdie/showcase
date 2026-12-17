// Page content as a list of blocks. scripts/content-plugin.ts turns each
// project's Markdown into this shape, and components/blocks renders it.

// A run of text with optional formatting (bold, italic, code, link).
export interface RichText {
  text: string
  href?: string
  bold?: boolean
  italic?: boolean
  code?: boolean
}

interface BlockBase {
  id: string
}

export type Block = BlockBase &
  (
    | { type: 'heading'; level: 2 | 3; text: RichText[] }
    | { type: 'paragraph'; text: RichText[] }
    | { type: 'list'; ordered: boolean; items: RichText[][] }
    | { type: 'quote'; text: RichText[] }
    | { type: 'callout'; icon?: string; text: RichText[] }
    | { type: 'image'; src: string; alt: string; width: number; height: number; caption?: RichText[] }
    | { type: 'code'; language: string; code: string }
    | { type: 'divider' }
  )
