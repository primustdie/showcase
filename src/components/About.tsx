import { useRef } from 'react'
import { gsap, MOTION_OK, SplitText, useGSAP } from '../lib/gsap'
import type { Profile } from '../types/content'
import './About.css'

export function About({ profile }: { profile: Profile }) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // Words brighten one by one, tied to scroll position.
        const words = SplitText.create('.about__lead', { type: 'words' }).words
        gsap.fromTo(
          words,
          { opacity: 0.15 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: '.about__lead', start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        )

        // Portrait: clip reveal, with the image drifting inside its frame.
        gsap.from('.about__portrait', {
          clipPath: 'inset(100% 0% 0% 0%)',
          duration: 1.6,
          ease: 'expo.inOut',
          scrollTrigger: { trigger: '.about__portrait', start: 'top 85%', once: true },
        })
        gsap.fromTo(
          '.about__portrait img',
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: { trigger: '.about__portrait', start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )

        // Zoom: the photo slowly scales up inside its frame while scrolling.
        gsap.fromTo(
          '.about__portrait img',
          { scale: 1 },
          {
            scale: 1.25,
            ease: 'none',
            scrollTrigger: { trigger: '.about__portrait', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )

        // Colour: black & white while it comes into view, then the colour
        // returns as you scroll on past it (reverses when scrolling back up).
        gsap.fromTo(
          '.about__portrait img',
          { filter: 'grayscale(1) contrast(1.05)' },
          {
            filter: 'grayscale(0) contrast(1)',
            ease: 'none',
            scrollTrigger: { trigger: '.about__portrait', start: 'top 45%', end: 'bottom 35%', scrub: 0.6 },
          },
        )
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="about" className="about container">
      <p className="label about__label">(About)</p>
      <p className="about__lead">{profile.bio}</p>

      {profile.avatar && (
        <figure className="about__portrait">
          <img src={profile.avatar} alt={`Portrait of ${profile.name}`} width={600} height={600} loading="lazy" decoding="async" />
        </figure>
      )}
    </section>
  )
}
