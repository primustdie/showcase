import { useRef } from 'react'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap'
import { ICONS } from '../lib/icons'
import type { Skill } from '../types/content'
import './Marquee.css'

// Endless strip of skills. Scrolling speeds it up and flips its direction.
export function Marquee({ skills }: { skills: Skill[] }) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 })
        // Start deep into the loop so it can also run backwards without hitting time 0.
        loop.totalTime(loop.duration() * 1000)

        let direction = 1
        ScrollTrigger.create({
          trigger: ref.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            direction = self.direction
            const boost = Math.min(Math.abs(self.getVelocity()) / 250, 6)
            gsap.to(loop, { timeScale: direction * (1 + boost), duration: 0.2, overwrite: true })
            gsap.to(loop, { timeScale: direction, duration: 1.2, delay: 0.2, ease: 'power2.out' })
          },
        })
      })
    },
    { scope: ref },
  )

  // One half of the track repeats the list until it is wider than any screen;
  // the track holds two halves so the loop can wrap seamlessly at -50%.
  const half = Array.from({ length: Math.max(1, Math.ceil(12 / Math.max(skills.length, 1))) }, () => skills).flat()
  const items = [...half, ...half]

  return (
    <section ref={ref} className="marquee" aria-label="Skills">
      <ul className="sr-only">
        {skills.map((s) => (
          <li key={s.id}>{s.name}</li>
        ))}
      </ul>
      <div className="marquee__track" aria-hidden>
        {items.map((s, i) => (
          <span key={`${s.id}-${i}`} className="marquee__item">
            {s.icon && ICONS[s.icon] && (
              <svg className="marquee__icon" viewBox="0 0 24 24">
                <path d={ICONS[s.icon].path} />
              </svg>
            )}
            {s.name}
            <span className="marquee__sep">✦</span>
          </span>
        ))}
      </div>
    </section>
  )
}
