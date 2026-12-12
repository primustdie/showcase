import type { Block, RichText } from '../../types/blocks'
import './Blocks.css'

// Renders page content blocks (see types/blocks.ts). Notion-compatible shape.

function Text({ value }: { value: RichText[] }) {
  return (
    <>
      {value.map((run, i) => {
        let node: React.ReactNode = run.text
        if (run.code) node = <code>{node}</code>
        if (run.italic) node = <em>{node}</em>
        if (run.bold) node = <strong>{node}</strong>
        if (run.href) {
          const external = /^https?:\/\//.test(run.href)
          node = (
            <a href={run.href} className="link-line" {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
              {node}
            </a>
          )
        }
        return <span key={i}>{node}</span>
      })}
    </>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'heading':
      return block.level === 2 ? (
        <h2 className="b-h2">
          <Text value={block.text} />
        </h2>
      ) : (
        <h3 className="b-h3">
          <Text value={block.text} />
        </h3>
      )
    case 'paragraph':
      return (
        <p className="b-p">
          <Text value={block.text} />
        </p>
      )
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul'
      return (
        <List className={`b-list${block.ordered ? ' is-ordered' : ''}`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Text value={item} />
            </li>
          ))}
        </List>
      )
    }
    case 'quote':
      return (
        <blockquote className="b-quote serif">
          <Text value={block.text} />
        </blockquote>
      )
    case 'callout':
      return (
        <aside className="b-callout">
          {block.icon && (
            <span className="b-callout__icon" aria-hidden>
              {block.icon}
            </span>
          )}
          <p>
            <Text value={block.text} />
          </p>
        </aside>
      )
    case 'image':
      return (
        <figure className="b-image">
          <div className="b-image__frame">
            <img src={block.src} alt={block.alt} width={block.width} height={block.height} loading="lazy" decoding="async" />
          </div>
          {block.caption && (
            <figcaption className="label">
              <Text value={block.caption} />
            </figcaption>
          )}
        </figure>
      )
    case 'code':
      return (
        <pre className="b-code" data-language={block.language}>
          <code>{block.code}</code>
        </pre>
      )
    case 'divider':
      return <hr className="b-divider" />
  }
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="blocks">
      {blocks.map((block) => (
        <BlockView key={block.id} block={block} />
      ))}
    </div>
  )
}
