import { useRef } from 'react'
import { EASE, gsap, MOTION_OK, SplitText, useGSAP } from '../lib/gsap'
import type { Profile } from '../types/content'
import { DotField } from './DotField'
import { TLink } from './TLink'
import './Hero.css'

export function Hero({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // Big rows: letters rise out of each word's mask.
        const rows = gsap.utils.toArray<HTMLElement>('.hero__big')
        const tl = gsap.timeline({ defaults: { ease: EASE }, delay: 0.2 })
        rows.forEach((row, i) => {
          const { chars } = SplitText.create(row, { type: 'words,chars', mask: 'words' })
          tl.from(chars, { yPercent: 110, duration: 1.4, stagger: 0.025 }, i * 0.25)
        })
        tl.from('.hero__text', { y: 20, autoAlpha: 0, duration: 1.2, stagger: 0.12 }, 0.7)
          .from('.hero__cue', { autoAlpha: 0, duration: 1 }, 1.1)

        // On scroll the two rows slide apart in opposite directions.
        const scrub = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true }
        gsap.to('.hero__row--1', { xPercent: -12, ease: 'none', scrollTrigger: scrub })
        gsap.to('.hero__row--2', { xPercent: 12, ease: 'none', scrollTrigger: scrub })
        gsap.to('.hero__content', { autoAlpha: 0.15, ease: 'none', scrollTrigger: scrub })
        // Parallax: the dots travel at roughly half the scroll speed.
        gsap.to('.dot-field__canvas', { yPercent: 45, ease: 'none', scrollTrigger: scrub })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="top" className="hero container">
      <DotField />
      <div className="hero__content">
        <h1 className="sr-only">
          Hi! I’m {profile.name}, {profile.currentRole}
        </h1>

        <div className="hero__row hero__row--1">
          <p className="hero__big" aria-hidden>
            Hi! I’m {profile.name}
          </p>
          <p className="hero__text">{profile.tagline}</p>
        </div>

        <div className="hero__row hero__row--2">
          <div className="hero__text">
            <p>{profile.heroNote}</p>
            {(profile.cvUrl || profile.available) && (
              <div className="hero__actions">
                {profile.cvUrl && (
                  <a href={profile.cvUrl} download={`${profile.name} CV.pdf`} className="hero__cv">
                    <span className="hero__cv-label">Grab my CV</span>
                    <svg className="hero__cv-icon" viewBox="0 0 16 16" aria-hidden>
                      <path d="M8 2v9m0 0L4.5 7.5M8 11l3.5-3.5M3 14h10" />
                    </svg>
                  </a>
                )}
                {profile.available && (
                  <p className="hero__status">
                    <span className="hero__dot" aria-hidden /> Open to work
                  </p>
                )}
              </div>
            )}
          </div>
          <p className="hero__big hero__big--accent" aria-hidden>
            {profile.currentRole}
          </p>
        </div>
      </div>

      <TLink to="#work" className="hero__cue">
        <span>See my work</span>
        <span className="hero__cue-line" aria-hidden />
      </TLink>
    </section>
  )
}
