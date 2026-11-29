// @vitest-environment node
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { readAppOptions, resolveSettings, SUPERVISOR_URL } from '../settings.ts'

const DOCKER = { HA_URL: 'http://ha.lan:8123', HA_TOKEN: 'docker-token' }

describe('readAppOptions', () => {
  it('is undefined outside the Home Assistant app', () => {
    expect(readAppOptions('/no/such/options.json')).toBeUndefined()
  })

  it('reads options.json', () => {
    const path = join(mkdtempSync(join(tmpdir(), 'ohv-')), 'options.json')
    writeFileSync(path, '{"schema_entities": true}')
    expect(readAppOptions(path)).toEqual({ schema_entities: true })
  })
})

describe('resolveSettings', () => {
  it('uses the environment in Docker', () => {
    expect(resolveSettings(DOCKER, undefined)).toEqual({
      haUrl: DOCKER.HA_URL,
      token: DOCKER.HA_TOKEN,
      schemaEntities: false,
      isApp: false,
      viaSupervisor: false,
    })
  })

  it('asks for HA_URL and HA_TOKEN in Docker, and mentions the app options', () => {
    const result = resolveSettings({ HA_URL: DOCKER.HA_URL }, undefined)
    expect(result).toEqual({ error: expect.stringMatching(/^HA_TOKEN must be set.*ha_token/) })
  })

  it('falls back to the Supervisor with no options set', () => {
    const result = resolveSettings({ SUPERVISOR_TOKEN: 'sv' }, { schema_entities: false })
    expect(result).toMatchObject({
      haUrl: SUPERVISOR_URL,
      token: 'sv',
      isApp: true,
      viaSupervisor: true,
    })
  })

  it('treats blank options as unset', () => {
    const result = resolveSettings({ SUPERVISOR_TOKEN: 'sv' }, { ha_url: ' ', ha_token: '' })
    expect(result).toMatchObject({ haUrl: SUPERVISOR_URL, token: 'sv' })
  })

  it('uses ha_url and ha_token instead of the Supervisor token', () => {
    const options = {
      ha_url: 'http://homeassistant:8123',
      ha_token: 'user-token',
      schema_entities: true,
    }
    expect(resolveSettings({ SUPERVISOR_TOKEN: 'sv' }, options)).toEqual({
      haUrl: options.ha_url,
      token: 'user-token',
      schemaEntities: true,
      isApp: true,
      viaSupervisor: false,
    })
  })

  it.each([{ ha_url: 'http://homeassistant:8123' }, { ha_token: 'user-token' }])(
    'refuses only one of ha_url and ha_token (%o)',
    (options) => {
      const result = resolveSettings({ SUPERVISOR_TOKEN: 'sv' }, options)
      expect(result).toEqual({ error: expect.stringContaining('both ha_url and ha_token') })
    },
  )

  it('lets environment variables win over the options', () => {
    const options = { ha_url: 'http://other:8123', ha_token: 'user-token', schema_entities: true }
    expect(resolveSettings({ ...DOCKER, SCHEMA_ENTITIES: 'false' }, options)).toMatchObject({
      haUrl: DOCKER.HA_URL,
      token: DOCKER.HA_TOKEN,
      schemaEntities: false,
    })
  })

  it('explains a missing Supervisor token in the app', () => {
    const result = resolveSettings({}, {})
    expect(result).toEqual({ error: expect.stringMatching(/^No Home Assistant connection/) })
  })
})
