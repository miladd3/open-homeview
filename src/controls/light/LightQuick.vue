<script setup lang="ts">
import { Sun } from '@lucide/vue'

import { RangeSlider, useLightGroup } from '@/kit'
import type { LightControl } from '.'

// Long-press on the widget: the light's brightness.
const props = defineProps<{ control: LightControl }>()

const { brightness, setBrightness } = useLightGroup(() => [props.control.entities.entity])
</script>

<template>
  <RangeSlider
    :model-value="brightness"
    :label="`${control.name} brightness`"
    @update:model-value="setBrightness"
  >
    <Sun :size="30" />
  </RangeSlider>
</template>
