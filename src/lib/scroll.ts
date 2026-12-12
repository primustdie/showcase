// Smooth scrolling with Lenis, driven by GSAP's ticker so Lenis and
// ScrollTrigger update in the same frame (no jitter, one rAF loop).
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'

let lenis: Lenis | null = null

export function initSmoothScroll() {
  if (lenis) return () => {}

  // Anchor links are handled by lib/navigation.ts, not Lenis.
  lenis = new Lenis({ autoRaf: false, lerp: 0.1 })
  lenis.on('scroll', ScrollTrigger.update)

  const tick = (time: number) => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

// Scroll to a position, a "#id" selector or an element. `immediate` jumps
// without animating (used when a new page is shown).
export function scrollTo(target: number | string | HTMLElement, { immediate = false } = {}) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
  if (el === null) return
  if (lenis) {
    if (immediate) lenis.resize() // the page content may have just changed
    lenis.scrollTo(el, { duration: 1.4, immediate, force: true })
    return
  }
  if (typeof el === 'number') window.scrollTo({ top: el })
  else el.scrollIntoView()
}
