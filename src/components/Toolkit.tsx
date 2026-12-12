import { useRef } from 'react'
import { useRevealLines } from '../hooks/useReveal'
import { EASE, gsap, MOTION_OK, useGSAP } from '../lib/gsap'
import { ICONS } from '../lib/icons'
import type { Tool, ToolCategory } from '../types/content'
import './Toolkit.css'

const CATEGORY_LABEL: Record<ToolCategory, string> = {
  editor: 'Editor',
  devops: 'DevOps',
  ai: 'AI',
  productivity: 'Productivity',
}

export function Toolkit({ tools }: { tools: Tool[] }) {
  const ref = useRef<HTMLElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  useRevealLines(titleRef)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        gsap.from('.toolkit__cell', {
          y: 40,
          autoAlpha: 0,
          duration: 1.1,
          ease: EASE,
          stagger: { each: 0.05, grid: 'auto', from: 'start' },
          scrollTrigger: { trigger: '.toolkit__grid', start: 'top 82%', once: true },
        })
      })
    },
    { scope: ref },
  )

  return (
    <section ref={ref} id="toolkit" className="toolkit">
      <div className="section-head container">
        <h2 ref={titleRef} className="section-title">
          Tool<span className="serif">kit</span>
        </h2>
        <span className="label">(What I build with)</span>
      </div>

      <ul className="toolkit__grid">
        {tools.map((tool) => {
          const icon = ICONS[tool.icon]
          return (
            <li key={tool.id} className="toolkit__cell">
              {icon && (
                <svg className="toolkit__icon" viewBox="0 0 24 24" aria-hidden>
                  <path d={icon.path} />
                </svg>
              )}
              <span className="toolkit__cat label">{CATEGORY_LABEL[tool.category]}</span>
              <span className="toolkit__name">{tool.name}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
