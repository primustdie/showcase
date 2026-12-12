import { useRef } from 'react'
import { useLocalTime } from '../hooks/useLocalTime'
import { EASE, gsap, MOTION_OK, SplitText, useGSAP } from '../lib/gsap'
import { scrollTo } from '../lib/scroll'
import type { Profile } from '../types/content'
import { Magnetic } from './Magnetic'
import './Contact.css'

const YEAR = new Date().getFullYear()

export function Contact({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null)
  const time = useLocalTime(profile.timezone)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const chars = SplitText.create('.contact__word', { type: 'chars' }).chars
        gsap
          .timeline({ scrollTrigger: { trigger: '.contact__title', start: 'top 80%', once: true } })
          .from(chars, { yPercent: 110, duration: 1.4, ease: EASE, stagger: 0.025 })
          .from('.contact__cta', { scale: 0, rotate: -45, duration: 1.2, ease: 'elastic.out(1, 0.6)' }, '-=0.9')
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="contact" className="contact container">
      <p className="label">(Contact)</p>

      <h2 className="contact__title">
        <span className="contact__mask">
          <span className="contact__word">Let’s work</span>
        </span>
        <span className="contact__mask">
          <span className="contact__word serif">together</span>
        </span>
      </h2>

      <div className="contact__row">
        <Magnetic>
          <a href={`mailto:${profile.email}`} className="contact__cta">
            <span>Get in touch</span>
          </a>
        </Magnetic>
        <a href={`mailto:${profile.email}`} className="contact__email link-line">
          {profile.email}
        </a>
      </div>

      <footer className="contact__footer">
        <ul className="contact__socials">
          {profile.socials.map((s) => (
            <li key={s.platform}>
              <a href={s.url} target="_blank" rel="noreferrer" className="link-line">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <span className="label">
          {profile.location.split(',')[0]} {time} {profile.timezoneLabel}
        </span>
        <span className="label">© {YEAR} {profile.name}</span>
        <button type="button" className="label link-line contact__top" onClick={() => scrollTo(0)}>
          Back to top ↑
        </button>
      </footer>
    </section>
  )
}
