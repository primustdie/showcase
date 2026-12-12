export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const META_COLORS: Record<Theme, string> = { light: '#f1eee8', dark: '#0c0c0c' }

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme])
}

// Switch theme and remember the choice. When supported, the new theme is
// revealed as a circle growing from (x, y), e.g. the toggle button.
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  localStorage.setItem(STORAGE_KEY, theme)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced || !origin) {
    apply(theme)
    return
  }

  const { x, y } = origin
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const transition = document.startViewTransition(() => apply(theme))
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  })
}

// Follow the OS setting while the user hasn't picked a theme themselves.
export function watchSystemTheme(onChange: (t: Theme) => void) {
  const mq = window.matchMedia('(prefers-color-scheme: light)')
  const handler = (e: MediaQueryListEvent) => {
    if (localStorage.getItem(STORAGE_KEY)) return
    const t: Theme = e.matches ? 'light' : 'dark'
    apply(t)
    onChange(t)
  }
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}
