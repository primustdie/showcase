import { useEffect, useState } from 'react'
import { getTheme, setTheme, watchSystemTheme, type Theme } from '../lib/theme'
import './ThemeToggle.css'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setState] = useState<Theme>(getTheme)

  useEffect(() => watchSystemTheme(setState), [])

  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        setTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 })
        setState(next)
      }}
    >
      <span className="theme-toggle__icon" data-theme={theme} aria-hidden />
    </button>
  )
}
