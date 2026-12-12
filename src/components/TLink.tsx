import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { go, loadProjectPage } from '../lib/navigation'

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }

// Internal link: "/work/slug", "/#section" or "#section". Plain clicks go
// through the page transition; modified clicks (new tab etc.) behave normally.
export function TLink({ to, onClick, onPointerEnter, children, ...rest }: Props) {
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(to)
  }

  return (
    <a
      href={to}
      onClick={handleClick}
      onPointerEnter={(e) => {
        if (to.startsWith('/work/')) loadProjectPage()
        onPointerEnter?.(e)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
