// Page content as a list of blocks: a simplified version of Notion's block
// model. Today the blocks are written by hand in src/data/dummy.ts; later a
// build-time script will map each project's Notion page to this same shape,
// so the project page renders Notion content without changes.

// A run of text with optional formatting (Notion "rich text").
export interface RichText {
  text: string
  href?: string
  bold?: boolean
  italic?: boolean
  code?: boolean
}

interface BlockBase {
  id: string // Notion block id later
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
