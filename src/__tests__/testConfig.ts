import source from '../../kiosk.example.yaml?raw'

import { controlTypes, type VacuumControl } from '@/controls'
import { parseConfigSource } from '@/config/load'
import { faceTypes } from '@/faces'

/** The example config, so tests also prove the shipped example is valid. */
export const testConfig = parseConfigSource(source).home

export const vacuumControl = testConfig.controls.find(
  (control): control is VacuumControl => control.type === 'vacuum',
)!

/**
 * Loads every type's lazy screen, widget and quick control (and the default
 * widget), and every face, so tests can mount them without waiting on dynamic imports.
 */
export const loadAllParts = () =>
  Promise.all([
    import('@/components/organisms/DefaultWidget.vue'),
    ...controlTypes.flatMap((t) => [t.screen?.(), t.widget?.widgetScreen(), t.widget?.quick?.()]),
    ...faceTypes.map((face) => face.screen()),
  ])
