<template>
  <main class="home-view">
    <section class="hero-banner">
      <div class="hero-content">
        <span class="hero-eyebrow">PROYECTO APLICADO · PLANTA DELIZIA</span>
        <h1>AsignCost<span class="title-dot">.</span></h1>
        <p class="hero-subtitle">
          Encuentra la asignación óptima de recursos para la planta Delizia con el Método Húngaro.
          Modela costos, ejecuta el algoritmo y comprende cada paso de la solución.
        </p>
        <div class="hero-actions">
          <button class="hero-button primary" type="button" @click="$emit('navigate', 'ejemplo')">
            Resolver problema
            <ArrowUpRight :size="18" />
          </button>
        </div>
        <div class="hero-meta">
          <span><i></i> Método Húngaro</span>
          <span>Optimización de asignaciones</span>
        </div>
      </div>

    </section>

    <div class="home-sections">
      <section class="overview-section">
        <div class="section-heading">
          <span class="eyebrow">UNA SOLUCIÓN PARA DELIZIA</span>
          <h2>De los costos a la mejor asignación</h2>
          <p>Representa el problema como una matriz y encuentra una combinación óptima entre recursos y tareas.</p>
        </div>
        <div class="feature-grid">
          <article class="feature-card">
            <span class="feature-icon"><Factory :size="22" /></span>
            <span class="feature-number">01</span>
            <h3>Contexto real</h3>
            <p>Explora el problema de asignación planteado para las operaciones de la planta Delizia.</p>
            <button type="button" @click="$emit('navigate', 'ejemplo')">Ver ejemplo aplicativo <ArrowUpRight :size="15" /></button>
          </article>
          <article class="feature-card featured">
            <span class="feature-icon"><Grid3x3 :size="22" /></span>
            <span class="feature-number">02</span>
            <h3>Modela el problema</h3>
            <p>Crea nodos para los recursos y tareas, conecta las opciones y agrega sus costos.</p>
            <button type="button" @click="$emit('navigate', 'asignacion')">Abrir la pizarra <ArrowUpRight :size="15" /></button>
          </article>
          <article class="feature-card">
            <span class="feature-icon"><BookOpen :size="22" /></span>
            <span class="feature-number">03</span>
            <h3>Comprende el método</h3>
            <p>Revisa las etapas del Método Húngaro y cómo se obtiene una solución óptima.</p>
            <button type="button" @click="$emit('navigate', 'teoria')">Conocer el algoritmo <ArrowUpRight :size="15" /></button>
          </article>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ArrowUpRight, BookOpen, Factory, Grid3x3 } from '@lucide/vue'

defineEmits(['navigate'])
</script>

<style scoped>
.home-view { width: 100%; background: var(--bg-body); }
.hero-banner {
  position: relative;
  display: grid;
  min-height: 100vh;
  place-items: center;
  overflow: hidden;
  padding: 6rem 1.25rem 4rem;
  background: var(--bg-body);
}
.hero-content {
  position: relative;
  z-index: 2;
  width: min(100%, 58rem);
  text-align: center;
}
.hero-eyebrow, .eyebrow {
  color: var(--text-secondary);
  font-size: .72rem;
  font-weight: 800;
  letter-spacing: .18em;
}
h1 {
  position: relative;
  margin: 1.1rem 0;
  color: var(--text-primary);
  font-size: clamp(4.5rem, 13vw, 9rem);
  font-weight: 800;
  letter-spacing: -.08em;
  line-height: 1;
}
.title-dot { color: var(--accent-solid); }
.hero-subtitle {
  max-width: 48rem;
  margin: 0 auto;
  color: var(--text-secondary);
  font-size: clamp(1rem, 2.1vw, 1.25rem);
  line-height: 1.75;
}
.hero-actions { display: flex; justify-content: center; margin-top: 2rem; }
.hero-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .65rem;
  padding: .95rem 1.4rem;
  border-radius: .85rem;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  transition: transform .2s ease, box-shadow .2s ease;
}
.hero-button:hover { transform: translateY(-2px); }
.hero-button.primary {
  border: 0;
  background: linear-gradient(135deg, var(--accent-start), var(--accent-end));
  color: white;
  box-shadow: 0 12px 35px var(--shadow-color);
}
.hero-meta {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-top: 2.5rem;
  color: var(--text-secondary);
  font-size: .8rem;
}
.hero-meta span { display: inline-flex; align-items: center; gap: .45rem; }
.hero-meta i { width: .45rem; height: .45rem; border-radius: 50%; background: var(--accent-solid); }
.home-sections { position: relative; overflow: hidden; background: var(--bg-body); }
.overview-section { position: relative; z-index: 1; max-width: 74rem; margin: auto; padding: 6rem 1.5rem; }
.section-heading { max-width: 42rem; margin: 0 auto 2.5rem; text-align: center; }
.section-heading .eyebrow { color: var(--accent-solid); }
.section-heading h2 { margin: .7rem 0; color: var(--text-primary); font-size: clamp(2rem, 5vw, 3rem); }
.section-heading p { margin: 0; color: var(--text-secondary); line-height: 1.7; }
.feature-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
.feature-card {
  position: relative;
  padding: 1.6rem;
  border: 1px solid var(--border-color);
  border-radius: 1.25rem;
  background: color-mix(in srgb, var(--bg-surface) 88%, transparent);
  box-shadow: 0 18px 45px var(--shadow-color);
}
.feature-card.featured { border-color: color-mix(in srgb, var(--accent-solid) 45%, var(--border-color)); }
.feature-icon { display: inline-grid; width: 2.8rem; height: 2.8rem; place-items: center; border-radius: .85rem; background: var(--accent-soft-bg); color: var(--accent-solid); }
.feature-number { position: absolute; top: 1.7rem; right: 1.6rem; color: var(--text-secondary); font-size: .75rem; font-weight: 700; opacity: .65; }
.feature-card h3 { margin: 1.3rem 0 .5rem; color: var(--text-primary); }
.feature-card p { min-height: 4.5rem; margin: 0; color: var(--text-secondary); font-size: .92rem; line-height: 1.6; }
.feature-card button {
  display: inline-flex;
  align-items: center;
  gap: .3rem;
  margin-top: 1.25rem;
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent-solid);
  font: inherit;
  font-size: .85rem;
  font-weight: 700;
  cursor: pointer;
}
@media (max-width: 760px) {
  .feature-grid { grid-template-columns: 1fr; }
  .feature-card p { min-height: 0; }
  .hero-meta { flex-direction: column; align-items: center; gap: .6rem; }
}
</style>
