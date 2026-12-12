import type { RefObject } from 'react'
import { EASE, gsap, MOTION_OK, SplitText, useGSAP } from '../lib/gsap'

// Reveals text line by line (each line slides up out of a mask) when it
// scrolls into view. autoSplit re-splits on resize and after web fonts load,
// so line breaks always stay correct.
export function useRevealLines(ref: RefObject<HTMLElement | null>, delay = 0) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        if (!ref.current) return
        SplitText.create(ref.current, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.2,
              ease: EASE,
              stagger: 0.08,
              delay,
              scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true },
            }),
        })
      })
    },
    { scope: ref },
  )
}
