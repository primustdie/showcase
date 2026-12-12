// Client-side navigation with a page transition and scroll restoration.
//
// go(to) covers the screen with a panel, switches the route, and the new
// page calls usePageEnter() once it has rendered: that positions the scroll
// (top, a #hash, or the saved spot when going back) and lifts the panel.
import { useEffect } from 'react'
import { navigate } from 'wouter/use-browser-location'
import { gsap, ScrollTrigger } from './gsap'
import { scrollTo } from './scroll'

type NavType = 'initial' | 'push' | 'pop'

let overlay: HTMLElement | null = null
let busy = false
let navType: NavType = 'initial'
let currentPath = window.location.pathname
const savedScroll = new Map<string, number>()

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

// Back/forward: remember where we were before the route changes. This listener
// is registered before the router's, so scrollY still belongs to the old page.
window.addEventListener('popstate', () => {
  savedScroll.set(currentPath, window.scrollY)
  navType = 'pop'
})

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// The project page is a separate chunk; fetch it ahead of time.
export const loadProjectPage = () => import('../pages/ProjectPage')

export function registerOverlay(el: HTMLElement | null) {
  overlay = el
  // Parked below the screen. Set here (before first paint) rather than in CSS,
  // so GSAP owns the transform and doesn't stack a CSS offset onto its own.
  if (el) gsap.set(el, { yPercent: 100 })
}

export async function go(to: string) {
  const url = new URL(to, window.location.href)

  // Same page: just scroll.
  if (url.pathname === window.location.pathname) {
    if (url.hash) {
      history.replaceState(history.state, '', url.hash)
      scrollTo(url.hash)
    } else scrollTo(0)
    return
  }
  if (busy) return
  busy = true

  if (url.pathname.startsWith('/work/')) await loadProjectPage()
  savedScroll.set(currentPath, window.scrollY)

  if (overlay && !reducedMotion()) {
    await gsap.fromTo(overlay, { yPercent: 100 }, { yPercent: 0, duration: 0.65, ease: 'power4.inOut' })
  }
  navType = 'push'
  navigate(url.pathname + url.hash)
}

// Call once in each page component. Runs after the page has rendered.
export function usePageEnter(title: string) {
  useEffect(() => {
    document.title = title

    // Wait one frame so layout and every ScrollTrigger exist, then position.
    // (Read navType inside the frame: React StrictMode runs effects twice in
    // development, and the first run's frame is cancelled.)
    const frame = requestAnimationFrame(() => {
      const type = navType
      navType = 'pop' // anything not started by go() is browser back/forward
      currentPath = window.location.pathname

      ScrollTrigger.refresh()
      const hash = window.location.hash
      if (type === 'pop') scrollTo(savedScroll.get(currentPath) ?? 0, { immediate: true })
      else if (hash) scrollTo(hash, { immediate: true })
      else if (type === 'push') scrollTo(0, { immediate: true })

      if (overlay && busy) {
        gsap.to(overlay, {
          yPercent: -100,
          duration: 0.7,
          ease: 'power4.inOut',
          delay: 0.05,
          onComplete: () => {
            gsap.set(overlay, { yPercent: 100 })
            busy = false
          },
        })
      } else busy = false
    })
    return () => cancelAnimationFrame(frame)
  }, [title])
}
