<script setup lang="ts">
import { ControlScreen } from '@/kit'

// Explains what to fix in kiosk.yaml: still on the example, entity IDs that
// Home Assistant doesn't know, or problems the kiosk worked around (warnings).
defineProps<{ isExample: boolean; missing: string[]; warnings: string[] }>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <ControlScreen
    class="config-help-dialog"
    :control="{ name: 'kiosk.yaml', icon: 'file-cog' }"
    :status="isExample ? 'Showing the example' : 'Things to check'"
    @close="emit('close')"
  >
    <section v-if="isExample" class="section">
      <h3 class="heading">This is the example config</h3>
      <p class="text">
        Put your own <code>kiosk.yaml</code> in the <code>/config</code> folder of the container.
        Start from <code>kiosk.example.yaml</code>. The screen reloads by itself within a minute.
      </p>
    </section>

    <section v-if="warnings.length" class="section">
      <h3 class="heading">Warnings</h3>
      <ul class="ids">
        <li v-for="warning in warnings" :key="warning" class="id">{{ warning }}</li>
      </ul>
    </section>

    <section v-if="missing.length" class="section">
      <h3 class="heading">Not found in Home Assistant</h3>
      <p class="text">Check these entity IDs in kiosk.yaml for typos:</p>
      <ul class="ids">
        <li v-for="id in missing" :key="id" class="id">{{ id }}</li>
      </ul>
    </section>
  </ControlScreen>
</template>

<style scoped lang="scss">
.config-help-dialog {
  .section {
    display: flex;
    flex-direction: column;
    gap: var(--space-s);
  }

  .section > .heading {
    font-size: 22px;
    font-weight: 600;
  }

  .section > .text {
    color: var(--text-secondary);
    font-size: 19px;
    line-height: 1.4;
  }

  .section > .ids {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .section > .ids > .id {
    padding: var(--space-s) var(--space-m);
    border-radius: var(--radius-m);
    background: var(--fill);
    font-family: ui-monospace, monospace;
    font-size: 18px;
  }

  code {
    font-family: ui-monospace, monospace;
    color: var(--text-primary);
  }
}
</style>
