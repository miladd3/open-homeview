import { onOffStatus } from '@/kit'
import { type ControlOf, defineControlType, entity, list, mockEntity } from '@/kit/define'

/** A big on/off button for any on/off entity, with optional sensor readings. */
const switchControl = defineControlType({
  type: 'switch',
  description: 'Any on/off entity, with optional sensors.',
  entities: {
    switch: entity(undefined, 'Any on/off entity (switch, input_boolean, fan…).'),
    sensors: list(entity('sensor')),
  },
  screen: () => import('./SwitchScreen.vue'),
  status: (control) => onOffStatus(control.entities.switch),
  mock: ({ name, entities: e }) => [
    mockEntity(e.switch, 'on', { friendly_name: name }),
    ...e.sensors.map((id) =>
      mockEntity(id, '4.2', {
        friendly_name: 'Average processing speed',
        unit_of_measurement: 'ms',
      }),
    ),
  ],
})

export default switchControl

export type SwitchControl = ControlOf<typeof switchControl>
