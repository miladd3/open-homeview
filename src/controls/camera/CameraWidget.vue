<script setup lang="ts">
import { CameraFeed, Widget, WidgetLabel, type WidgetMode, type WidgetSize } from '@/kit'
import type { CameraControl } from '.'

// A snapshot that refreshes every few seconds. Tap opens the live camera.
const props = defineProps<{ control: CameraControl; size: WidgetSize; mode: WidgetMode }>()
const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <Widget class="camera-widget" @tap="emit('open')">
    <CameraFeed class="feed" :entity-id="props.control.entities.camera" still />
    <WidgetLabel class="label" :name="control.name" detail="Camera" />
  </Widget>
</template>

<style scoped lang="scss">
.camera-widget {
  > .feed {
    position: absolute;
    inset: 0;
  }

  // Readable over any picture.
  > .label {
    position: relative;
    margin: auto calc(var(--u) * -9) calc(var(--u) * -9);
    padding: calc(var(--u) * 14) calc(var(--u) * 9) calc(var(--u) * 9);
    // fixed colour: over the camera image
    background: linear-gradient(transparent, rgb(0 0 0 / 60%));
    // fixed colour: over the camera image
    color: #fff;
    // fixed colour: over the camera image
    --widget-detail-color: rgb(255 255 255 / 75%);
  }
}
</style>
