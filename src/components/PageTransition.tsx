import { registerOverlay } from '../lib/navigation'
import './PageTransition.css'

// Full-screen panel that wipes across between pages (driven by lib/navigation.ts).
export function PageTransition() {
  return <div ref={registerOverlay} className="page-transition" aria-hidden />
}
