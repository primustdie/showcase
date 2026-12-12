import { lazy, Suspense, useEffect } from 'react'
import { Route, Switch } from 'wouter'
import { Header } from './components/Header'
import { PageTransition } from './components/PageTransition'
import { getProfile } from './lib/content'
import { ScrollTrigger } from './lib/gsap'
import { loadProjectPage } from './lib/navigation'
import { initSmoothScroll } from './lib/scroll'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

// Project pages load as a separate chunk, so the home page stays light.
const ProjectPage = lazy(loadProjectPage)

const profile = getProfile()

export default function App() {
  useEffect(() => {
    const destroy = initSmoothScroll()
    // Recalculate trigger positions once fonts and layout have settled.
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return destroy
  }, [])

  return (
    <>
      <Header profile={profile} />
      <Suspense fallback={null}>
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/work/:slug" component={ProjectPage} />
          <Route component={NotFoundPage} />
        </Switch>
      </Suspense>
      <PageTransition />
    </>
  )
}
