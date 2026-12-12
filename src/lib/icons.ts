// Brand logos for the Toolkit section and the skills marquee, from simple-icons (CC0).
// Only the icons imported here end up in the bundle (~1 KB each).
// To add one: import it below, add it to ICONS, then use the key in the data.
import {
  siClaude,
  siDocker,
  siJetbrains,
  siNotion,
  siPython,
  siRust,
  siTypescript,
  siVim,
} from 'simple-icons'

export interface Icon {
  path: string // SVG path on a 24×24 grid
}

// Generic "</>" glyph for tools simple-icons doesn't include (e.g. VS Code:
// Microsoft's logos were removed from simple-icons at Microsoft's request).
const code: Icon = {
  path: 'M8.7 5.3 2 12l6.7 6.7 1.4-1.4L4.8 12l5.3-5.3zm6.6 0-1.4 1.4 5.3 5.3-5.3 5.3 1.4 1.4L22 12zM14.1 3.6l-1.9-.5-4.3 17.3 1.9.5z',
}

export const ICONS: Record<string, Icon> = {
  claude: siClaude,
  code,
  docker: siDocker,
  jetbrains: siJetbrains, // stands in for RustRover (no per-product JetBrains logos)
  notion: siNotion,
  python: siPython,
  rust: siRust,
  typescript: siTypescript,
  vim: siVim,
}
