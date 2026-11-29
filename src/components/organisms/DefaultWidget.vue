<script setup lang="ts">
import { computed } from 'vue'

import { type ControlConfig, statusOf } from '@/controls'
import { Widget, WidgetIcon, WidgetLabel, type WidgetMode, type WidgetSize } from '@/kit'

// The widget of a control type that has a screen but no widget of its own: its icon,
// name and status, tinted while the control is active. Tap opens the screen.
const props = defineProps<{ control: ControlConfig; size: WidgetSize; mode: WidgetMode }>()
const emit = defineEmits<{ open: [] }>()

const status = statusOf(props.control) ?? computed(() => null)
</script>

<template>
  <Widget :active="status?.active" :color="control.colors[0]" @tap="emit('open')">
    <WidgetIcon :icon="control.icon" />
    <WidgetLabel :name="control.name" :detail="status?.text" />
  </Widget>
</template>
