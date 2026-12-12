import { TLink } from '../components/TLink'
import { usePageEnter } from '../lib/navigation'
import './NotFoundPage.css'

export function NotFoundPage() {
  usePageEnter('Not found')
  return (
    <main className="not-found container">
      <p className="label">(404)</p>
      <h1 className="not-found__title">
        Page not <span className="serif">found</span>
      </h1>
      <TLink to="/" className="link-line">
        ← Back home
      </TLink>
    </main>
  )
}
