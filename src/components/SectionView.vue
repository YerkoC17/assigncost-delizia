<template>
  <main class="section-view">
    <div class="section-card">
      <span class="section-eyebrow">{{ eyebrow }}</span>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
      <button v-if="showAction" type="button" @click="$emit('navigate', 'asignacion')">
        Resolver problema
      </button>
    </div>
  </main>
</template>

<script setup>
defineProps({
  eyebrow: { type: String, default: 'PROYECTO DELIZIA' },
  title: { type: String, required: true },
  description: { type: String, default: 'Pendiente' },
  showAction: { type: Boolean, default: false }
})

defineEmits(['navigate'])
</script>

<style scoped>
.section-view {
  min-height: calc(100vh - 5rem);
  display: grid;
  place-items: center;
  padding: 7rem 1.5rem 4rem;
  background: var(--bg-body);
}

.section-card {
  width: min(100%, 54rem);
  padding: clamp(2rem, 6vw, 4.5rem);
  border: 1px solid var(--border-color);
  border-radius: 2rem;
  background: color-mix(in srgb, var(--bg-surface) 86%, transparent);
  box-shadow: 0 24px 70px var(--shadow-color);
}

.section-eyebrow {
  color: var(--accent-solid);
  font-size: .75rem;
  font-weight: 800;
  letter-spacing: .16em;
}

h1 {
  margin: .8rem 0 1rem;
  color: var(--text-primary);
  font-size: clamp(2.4rem, 6vw, 4rem);
}

p {
  max-width: 42rem;
  margin: 0;
  color: var(--text-secondary);
  font-size: 1.1rem;
  line-height: 1.8;
}

button {
  margin-top: 2rem;
  padding: .9rem 1.35rem;
  border: 0;
  border-radius: .8rem;
  background: linear-gradient(135deg, var(--accent-start), var(--accent-end));
  color: white;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
</style>
