import { useRef } from 'react'
import { useLocalTime } from '../hooks/useLocalTime'
import { EASE, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap'
import type { Profile } from '../types/content'
import { ThemeToggle } from './ThemeToggle'
import { TLink } from './TLink'
import './Header.css'

const NAV = [
  { href: '/#work', label: 'Work' },
  { href: '/#about', label: 'About' },
  { href: '#contact', label: 'Contact' }, // footer, present on every page
]

export function Header({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null)
  const time = useLocalTime(profile.timezone)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('.header__item', {
          yPercent: 120,
          duration: 1.2,
          ease: EASE,
          stagger: 0.06,
          delay: 0.9,
        })

        // Hide when scrolling down, show when scrolling up.
        const hide = gsap
          .to(ref.current, { yPercent: -110, duration: 0.5, ease: 'power3.out', paused: true })
          .progress(0)
        ScrollTrigger.create({
          start: 'top+=200 top',
          end: 'max',
          onUpdate: (self) => (self.direction === 1 ? hide.play() : hide.reverse()),
          onLeaveBack: () => hide.reverse(),
        })
      })
    },
    { scope: ref },
  )

  return (
    <header ref={ref} className="header container">
      <TLink to="/" className="header__brand">
        <span className="header__item">{profile.name}</span>
      </TLink>
      <span className="header__time">
        <span className="header__item">
          {profile.location.split(',')[0]} {time} {profile.timezoneLabel}
        </span>
      </span>
      <nav aria-label="Primary">
        <ul className="header__nav">
          {NAV.map((item) => (
            <li key={item.href}>
              <TLink to={item.href} className="header__item link-line">
                {item.label}
              </TLink>
            </li>
          ))}
          <li>
            <ThemeToggle className="header__item" />
          </li>
        </ul>
      </nav>
    </header>
  )
}
