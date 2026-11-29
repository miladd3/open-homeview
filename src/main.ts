import '@fontsource-variable/inter'
import './styles/base.scss'

import { loadPacks } from './packs'

// Packs first: kiosk.yaml's schema (config/home.ts, loaded by ./boot) is
// built from every control type, face and theme, packs included.
async function start() {
  const packWarnings = await loadPacks()
  const { boot } = await import('./boot')
  await boot(packWarnings)
}

void start()
