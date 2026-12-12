// Register GSAP plugins once, and re-export from here so every component
// shares the same instance.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

// Phones resize the viewport when the address bar shows or hides. Ignoring that
// stops pinned sections from jumping while you scroll.
ScrollTrigger.config({ ignoreMobileResize: true })

// Shared easing so motion feels consistent across the site.
export const EASE = 'expo.out'
export const EASE_IN_OUT = 'power4.inOut'

// Animations run only when the user has not asked for reduced motion.
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'
export const FINE_POINTER = '(hover: hover) and (pointer: fine)'

export { gsap, ScrollTrigger, SplitText, useGSAP }
