// Where the server finds Home Assistant. In order, per setting:
//  1. environment variables (Docker),
//  2. /data/options.json, the Home Assistant app's options (`ha_url`, `ha_token`, `schema_entities`);
//     the entrypoint copies it to OPTIONS_PATH, since only root can read the original,
//  3. the Supervisor (`SUPERVISOR_TOKEN` at http://supervisor/core), when neither gave a URL or token.
// See docs/adr/0002-supervisor-token-by-default.md.

import { existsSync, readFileSync } from 'node:fs'

export const OPTIONS_PATH = '/data/options.json'
export const SUPERVISOR_URL = 'http://supervisor/core'

export interface Settings {
  haUrl: string
  token: string
  schemaEntities: boolean
  /** Running as a Home Assistant app (options.json exists). */
  isApp: boolean
  /** Connected with the Supervisor token. */
  viaSupervisor: boolean
}

interface AppOptions {
  ha_url?: unknown
  ha_token?: unknown
  schema_entities?: unknown
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** The Home Assistant app's options, or `undefined` outside the app. */
export function readAppOptions(
  path = process.env.OPTIONS_PATH || OPTIONS_PATH,
): AppOptions | undefined {
  if (!existsSync(path)) return undefined
  return JSON.parse(readFileSync(path, 'utf8')) as AppOptions
}

/** The settings, or the message to stop with. */
export function resolveSettings(
  env: NodeJS.ProcessEnv,
  options = readAppOptions(),
): Settings | { error: string } {
  const isApp = options !== undefined
  const optionUrl = text(options?.ha_url)
  const optionToken = text(options?.ha_token)
  if (Boolean(optionUrl) !== Boolean(optionToken))
    return {
      error:
        'Set both ha_url and ha_token in the Open HomeView options, or neither ' +
        "to use the Supervisor's connection.",
    }

  let haUrl = env.HA_URL || optionUrl
  let token = env.HA_TOKEN || optionToken
  const viaSupervisor = !haUrl && !token && Boolean(env.SUPERVISOR_TOKEN)
  if (viaSupervisor) {
    haUrl = SUPERVISOR_URL
    token = env.SUPERVISOR_TOKEN!
  }

  const schemaEntities =
    env.SCHEMA_ENTITIES !== undefined
      ? env.SCHEMA_ENTITIES === 'true'
      : options?.schema_entities === true

  if (haUrl && token) return { haUrl, token, schemaEntities, isApp, viaSupervisor }

  const missing = [!haUrl && 'HA_URL', !token && 'HA_TOKEN'].filter(Boolean).join(' and ')
  if (isApp)
    return {
      error:
        `No Home Assistant connection (${missing} missing). The Supervisor gave no token: ` +
        'restart the app, or set ha_url and ha_token in its options.',
    }
  return {
    error:
      `${missing} must be set. HA_URL is your Home Assistant address ` +
      '(e.g. http://192.168.1.10:8123), HA_TOKEN a long-lived token of a non-admin HA user. ' +
      '(As a Home Assistant app, Open HomeView connects by itself, or set ha_url and ha_token in its options.)',
  }
}
