import { defineStore } from 'pinia'
import { ref } from 'vue'

import { isOverlay } from '@/controls'
import { useConfigStore } from './config'

/** A control shown over everything, even standby (a camera). */
export interface Overlay {
  controlId: string
  /** Set when an event opened it, e.g. "Someone is at the door". */
  message?: string
}

export interface OpenAppOptions {
  /** Shown by overlay controls, e.g. "Someone is at the door". */
  message?: string
  /** A part of the control's screen to scroll to, e.g. a Lights group. */
  focus?: string
}

/** UI-level state that overlays the routed views. */
export const useKioskStore = defineStore('kiosk', () => {
  const activeControlId = ref<string | null>(null)
  const focus = ref<string>()
  const overlay = ref<Overlay | null>(null)
  /** Showing standby faces (the screen is idle). */
  const standby = ref(false)

  /**
   * Opens a control's screen: over everything for types like camera, else as a
   * sheet. Also wakes the screen, so an event can open a control from standby.
   */
  function openControl(controlId: string, options: OpenAppOptions = {}) {
    const control = useConfigStore().home.controls.find((item) => item.id === controlId)
    standby.value = false
    if (control && isOverlay(control)) {
      closeControl()
      overlay.value = { controlId, message: options.message }
      return
    }
    // A sheet opened under an overlay control shows once that closes.
    activeControlId.value = controlId
    focus.value = options.focus
  }

  function closeControl() {
    activeControlId.value = null
    focus.value = undefined
  }

  function closeOverlay() {
    overlay.value = null
  }

  function sleep() {
    if (overlay.value) return
    closeControl()
    standby.value = true
  }

  function wake() {
    standby.value = false
  }

  return {
    activeControlId,
    focus,
    overlay,
    standby,
    openControl,
    closeControl,
    closeOverlay,
    sleep,
    wake,
  }
})
