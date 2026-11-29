<script setup lang="ts">
import { BellRing, X } from '@lucide/vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { CameraFeed, ClockDisplay, IconButton } from '@/kit'
import type { CameraControl } from '.'

// A camera control, full screen over everything. Opens from its icon or from an event
// (a doorbell ring), which also passes the message to show.
const props = defineProps<{ control: CameraControl; message?: string }>()
const emit = defineEmits<{ close: [] }>()

// Closes on its own once nobody has touched it for the control's `autoCloseSeconds`.
const autoCloseMs = props.control.autoCloseSeconds * 1000
const remainingMs = ref(autoCloseMs)
let deadline = 0
let ticker: ReturnType<typeof setInterval> | undefined

function resetCountdown() {
  deadline = Date.now() + autoCloseMs
  remainingMs.value = autoCloseMs
}

onMounted(() => {
  resetCountdown()
  ticker = setInterval(() => {
    remainingMs.value = Math.max(0, deadline - Date.now())
    if (remainingMs.value === 0) emit('close')
  }, 250)
})

onBeforeUnmount(() => clearInterval(ticker))

const remainingSeconds = computed(() => Math.ceil(remainingMs.value / 1000))
</script>

<template>
  <div
    class="camera-overlay"
    role="dialog"
    aria-modal="true"
    :aria-label="`${control.name} camera`"
    @pointerdown="resetCountdown"
  >
    <CameraFeed class="feed" :entity-id="control.entities.camera" />

    <header class="topbar">
      <div class="titles">
        <h2 class="title">{{ control.name }}</h2>
        <span class="live">Live</span>
      </div>
      <ClockDisplay class="clock" />
      <IconButton class="close" aria-label="Close camera" @click="emit('close')">
        <X :size="36" />
      </IconButton>
    </header>

    <footer class="bottombar">
      <p v-if="message" class="message">
        <BellRing class="icon" :size="30" />
        {{ message }}
      </p>
      <p class="countdown">Closes in {{ remainingSeconds }}s</p>
    </footer>
  </div>
</template>

<style scoped lang="scss">
.camera-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: var(--space-l);
  // fixed colour: behind the camera image
  background: #000;

  > .feed {
    position: absolute;
    inset: 0;
  }

  > .topbar,
  > .bottombar {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-m);
  }

  > .topbar > .titles {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--space-s);
  }

  > .topbar > .titles > .title {
    font-size: 34px;
    font-weight: 700;
  }

  > .topbar > .titles > .live {
    padding: 4px 12px;
    border-radius: var(--radius-pill);
    background: var(--danger);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  > .topbar > .clock {
    // Smaller clock than the Home header; the camera is the focus here.
    :deep(.time) {
      font-size: 40px;
    }

    :deep(.date) {
      display: none;
    }
  }

  > .topbar > .close {
    width: 80px;
    height: 80px;
  }

  > .bottombar {
    justify-content: space-between;
  }

  > .bottombar > .message {
    display: flex;
    align-items: center;
    gap: var(--space-s);
    padding: var(--space-s) var(--space-m);
    border-radius: var(--radius-pill);
    background: var(--sheet-bg);
    font-size: 24px;
    font-weight: 600;
    -webkit-backdrop-filter: var(--sheet-filter);
    // Standard last: the CSS minifier keeps only the last of the pair.
    backdrop-filter: var(--sheet-filter);
    animation: pulse 1.6s ease-in-out infinite;
  }

  > .bottombar > .message > .icon {
    color: var(--on-color);
  }

  > .bottombar > .countdown {
    margin-left: auto;
    color: var(--text-tertiary);
    font-size: 18px;
  }
}

@keyframes pulse {
  50% {
    transform: scale(1.04);
  }
}
</style>
