<script setup lang="ts">
import { Power } from '@lucide/vue'
import { computed } from 'vue'

import { ControlScreen, useEntity, useService } from '@/kit'
import type { ExampleControl } from '.'

// The full-screen view: <ControlScreen> gives it the ✕, the control's icon, name and
// status. Emit `close` to close it.
const props = defineProps<{ control: ExampleControl }>()
const emit = defineEmits<{ close: [] }>()

const callService = useService()
const entity = useEntity(() => props.control.entities.entity)
const on = computed(() => entity.value?.state === 'on')

// The last argument shows the new state right away, before Home Assistant answers.
const toggle = () =>
  callService(
    'homeassistant',
    'toggle',
    {},
    { entity_id: props.control.entities.entity },
    { state: on.value ? 'off' : 'on' },
  )
</script>

<template>
  <ControlScreen
    class="example-screen"
    :control="control"
    :status="on ? 'On' : 'Off'"
    @close="emit('close')"
  >
    <button class="toggle" :class="{ '-on': on }" type="button" :aria-pressed="on" @click="toggle">
      <Power :size="64" :stroke-width="1.6" />
    </button>
  </ControlScreen>
</template>

<style scoped lang="scss">
// Colours only from theme tokens (src/themes/glass/tokens.scss lists them).
.example-screen .toggle {
  display: grid;
  place-items: center;
  flex: 1;
  border: 1px solid var(--surface-border);
  border-radius: var(--radius-l);
  background: var(--fill);
  color: var(--text-secondary);
  cursor: pointer;

  &.-on {
    background: var(--widget-on-bg);
    color: var(--widget-on-text);
  }
}
</style>
