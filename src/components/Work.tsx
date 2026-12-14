import { useRef } from 'react'
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap'
import type { Project } from '../types/content'
import { TLink } from './TLink'
import './Work.css'

const pad = (n: number) => String(n).padStart(2, '0')

// The section pins and vertical scroll drives the track sideways.
// With reduced motion: a native, swipeable strip with scroll snapping instead.
export function Work({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const section = ref.current
        const track = section?.querySelector<HTMLElement>('.work__track')
        const bar = section?.querySelector<HTMLElement>('.work__bar-fill')
        const current = section?.querySelector<HTMLElement>('.work__current')
        if (!section || !track || !bar || !current) return

        const rail = section?.querySelector<HTMLElement>('.work__rail')
        if (!rail) return

        section.classList.add('is-pinned')
        const distance = () => track.scrollWidth - window.innerWidth
        // How far the strip glides before the pin and after it. With a
        // quadratic ease over one screen of scroll, the glide reaches (or
        // leaves) exactly the pinned speed at the hand-off: no sudden jolt.
        const glide = () => window.innerHeight / 2
        const SMOOTH = 0.8 // seconds the animation takes to catch up with the scroll
        let active = 0

        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          onUpdate() {
            // Driven by the (smoothed) animation, so bar and counter match what you see.
            const p = this.progress()
            bar.style.transform = `scaleX(${p})`
            const index = Math.min(projects.length - 1, Math.floor(p * projects.length))
            if (index !== active) {
              active = index
              current.textContent = pad(index + 1)
            }
          },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: SMOOTH,
            invalidateOnRefresh: true,
          },
        })

        // Lead-in: while the section scrolls up into view, the strip already
        // starts moving left, speeding up into the pinned motion.
        gsap.fromTo(
          rail,
          { x: () => glide() },
          {
            x: 0,
            ease: 'power1.in',
            scrollTrigger: { trigger: section, start: 'top bottom', end: 'top top', scrub: SMOOTH, invalidateOnRefresh: true },
          },
        )

        // Lead-out: after the last card the strip keeps drifting left and
        // slows to a stop while the section scrolls away.
        gsap.fromTo(
          rail,
          { x: 0 },
          {
            x: () => -glide(),
            ease: 'power1.out',
            immediateRender: false, // the lead-in owns the starting position
            scrollTrigger: {
              trigger: section,
              start: () => scroll.scrollTrigger!.end,
              end: () => scroll.scrollTrigger!.end + window.innerHeight,
              scrub: SMOOTH,
              invalidateOnRefresh: true,
            },
          },
        )

        // Wind: cards lean against the direction they travel, anchored at the
        // bottom, harder the faster the strip moves, then spring back upright.
        // Measured from what's on screen (track + glide), so it follows the
        // smoothed motion rather than raw wheel input.
        const links = gsap.utils.toArray<HTMLElement>('.work__link', section)
        gsap.set(links, { transformOrigin: '50% 100%' })
        const lean = gsap.quickTo(links, 'skewX', { duration: 0.6, ease: 'power3.out' })
        const MAX_SKEW = 12 // degrees
        const SKEW_PER_PX_S = 0.0065 // degrees per px/s of strip speed
        let lastX = 0
        let lastT = 0
        const wind = (time: number) => {
          const x = (gsap.getProperty(track, 'x') as number) + (gsap.getProperty(rail, 'x') as number)
          const dt = time - lastT
          if (lastT && dt > 0) {
            const speed = (x - lastX) / dt // px per second; negative = moving left
            lean(gsap.utils.clamp(-MAX_SKEW, MAX_SKEW, speed * SKEW_PER_PX_S))
          }
          lastX = x
          lastT = time
        }
        // Only measure while the section (lead-in to lead-out) is on screen.
        ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: () => scroll.scrollTrigger!.end + window.innerHeight,
          onToggle: (self) => {
            if (self.isActive) {
              lastT = 0
              gsap.ticker.add(wind)
            } else {
              gsap.ticker.remove(wind)
              lean(0)
            }
          },
        })

        // Inside each card the image drifts against the scroll direction.
        gsap.utils.toArray<HTMLElement>('.work__panel').forEach((panel) => {
          const img = panel.querySelector('.work__bg')
          if (!img) return
          gsap.fromTo(
            img,
            { xPercent: -7 },
            {
              xPercent: 7,
              ease: 'none',
              scrollTrigger: { trigger: panel, containerAnimation: scroll, start: 'left right', end: 'right left', scrub: true },
            },
          )
        })

        return () => {
          gsap.ticker.remove(wind)
          section.classList.remove('is-pinned')
        }
      })
    },
    { scope: ref, dependencies: [projects.length] },
  )

  return (
    <section ref={ref} id="work" className="work">
      <div className="work__head">
        <h2 className="section-title">
          Selected <span className="serif">work</span>
        </h2>
        <p className="work__count label" aria-hidden>
          <span className="work__current">01</span> / {pad(projects.length)}
        </p>
      </div>

      <div className="work__rail">
        <ol className="work__track">
          {projects.map((project, i) => (
            <li key={project.id} className="work__panel">
              <TLink
                to={`/work/${project.slug}`}
                className="work__link"
                aria-label={`${project.title}: ${project.summary}`}
              >
                <figure className="work__media">
                  {/* Back layer: the cover, enlarged and blurred to fill the card. */}
                  <img className="work__bg" src={project.cover} alt="" loading="lazy" decoding="async" />
                  {/* Front layer: the whole cover at its own proportions, never cropped. */}
                  <img
                    className="work__fg"
                    src={project.cover}
                    alt=""
                    width={project.coverSize?.width ?? 1200}
                    height={project.coverSize?.height ?? 800}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <div className="work__meta">
                  <span className="work__index label">{pad(i + 1)}</span>
                  <h3 className="work__title">{project.title}</h3>
                  <span className="work__year label">{project.year}</span>
                  <p className="work__summary">{project.summary}</p>
                  <ul className="work__tags">
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
              </div>
            </TLink>
          </li>
        ))}
        <li className="work__panel work__panel--end">
          <TLink to="#archive" className="work__end">
            <span className="work__end-title">
              All <span className="serif">projects</span>
            </span>
            <span className="work__end-arrow" aria-hidden>
              ↓
            </span>
          </TLink>
        </li>
      </ol>
      </div>

      <div className="work__bar" aria-hidden>
        <span className="work__bar-fill" />
      </div>
    </section>
  )
}
