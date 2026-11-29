// Production entry: `node server/main.ts` (Node 24 strips the types natively).
// Settings come from environment variables, or the Home Assistant app's options
// (server/settings.ts); see the README.

import { existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

import { createApp } from './app.ts'
import { resolveSettings } from './settings.ts'

const {
  PORT = '8080',
  CONFIG_PATH = '/config/kiosk.yaml',
  DIST_DIR = fileURLToPath(new URL('../dist', import.meta.url)),
} = process.env
const EXAMPLE_CONFIG = fileURLToPath(new URL('../kiosk.example.yaml', import.meta.url))

const settings = resolveSettings(process.env)
if ('error' in settings) {
  console.error(`[server] ${settings.error}`)
  process.exit(1)
}
const { haUrl, token, schemaEntities, viaSupervisor } = settings

if (!existsSync(CONFIG_PATH))
  console.warn(
    `[server] ${CONFIG_PATH} not found: showing the example config. ` +
      'Copy kiosk.example.yaml there and edit it; the kiosk reloads by itself.',
  )

const app = createApp({
  haUrl,
  token,
  configPath: CONFIG_PATH,
  fallbackConfigPath: EXAMPLE_CONFIG,
  distDir: DIST_DIR,
  schemaPath: fileURLToPath(new URL('../kiosk.schema.json', import.meta.url)),
  schemaEntities,
})

const server = createServer((req, res) => void app.handleRequest(req, res))
server.on('upgrade', app.handleUpgrade)
server.listen(Number(PORT), () =>
  console.info(
    `[server] listening on :${PORT}, Home Assistant at ${haUrl}` +
      (viaSupervisor ? ' (Supervisor token)' : ''),
  ),
)

// Docker sends SIGTERM on stop; exit right away instead of waiting 10 s for SIGKILL.
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => process.exit(0))
