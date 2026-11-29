<script setup lang="ts">
import { Widget, WidgetLabel, WidgetValue, type WidgetMode, type WidgetSize } from '@/kit'
import type { WeatherControl } from '.'
import { useWeather } from './useWeather'

const props = defineProps<{ control: WeatherControl; size: WidgetSize; mode: WidgetMode }>()

const weather = useWeather(() => props.control.weatherEntityId)
</script>

<template>
  <Widget class="weather-widget">
    <template v-if="weather">
      <div class="top">
        <WidgetValue>{{ weather.temperature }}°</WidgetValue>
        <component :is="weather.icon" class="icon" :stroke-width="1.6" aria-hidden="true" />
      </div>
      <WidgetLabel :name="weather.label" :detail="size === '1x1' ? control.name : weather.detail" />
    </template>
    <WidgetLabel v-else :name="control.name" detail="Unavailable" />
  </Widget>
</template>

<style scoped lang="scss">
.weather-widget > .top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  > .icon {
    width: calc(var(--u) * 30);
    height: calc(var(--u) * 30);
    color: var(--on-color);
  }
}
</style>
