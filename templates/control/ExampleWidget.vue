<script setup lang="ts">
import { computed } from 'vue'

import {
  useEntity,
  Widget,
  WidgetIcon,
  WidgetLabel,
  WidgetValue,
  type WidgetMode,
  type WidgetSize,
} from '@/kit'
import type { ExampleControl } from '.'

// The dashboard widget. It looks right in every size the type declares (text
// follows the cell, so no pixel sizes), and emits `open` for the host to open
// the screen. One tap does one thing.
const props = defineProps<{ control: ExampleControl; size: WidgetSize; mode: WidgetMode }>()
const emit = defineEmits<{ open: [] }>()

// Pass IDs as getters, so they follow prop changes.
const entity = useEntity(() => props.control.entities.entity)
const on = computed(() => entity.value?.state === 'on')
</script>

<template>
  <Widget :active="on" @tap="emit('open')">
    <WidgetIcon :icon="control.icon" />
    <WidgetValue v-if="size === '2x1'">{{ on ? 'On' : 'Off' }}</WidgetValue>
    <WidgetLabel :name="control.name" :detail="entity?.state ?? 'Unavailable'" />
  </Widget>
</template>
