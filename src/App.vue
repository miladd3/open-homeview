<script setup lang="ts">
import { computed } from 'vue'

import { isOverlay, screenOf } from '@/controls'
import DevToolbar from '@/components/organisms/DevToolbar.vue'
import StandbyHost from '@/components/organisms/StandbyHost.vue'
import { useConfigReload } from '@/composables/useConfigReload'
import { imitateTouch, isDemo, listenToSite } from '@/demo'
import { useEvents } from '@/composables/useEvents'
import { useTouchCursor } from '@/composables/useTouchCursor'
import { useConfigStore } from '@/stores/config'
import { useEntitiesStore } from '@/stores/entities'
import { useKioskStore } from '@/stores/kiosk'
import { useThemeHost } from '@/themes/ThemeHost'

const config = useConfigStore()
const kiosk = useKioskStore()
const mock = useEntitiesStore().mock()

const activeControl = computed(() => {
  const control = config.home.controls.find((control) => control.id === kiosk.activeControlId)
  return control && !isOverlay(control) ? control : undefined
})
const overlayControl = computed(() => {
  const control = config.home.controls.find((control) => control.id === kiosk.overlay?.controlId)
  return control && isOverlay(control) ? control : undefined
})
// kiosk.yaml's wallpaper, over the theme's.
const wallpaper = computed(
  () =>
    config.home.wallpaper && {
      '--wallpaper-from': config.home.wallpaper[0],
      '--wallpaper-to': config.home.wallpaper[1],
    },
)

useEvents((event) => kiosk.openControl(event.controlId, { message: event.message }))
useConfigReload()
useTouchCursor()
useThemeHost(config.home)
if (isDemo && mock) listenToSite(mock, config, kiosk)
if (isDemo) imitateTouch()
</script>

<template>
  <div class="kiosk-app" :style="wallpaper">
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>

    <Transition name="sheet">
      <component
        :is="screenOf(activeControl)"
        v-if="activeControl"
        :key="activeControl.id"
        :control="activeControl"
        :focus="kiosk.focus"
        @close="kiosk.closeControl"
      />
    </Transition>

    <StandbyHost />

    <Transition name="overlay">
      <component
        :is="screenOf(overlayControl)"
        v-if="overlayControl"
        :key="overlayControl.id"
        :control="overlayControl"
        :message="kiosk.overlay?.message"
        @close="kiosk.closeOverlay"
      />
    </Transition>

    <DevToolbar v-if="mock && !isDemo" :mock="mock" />
  </div>
</template>

<style scoped lang="scss">
.kiosk-app {
  position: relative;
  height: 100%;
  overflow: hidden;
  // Apple Home style wallpaper: two soft color fields behind the frosted glass.
  background:
    radial-gradient(ellipse at 10% 0%, var(--wallpaper-from), transparent 65%),
    radial-gradient(ellipse at 95% 100%, var(--wallpaper-to), transparent 60%), var(--bg);
}

.page-enter-active,
.page-leave-active {
  transition:
    opacity var(--duration-base) ease,
    transform var(--duration-base) var(--motion-spring);
}

.page-enter-from {
  opacity: 0;
  transform: scale(0.98);
}

.page-leave-to {
  opacity: 0;
  transform: scale(1.02);
}

// Fading out: let taps through to the screen underneath.
.page-leave-active,
.overlay-leave-active {
  pointer-events: none;
}

.overlay-enter-active,
.overlay-leave-active {
  transition:
    opacity var(--duration-base) ease,
    transform var(--duration-slow) var(--motion-spring);
}

.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
  transform: scale(1.04);
}
</style>
