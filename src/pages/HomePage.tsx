import { About } from '../components/About'
import { Archive } from '../components/Archive'
import { Contact } from '../components/Contact'
import { Experience } from '../components/Experience'
import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { Toolkit } from '../components/Toolkit'
import { Work } from '../components/Work'
import { getExperiences, getFeaturedProjects, getProfile, getProjects, getSkills, getTools } from '../lib/content'
import { usePageEnter } from '../lib/navigation'

const profile = getProfile()
const featured = getFeaturedProjects()
const projects = getProjects()
const experiences = getExperiences()
const skills = getSkills()
const tools = getTools()

export function HomePage() {
  usePageEnter(`${profile.name}: Portfolio`)

  return (
    <>
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Work projects={featured} />
        <Archive projects={projects} />
        <Marquee skills={skills} />
        <Experience items={experiences} />
        <Toolkit tools={tools} />
      </main>
      <Contact profile={profile} />
    </>
  )
}
