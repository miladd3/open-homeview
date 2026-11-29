import { flushPromises, mount } from '@vue/test-utils'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createPinia, setActivePinia } from 'pinia'
import { beforeAll, describe, expect, it } from 'vitest'
import type { Component } from 'vue'

import { buildPack } from '../../scripts/build-pack.ts'
import { type PackManifest, registerPack } from '@/packs'
import { type ControlConfig, controlTypeOf, controlTypes } from '@/controls'
import { parseHomeConfig } from '@/config/home'
import { MockConnection } from '@/ha/mock/MockConnection'
import { useEntitiesStore } from '@/stores/entities'

// Inside the repo (dist-pack is git-ignored), so the pack's `vue` and kit resolve to the kiosk's own.
const OUT = join(process.cwd(), 'dist-pack/.test')

interface Pack {
  manifest: Extract<PackManifest, { kind: string }>
  definition: {
    type: string
    schema: { parse: (raw: unknown) => ControlConfig }
    screen: () => Promise<unknown>
  }
}
let pack: Pack

beforeAll(async () => {
  const folder = await buildPack('src/controls/switch', { outRoot: OUT, version: '1.2.0' })
  pack = {
    manifest: JSON.parse(await readFile(join(folder, 'pack.json'), 'utf8')),
    definition: (await import(/* @vite-ignore */ join(folder, 'index.js'))).default,
  }
}, 60_000)

describe('a built-in folder built as a pack', () => {
  it('has pack.json, index.js, its lazy screen in chunks/ and its styles', () => {
    expect(pack.manifest).toEqual({
      name: 'switch',
      kind: 'control',
      version: '1.2.0',
      kit: 2,
      description: 'Any on/off entity, with optional sensors.',
      files: ['chunks/', 'index.js', 'preview.png', 'style.css'],
    })
  })

  it('works exactly like the built-in one', async () => {
    setActivePinia(createPinia())
    const raw = { id: 'kettle', type: 'switch', name: 'Kettle', switch: 'switch.kettle' }
    const home = parseHomeConfig({ controls: [raw] })
    useEntitiesStore().connect(new MockConnection(home, 0))

    const render = async (screen: () => Promise<unknown>, control: ControlConfig) => {
      const { default: component } = (await screen()) as { default: Component }
      const wrapper = mount(component, { props: { control } })
      await flushPromises()
      return wrapper.html()
    }
    const fromPack = await render(pack.definition.screen, pack.definition.schema.parse(raw))
    const builtIn = await render(controlTypeOf('switch')!.screen!, home.controls[0]!)
    expect(fromPack).toContain('Kettle')
    expect(fromPack).toBe(builtIn)
  })
})

describe('registerPack', () => {
  const as = (name: string, kit = 2) => ({ ...pack.manifest, name, kit })
  const named = (type: string) => async () => ({ default: { ...pack.definition, type } })

  it('adds a pack to the same list as the built-in folders', async () => {
    await registerPack(as('cover'), named('cover'))
    expect(controlTypeOf('cover')?.schema).toBe(pack.definition.schema)
    controlTypes.splice(controlTypes.indexOf(controlTypeOf('cover')!), 1)
  })

  it('refuses a pack for another kit, a wrong name, a clash and broken JS', async () => {
    await expect(registerPack(as('cover', 1), named('cover'))).rejects.toThrow(
      'it was built for kit 1, this kiosk has kit 2. Rebuild it.',
    )
    await expect(registerPack(as('cover'), named('blinds'))).rejects.toThrow(
      'its control is called "blinds", not "cover"',
    )
    await expect(registerPack(as('switch'), named('switch'))).rejects.toThrow(
      'a built-in control is already called "switch"; using the built-in',
    )
    await expect(
      registerPack(as('cover'), () => Promise.reject(new SyntaxError('Unexpected token'))),
    ).rejects.toThrow('Unexpected token')
    await expect(
      registerPack({ name: 'gone', error: 'no pack.json' }, named('gone')),
    ).rejects.toThrow('no pack.json')
    expect(controlTypeOf('cover')).toBeUndefined()
  })
})
