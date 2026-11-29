// Every control type the kiosk supports. `type:` on a control in kiosk.yaml picks one.
//
// To add a type: make a folder next to these (`npm run new control <type>`) with an
// index.ts that does `export default defineControlType(...)`. The folder name is the
// type name. It is found on its own, no list to update. Packs are added
// to the same list (src/packs.ts).

import { type Component, type ComputedRef, defineAsyncComponent } from 'vue'
import type { z } from 'zod'

import type {
  ControlStatus,
  FinishContext,
  ParsedControl,
  WidgetSize,
  WidgetSpec,
} from '@/kit/define'
import type { HassEntity } from '@/ha/types'

/**
 * Any control from kiosk.yaml, after parsing. Its type's index.ts exports the exact
 * shape (`VacuumControl`); narrow to it with `control.type`.
 */
export type ControlConfig = ParsedControl<
  string,
  Record<string, z.ZodType<string | string[] | undefined>>,
  {}
>

type Loader = () => Promise<Component | { default: Component }>

/** What `defineControlType` returns, seen from outside the type's folder. */
interface ControlTypeDefinition {
  type: string
  description: string
  overlay?: boolean
  screen?: Loader
  widget?: WidgetSpec<ControlConfig, z.ZodRawShape>
  status?: (control: ControlConfig) => ComputedRef<ControlStatus | null>
  finish?: (control: ControlConfig, context: FinishContext) => ControlConfig
  mock: (control: ControlConfig) => HassEntity[]
  schema: z.ZodType<ControlConfig>
  inlineSchema: z.ZodType<ControlConfig>
}

/** Every control type: the folders next to this file, then the packs kiosk.yaml lists. */
export const controlTypes = Object.values(
  import.meta.glob<ControlTypeDefinition>('./*/index.ts', { eager: true, import: 'default' }),
)

/** The definition of a type, or undefined for a name kiosk.yaml made up. */
export function controlTypeOf(type: string): ControlTypeDefinition | undefined {
  return controlTypes.find((definition) => definition.type === type)
}

function definitionOf(control: { type: string }) {
  return controlTypeOf(control.type)!
}

/** Runs the type's `finish`, which may need the rest of kiosk.yaml (like the color swatches). */
export function finishControl(control: ControlConfig, context: FinishContext): ControlConfig {
  const { finish } = definitionOf(control)
  return finish ? finish(control, context) : control
}

/** Opens over everything, even standby (a camera), rather than as a sheet. */
export function isOverlay(control: ControlConfig): boolean {
  return definitionOf(control).overlay === true
}

/** The control has a full-screen view to open. */
export function hasScreen(control: ControlConfig): boolean {
  return definitionOf(control).screen !== undefined
}

/** The sizes the control's widget can take. The first is the default. */
export function widgetSizes(control: ControlConfig): WidgetSize[] {
  return definitionOf(control).widget?.sizes ?? ['1x1']
}

const components = new Map<string, Component>()

/** One async component per key (a type's part, a face), loaded the first time it shows. */
export function lazy(key: string, load: () => Promise<Component | { default: Component }>) {
  let component = components.get(key)
  if (!component) {
    component = defineAsyncComponent(load)
    components.set(key, component)
  }
  return component
}

/** The screen of a control's type, loaded the first time it opens. */
export function screenOf(control: ControlConfig): Component {
  return lazy(`${control.type}/screen`, definitionOf(control).screen!)
}

/** The widget of a control's type. Types without one get the default widget. */
export function widgetOf(control: ControlConfig): Component {
  const { widget } = definitionOf(control)
  return widget
    ? lazy(`${control.type}/widget`, widget.widgetScreen)
    : lazy('default/widget', () => import('@/components/organisms/DefaultWidget.vue'))
}

/** The quick view of a control's widget, if it has one. */
export function quickOf(control: ControlConfig): Component | undefined {
  const { quick } = definitionOf(control).widget ?? {}
  return quick && lazy(`${control.type}/quick`, quick)
}

/** The control's live status for its default widget, or null for none. */
export function statusOf(control: ControlConfig): ComputedRef<ControlStatus | null> | null {
  return definitionOf(control).status?.(control) ?? null
}

/** Fake Home Assistant entities for a control, for dev mode. */
export function mockControlEntities(control: ControlConfig) {
  return definitionOf(control).mock(control)
}

export type { LightGroup, LightsControl } from './lights'
export type { VacuumControl } from './vacuum'
