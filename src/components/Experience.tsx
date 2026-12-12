import { useRef } from 'react'
import { useRevealLines } from '../hooks/useReveal'
import { gsap, MOTION_OK, useGSAP } from '../lib/gsap'
import type { Experience as ExperienceItem } from '../types/content'
import './Experience.css'

const year = (iso: string) => new Date(iso).getFullYear()

export function Experience({ items }: { items: ExperienceItem[] }) {
  const ref = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useRevealLines(titleRef)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>('.exp__row').forEach((row) => {
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
            .from(row, { '--line-scale': 0, duration: 1.4, ease: 'expo.inOut' })
            .from(row.children, { y: 28, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.06 }, '<0.3')
        })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="exp container">
      <div className="section-head">
        <h2 ref={titleRef} className="section-title">
          Experience
        </h2>
      </div>

      <ol className="exp__list">
        {items.map((item) => (
          <li key={item.id} className="exp__row">
            <span className="exp__period label">
              {year(item.startDate)} – {item.endDate ? year(item.endDate) : 'Now'}
            </span>
            <div>
              <h3 className="exp__position">{item.position}</h3>
              <p className="exp__company serif">{item.company}</p>
            </div>
            <p className="exp__desc">{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
