import { flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { mountApp } from '@/__tests__/mountApp'
import { loadAllParts, testConfig } from '@/__tests__/testConfig'
import { type ControlConfig, controlTypes, isOverlay } from '@/controls'
import type { HomeConfig } from '@/config/home'
import { useEntitiesStore } from '@/stores/entities'
import { useKioskStore } from '@/stores/kiosk'

function controlOf(type: ControlConfig['type']) {
  return testConfig.controls.find((control) => control.type === type)!
}

/** The dashboard cell holding the widget of this control (and Lights group). */
function cellOf(wrapper: Awaited<ReturnType<typeof mountApp>>, name: string) {
  return wrapper.findAll('.widget-cell').find((cell) => cell.text().includes(name))!
}

describe('control types', () => {
  beforeAll(loadAllParts)
  beforeEach(() => setActivePinia(createPinia()))

  it('every folder has a type of its own name, with a screen or a widget', () => {
    const modules = import.meta.glob<{ type: string }>('../*/index.ts', {
      eager: true,
      import: 'default',
    })
    for (const [path, definition] of Object.entries(modules))
      expect(path).toBe(`../${definition.type}/index.ts`)
    for (const { screen, widget } of controlTypes) expect(screen ?? widget).toBeTruthy()
  })

  it('the example config uses every type, so the checks below cover them all', () => {
    expect(new Set(testConfig.dashboard.flat().map((w) => w.control.type))).toEqual(
      new Set(controlTypes.map(({ type }) => type)),
    )
  })

  it('only the camera is an overlay', () => {
    expect(controlTypes.filter((type) => type.overlay).map(({ type }) => type)).toEqual(['camera'])
    expect(isOverlay(controlOf('camera'))).toBe(true)
    expect(isOverlay(controlOf('vacuum'))).toBe(false)
  })

  it('opens each control with its own screen', async () => {
    const wrapper = await mountApp()
    const kiosk = useKioskStore()

    for (const [type, component] of [
      ['vacuum', 'VacuumScreen'],
      ['tv', 'TvScreen'],
      ['switch', 'SwitchScreen'],
      ['lights', 'LightsScreen'],
    ] as const) {
      kiosk.openControl(controlOf(type).id)
      await flushPromises()
      expect(wrapper.findComponent({ name: component }).exists()).toBe(true)
      kiosk.closeControl()
      await flushPromises()
      expect(wrapper.findComponent({ name: component }).exists()).toBe(false)
    }

    kiosk.openControl(controlOf('camera').id, { message: 'Someone is at the door' })
    await flushPromises()
    const overlay = wrapper.findComponent({ name: 'CameraOverlay' })
    expect(overlay.exists()).toBe(true)
    expect(overlay.text()).toContain('Someone is at the door')
    wrapper.unmount()
  })
})

describe('dashboard', () => {
  beforeAll(loadAllParts)
  beforeEach(() => setActivePinia(createPinia()))

  it('shows every widget of the example, one grid page per page', async () => {
    const wrapper = await mountApp()
    expect(wrapper.findAll('.page').map((page) => page.findAll('.widget-cell').length)).toEqual(
      testConfig.dashboard.map((page) => page.length),
    )
    expect(wrapper.findAll('.dots .dot')).toHaveLength(2)
    wrapper.unmount()
  })

  it('opens the control of a tapped widget', async () => {
    const wrapper = await mountApp()
    await cellOf(wrapper, 'Vacuum').find('.kit-widget').trigger('click')
    await flushPromises()
    expect(wrapper.findComponent({ name: 'VacuumScreen' }).exists()).toBe(true)
    wrapper.unmount()
  })

  it('opens Lights at a group from its widget, and its icon toggles the group', async () => {
    const wrapper = await mountApp()
    const cell = cellOf(wrapper, 'Bedroom')
    const before = useEntitiesStore().get('light.bedroom_ceiling')?.state

    await cell.find('.toggle').trigger('click')
    await flushPromises()
    expect(useEntitiesStore().get('light.bedroom_ceiling')?.state).not.toBe(before)
    expect(wrapper.findComponent({ name: 'LightsScreen' }).exists()).toBe(false)

    await cell.find('.kit-widget').trigger('click')
    await flushPromises()
    expect(useKioskStore().focus).toBe('bedroom')
    expect(wrapper.findComponent({ name: 'LightsScreen' }).exists()).toBe(true)
    wrapper.unmount()
  })

  it('shows the quick control on a long-press, not a tap', async () => {
    vi.useFakeTimers()
    const wrapper = await mountApp()
    const cell = cellOf(wrapper, 'Bedroom')
    const ids = ['light.bedroom_ceiling']
    const before = useEntitiesStore().get(ids[0])?.state

    await cell.trigger('pointerdown')
    vi.advanceTimersByTime(600)
    await flushPromises()
    await cell.find('.kit-widget').trigger('click')
    await flushPromises()
    expect(cell.find('.quick [role="slider"]').exists()).toBe(true)
    // The click that ended the long-press didn't toggle the group.
    expect(useEntitiesStore().get(ids[0])?.state).toBe(before)

    await cell.find('.scrim').trigger('click')
    expect(cell.find('.quick').exists()).toBe(false)
    vi.useRealTimers()
    wrapper.unmount()
  })

  it('shows a broken widget as a grey cell and keeps the rest', async () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    // A control whose entities went missing: its widget throws.
    const widget = testConfig.dashboard.flat().find((w) => w.control.type === 'switch')!
    const broken: HomeConfig = {
      ...testConfig,
      dashboard: [
        [
          testConfig.dashboard[0]![0]!,
          { ...widget, control: { ...widget.control, entities: undefined as never } },
        ],
      ],
    }
    const wrapper = await mountApp(broken)
    expect(wrapper.findAll('.widget-cell .error').map((e) => e.text())).toEqual(['Widget error'])
    expect(wrapper.findAll('.kit-widget')).toHaveLength(1)
    expect(errors).toHaveBeenCalled()
    wrapper.unmount()
  })
})
