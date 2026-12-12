import { useRef } from 'react'
import { useParams } from 'wouter'
import { Blocks } from '../components/blocks/Blocks'
import { Contact } from '../components/Contact'
import { TLink } from '../components/TLink'
import { getNextProject, getProfile, getProjectBySlug, getProjects } from '../lib/content'
import { EASE, gsap, MOTION_OK, SplitText, useGSAP } from '../lib/gsap'
import { usePageEnter } from '../lib/navigation'
import type { Project } from '../types/content'
import { NotFoundPage } from './NotFoundPage'
import './ProjectPage.css'

const profile = getProfile()
const pad = (n: number) => String(n).padStart(2, '0')

export default function ProjectPage() {
  const { slug } = useParams<{ slug: string }>()
  const project = getProjectBySlug(slug)
  if (!project) return <NotFoundPage />
  // key: moving to the next project mounts a fresh page (animations, scroll).
  return <ProjectView key={project.slug} project={project} />
}

function ProjectView({ project }: { project: Project }) {
  const ref = useRef<HTMLElement>(null)
  const next = getNextProject(project.slug)
  const all = getProjects()
  const index = all.findIndex((p) => p.slug === project.slug) + 1

  usePageEnter(`${project.title} · ${profile.name}`)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        // Wait for the page transition panel to start lifting.
        const tl = gsap.timeline({ delay: 0.35, defaults: { ease: EASE } })
        const split = SplitText.create('.project__title', { type: 'words,chars', mask: 'words' })
        tl.from(split.chars, { yPercent: 110, duration: 1.3, stagger: 0.02 })
          .from('.project__fade', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.06 }, 0.25)
          .from('.project__cover-frame', { clipPath: 'inset(18% 6% 0% 6%)', duration: 1.6 }, 0.3)
          .from('.project__cover img', { scale: 1.25, duration: 1.8 }, 0.3)

        // Cover drifts slower than the page.
        gsap.to('.project__cover img', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: '.project__cover', start: 'top top', end: 'bottom top', scrub: true },
        })

        // Content blocks rise in as they enter.
        gsap.utils.toArray<HTMLElement>('.blocks > *').forEach((el) => {
          gsap.from(el, {
            y: 40,
            autoAlpha: 0,
            duration: 1.1,
            ease: EASE,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          })
        })

        // Next project image grows as it scrolls into view.
        gsap.from('.project__next-media', {
          scale: 0.7,
          ease: 'none',
          scrollTrigger: { trigger: '.project__next', start: 'top bottom', end: 'center center', scrub: true },
        })

        return () => split.revert()
      })
    },
    { scope: ref },
  )

  const facts = [
    project.client && { label: 'Client', value: project.client },
    { label: 'Role', value: project.role },
    { label: 'Year', value: String(project.year) },
    { label: 'Stack', value: project.tags.join(', ') },
  ].filter((f): f is { label: string; value: string } => Boolean(f))

  return (
    <>
      <main ref={ref} className="project">
        <header className="project__head container">
          <div className="project__top project__fade">
            <TLink to="/#work" className="label link-line">
              ← All work
            </TLink>
            <span className="label">
              Project {pad(index)} / {pad(all.length)}
            </span>
          </div>

          <h1 className="project__title">{project.title}</h1>

          <div className="project__intro">
            <p className="project__summary project__fade">{project.summary}</p>

            <dl className="project__facts">
              {facts.map((f) => (
                <div key={f.label} className="project__fact project__fade">
                  <dt className="label">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
              {(project.liveUrl || project.repoUrl) && (
                <div className="project__fact project__fade">
                  <dt className="label">Links</dt>
                  <dd className="project__links">
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className="link-line">
                        Live site ↗
                      </a>
                    )}
                    {project.repoUrl && (
                      <a href={project.repoUrl} target="_blank" rel="noreferrer" className="link-line">
                        Source ↗
                      </a>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </header>

        <figure className="project__cover">
          <div className="project__cover-frame">
            <img src={project.cover} alt={`${project.title} cover`} width={1200} height={800} decoding="async" fetchPriority="high" />
          </div>
        </figure>

        <article className="project__body container">
          <Blocks blocks={project.content} />
        </article>

        {next && next.slug !== project.slug && (
          <TLink to={`/work/${next.slug}`} className="project__next">
            <span className="label">(Next project)</span>
            <span className="project__next-title">{next.title}</span>
            <span className="project__next-media" aria-hidden>
              <img src={next.cover} alt="" width={1200} height={800} loading="lazy" decoding="async" />
            </span>
          </TLink>
        )}
      </main>
      <Contact profile={profile} />
    </>
  )
}
