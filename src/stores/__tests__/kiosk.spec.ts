import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { useKioskStore } from '../kiosk'

describe('kiosk store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('opens a control with the part to focus, and forgets it on close', () => {
    const kiosk = useKioskStore()
    kiosk.openControl('lights', { focus: 'bedroom' })
    expect(kiosk.activeControlId).toBe('lights')
    expect(kiosk.focus).toBe('bedroom')

    kiosk.openControl('vacuum')
    expect(kiosk.focus).toBeUndefined()
    kiosk.closeControl()
    expect(kiosk.activeControlId).toBeNull()
  })

  it('closes the control when standby starts', () => {
    const kiosk = useKioskStore()
    kiosk.openControl('tv')
    kiosk.sleep()
    expect(kiosk.activeControlId).toBeNull()
    expect(kiosk.standby).toBe(true)
  })
})
