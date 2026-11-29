<script setup lang="ts">
import {
  ProgressBar,
  Widget,
  WidgetIcon,
  WidgetLabel,
  type WidgetMode,
  type WidgetSize,
} from '@/kit'
import type { VacuumControl } from '.'
import { useVacuum } from './useVacuum'

const props = defineProps<{ control: VacuumControl; size: WidgetSize; mode: WidgetMode }>()
const emit = defineEmits<{ open: [] }>()

const { status, progress, isCleaning } = useVacuum(() => props.control)
</script>

<template>
  <Widget :active="isCleaning" :color="control.colors[0]" @tap="emit('open')">
    <WidgetIcon :icon="control.icon" />
    <WidgetLabel
      :name="control.name"
      :detail="isCleaning && control.entities.progress ? `${status} · ${progress}%` : status"
    />
    <ProgressBar v-if="size === '2x1' && control.entities.progress" :value="progress" />
  </Widget>
</template>
