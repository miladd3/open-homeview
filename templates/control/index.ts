// A control type: `npm run new control <type>` made this folder from templates/control.
// It works as is: one on/off entity, a widget that shows it and a screen with a
// big toggle. Change what you need, then run `npm run schema`.
//
// In kiosk.yaml:
//   controls:
//     - { id: kettle, type: example, name: Kettle, entity: switch.kettle }
//   dashboard:
//     - [{ control: kettle }, { type: example, entity: switch.fan }]  # or inline
//
// Import only from '@/kit', '@/kit/define', 'vue', '@lucide/vue' and this folder.

import { onOffStatus } from '@/kit'
import { type ControlOf, defineControlType, entity, mockEntity } from '@/kit/define'

const definition = defineControlType({
  // What kiosk.yaml's `type:` says. Must be the folder's name.
  type: 'example',
  // One line: the editor's hover help, and the docs gallery.
  description: 'Any on/off entity: a widget that shows it, a screen that toggles it.',
  icon: 'plug',
  // Home Assistant entity IDs, flat on the control in kiosk.yaml. The kiosk can only
  // reach the entities kiosk.yaml lists, so every entity the control uses goes here.
  entities: { entity: entity(undefined, 'Any on/off entity (switch, fan, input_boolean…).') },
  // Lazy imports: each part loads the first time it shows. Leave out `screen`
  // for a widget-only type.
  screen: () => import('./ExampleScreen.vue'),
  widget: {
    widgetScreen: () => import('./ExampleWidget.vue'),
    sizes: ['1x1', '2x1'], // the first is the default
    complication: true, // may sit in a face slot
  },
  // Live one-line status, for the screen's header. May use '@/kit', not .vue files.
  status: (control) => onOffStatus(control.entities.entity),
  // Fake entities, so `npm run dev` works without Home Assistant.
  mock: ({ name, entities }) => [mockEntity(entities.entity, 'on', { friendly_name: name })],
})

export default definition
export type ExampleControl = ControlOf<typeof definition>
