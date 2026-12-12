import { useEffect, useRef } from 'react'
import { FINE_POINTER, gsap, MOTION_OK } from '../lib/gsap'

// Dot grid that fills its parent (the hero). Dots near the cursor are pushed
// away, grow and brighten, then ease back once the cursor leaves. The parent
// must be position: relative; it may move (parallax), so the cursor is mapped
// through the canvas's live position.
//
// Performance: the resting grid is drawn once to an offscreen canvas and
// copied each frame; only dots inside the cursor radius (~100) are redrawn.
// The loop runs on GSAP's ticker only while something is moving.

const SPACING = 40 // px between dots
const DOT = 1.1 // resting dot radius, px
const RADIUS = 160 // cursor influence radius, px
const PUSH = 16 // max displacement, px
const GROW = 1.6 // extra radius multiplier at the cursor
const BASE_ALPHA = 0.2
const PEAK_ALPHA = 0.95
const TAU = Math.PI * 2

export function DotField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const base = document.createElement('canvas')
    const bctx = base.getContext('2d')!
    const interactive = matchMedia(FINE_POINTER).matches && matchMedia(MOTION_OK).matches

    let w = 0
    let h = 0
    let dpr = 1
    let ox = 0 // grid offset so it is centred in the viewport
    let oy = 0
    let color = '#fff'
    const pointer = { x: 0, y: 0 }
    const smooth = { x: 0, y: 0 }
    let strength = 0 // 0 = no influence, 1 = full
    let target = 0
    let running = false
    let seenPointer = false
    const client = { x: 0, y: 0 } // last cursor position in viewport coords

    const readColor = () => {
      color = getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#fff'
    }

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      for (const c of [canvas, base]) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      ox = ((w % SPACING) + SPACING) / 2
      oy = ((h % SPACING) + SPACING) / 2

      bctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bctx.clearRect(0, 0, w, h)
      bctx.fillStyle = color
      bctx.globalAlpha = BASE_ALPHA
      bctx.beginPath()
      for (let y = oy; y < h; y += SPACING) {
        for (let x = ox; x < w; x += SPACING) {
          bctx.moveTo(x + DOT, y)
          bctx.arc(x, y, DOT, 0, TAU)
        }
      }
      bctx.fill()
      draw()
    }

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      // Zero-sized while detached or hidden (e.g. during a page change).
      if (base.width === 0 || base.height === 0) return
      ctx.drawImage(base, 0, 0)
      if (strength < 0.001) return

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const { x: px, y: py } = smooth
      const x0 = ox + Math.max(0, Math.ceil((px - RADIUS - ox) / SPACING)) * SPACING
      const y0 = oy + Math.max(0, Math.ceil((py - RADIUS - oy) / SPACING)) * SPACING
      const x1 = Math.min(w, px + RADIUS)
      const y1 = Math.min(h, py + RADIUS)

      // Pass 1: erase the resting dots inside the radius.
      const pad = DOT + 1
      for (let y = y0; y <= y1; y += SPACING) {
        for (let x = x0; x <= x1; x += SPACING) {
          if (Math.hypot(x - px, y - py) <= RADIUS) ctx.clearRect(x - pad, y - pad, pad * 2, pad * 2)
        }
      }

      // Pass 2: draw them displaced, larger and brighter.
      ctx.fillStyle = color
      for (let y = y0; y <= y1; y += SPACING) {
        for (let x = x0; x <= x1; x += SPACING) {
          const dx = x - px
          const dy = y - py
          const d = Math.hypot(dx, dy)
          if (d > RADIUS) continue
          const f = 1 - d / RADIUS
          const e = f * f * (3 - 2 * f) * strength // smoothstep falloff
          const k = d > 0.0001 ? (PUSH * e) / d : 0
          ctx.globalAlpha = BASE_ALPHA + (PEAK_ALPHA - BASE_ALPHA) * e
          ctx.beginPath()
          ctx.arc(x + dx * k, y + dy * k, DOT * (1 + GROW * e), 0, TAU)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const tick = (_time: number, deltaMs: number) => {
      const t = Math.min(deltaMs / 16.67, 4)
      const follow = 1 - Math.pow(1 - 0.16, t)
      const fade = 1 - Math.pow(1 - 0.08, t)
      smooth.x += (pointer.x - smooth.x) * follow
      smooth.y += (pointer.y - smooth.y) * follow
      strength += (target - strength) * fade
      draw()

      const settled =
        Math.abs(pointer.x - smooth.x) < 0.1 &&
        Math.abs(pointer.y - smooth.y) < 0.1 &&
        Math.abs(target - strength) < 0.001
      if (settled) stop()
    }

    const start = () => {
      if (running) return
      running = true
      gsap.ticker.add(tick)
    }
    const stop = () => {
      running = false
      gsap.ticker.remove(tick)
    }

    // Viewport coords -> canvas coords (accounts for scroll and parallax).
    const mapPointer = () => {
      const r = canvas.getBoundingClientRect()
      pointer.x = client.x - r.left
      pointer.y = client.y - r.top
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      client.x = e.clientX
      client.y = e.clientY
      mapPointer()
      if (!seenPointer) {
        smooth.x = pointer.x
        smooth.y = pointer.y
        seenPointer = true
      }
      target = 1
      start()
    }
    const onLeave = (e: MouseEvent) => {
      if (e.relatedTarget) return
      target = 0
      start()
    }

    // The page moves under a still cursor while scrolling: keep the ring under it.
    const onScroll = () => {
      if (!seenPointer || target === 0) return
      mapPointer()
      start()
    }

    let resizeFrame = 0
    const onResize = () => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(build)
    }
    const resizeObserver = new ResizeObserver(onResize)

    // Repaint with the new colour when the theme changes.
    const themeObserver = new MutationObserver(() => {
      readColor()
      build()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    readColor()
    build()
    resizeObserver.observe(canvas)
    if (interactive) {
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      document.addEventListener('mouseout', onLeave)
    }

    return () => {
      stop()
      cancelAnimationFrame(resizeFrame)
      themeObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseout', onLeave)
    }
  }, [])

  // The wrapper stays put and fades the dots out at the bottom; the canvas
  // inside is what moves for the parallax.
  return (
    <div className="dot-field" aria-hidden>
      <canvas ref={ref} className="dot-field__canvas" />
    </div>
  )
}
