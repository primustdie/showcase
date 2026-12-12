import { useRef, useState } from 'react'
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from '../lib/gsap'
import type { Project } from '../types/content'
import { TLink } from './TLink'
import './Archive.css'

// Full project index. On desktop, a preview image follows the cursor.
export function Archive({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MOTION_OK, () => {
        gsap.from('.archive__row', {
          '--line-scale': 0,
          y: 24,
          autoAlpha: 0,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.08,
          scrollTrigger: { trigger: '.archive__list', start: 'top 85%', once: true },
        })
      })

      mm.add(FINE_POINTER, () => {
        const preview = ref.current?.querySelector<HTMLElement>('.archive__preview')
        if (!preview) return
        const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' })
        const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' })
        const move = (e: PointerEvent) => {
          xTo(e.clientX)
          yTo(e.clientY)
        }
        window.addEventListener('pointermove', move, { passive: true })
        return () => window.removeEventListener('pointermove', move)
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="archive" className="archive container" onPointerLeave={() => setActive(null)}>
      <div className="section-head">
        <h2 className="label">(All projects)</h2>
      </div>

      <ul className="archive__list">
        {projects.map((project, i) => (
          <li key={project.id} className="archive__row">
            <TLink
              to={`/work/${project.slug}`}
              className="archive__link"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <span className="archive__title">{project.title}</span>
              <span className="archive__role">{project.role}</span>
              <span className="archive__year">{project.year}</span>
            </TLink>
          </li>
        ))}
      </ul>

      <div className={`archive__preview${active !== null ? ' is-visible' : ''}`} aria-hidden>
        <div className="archive__track" style={{ transform: `translateY(${-(active ?? 0) * 100}%)` }}>
          {projects.map((project) => (
            <img key={project.id} src={project.cover} alt="" width={1200} height={800} loading="lazy" decoding="async" />
          ))}
        </div>
      </div>
    </section>
  )
}
