<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'

import {
  useService,
  Widget,
  WidgetIcon,
  WidgetLabel,
  type WidgetMode,
  type WidgetSize,
} from '@/kit'
import type { SceneControl } from '.'

// A scene has no on/off state, so the widget lights up for a moment when tapped.
const FLASH_MS = 1500

const props = defineProps<{ control: SceneControl; size: WidgetSize; mode: WidgetMode }>()

const callService = useService()
const ran = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function run() {
  void callService('scene', 'turn_on', {}, { entity_id: props.control.entities.entity })
  ran.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (ran.value = false), FLASH_MS)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Widget :active="ran" :color="control.colors[0]" @tap="run">
    <WidgetIcon :icon="control.icon" />
    <WidgetLabel :name="control.name" detail="Scene" />
  </Widget>
</template>
