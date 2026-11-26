<template>
  <main class="home-view">
    <section class="hero-banner">
      <div class="hero-content">
        <span class="hero-eyebrow">OPTIMIZACIÓN DE OPERACIONES · PLANTA DELIZIA</span>
        <h1>AsignCost<span class="title-dot">.</span></h1>
        <p class="hero-subtitle">
          Optimización Inteligente de Costos de Producción mediante el Algoritmo de Asignación
          (Método Húngaro).
        </p>
        <p class="hero-description">
          Modela escenarios de producción, compara costos y comprende cada paso de la solución
          para la Planta Industrial Delizia.
        </p>
        <div class="hero-actions">
          <button class="hero-button primary" type="button" @click="$emit('navigate', 'ejemplo')">
            Resolver problema
            <ArrowUpRight :size="18" />
          </button>
        </div>
        <div class="hero-meta">
          <span><i></i> Investigación de Operaciones</span>
          <span>Modelado · Optimización · Aplicación real</span>
        </div>
      </div>

    </section>

    <div class="home-sections">
      <section class="overview-section">
        <div class="section-heading">
          <span class="eyebrow">UNA SOLUCIÓN PARA DELIZIA</span>
          <h2>Tres pilares para optimizar la producción</h2>
          <p>Una herramienta académica que conecta el modelado, la optimización matemática y un caso industrial boliviano.</p>
        </div>
        <div class="feature-grid">
          <article class="feature-card">
            <span class="feature-icon"><Grid3x3 :size="22" /></span>
            <span class="feature-number">01</span>
            <h3>Modelado visual</h3>
            <p>Representa recursos y líneas de producción como un grafo bipartito, con conexiones y costos editables.</p>
            <button type="button" @click="$emit('navigate', 'asignacion')">Explorar la pizarra <ArrowUpRight :size="15" /></button>
          </article>
          <article class="feature-card featured">
            <span class="feature-icon"><BookOpen :size="22" /></span>
            <span class="feature-number">02</span>
            <h3>Resolución matemática</h3>
            <p>Aplica el Método Húngaro para encontrar una asignación óptima con el costo total mínimo.</p>
            <button type="button" @click="$emit('navigate', 'teoria')">Revisar el algoritmo <ArrowUpRight :size="15" /></button>
          </article>
          <article class="feature-card">
            <span class="feature-icon"><Factory :size="22" /></span>
            <span class="feature-number">03</span>
            <h3>Aplicación industrial</h3>
            <p>Estudia la recepción de cisternas y su asignación a las líneas de la Planta Delizia, en El Alto, La Paz.</p>
            <button type="button" @click="$emit('navigate', 'ejemplo')">Ver el caso Delizia <ArrowUpRight :size="15" /></button>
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
  color: var(--text-primary);
  font-size: clamp(1rem, 2.1vw, 1.25rem);
  font-weight: 700;
  line-height: 1.75;
}
.hero-description {
  max-width: 42rem;
  margin: 1rem auto 0;
  color: var(--text-secondary);
  line-height: 1.7;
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
  background: var(--color-accent);
  color: #FFFFFF;
  box-shadow: 0 12px 35px var(--shadow-color);
}
.hero-button.primary:hover { background: var(--color-accent-hover); }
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
@media (max-width: 520px) {
  h1 { font-size: clamp(3rem, 14vw, 4.5rem); letter-spacing: -.07em; }
}
</style>
