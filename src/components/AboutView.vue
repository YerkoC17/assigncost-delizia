<template>
  <main class="about-view">
    <article class="about-card">
      <span class="about-eyebrow">PRESENTACIÓN UNIVERSITARIA</span>
      <h1>Quiénes Somos</h1>
      <p class="about-intro">
        Un proyecto académico que convierte un modelo de Investigación de Operaciones en una
        herramienta interactiva para analizar decisiones de producción.
      </p>

      <dl class="project-details">
        <div class="detail-row">
          <dt>Proyecto</dt>
          <dd>AsignCost – Aplicación del Algoritmo de Asignación en la Industria Láctea (Caso Delizia).</dd>
        </div>
        <div class="detail-row author-row">
          <dt>Autor / Desarrollador</dt>
          <dd>
            <label class="sr-only" for="author-name">Nombre del autor o desarrollador</label>
            <input id="author-name" v-model="authorName" autocomplete="name" />
            <small>Campo editable para completar el nombre antes de la presentación.</small>
          </dd>
        </div>
        <div class="detail-row">
          <dt>Asignatura</dt>
          <dd>Investigación de Operaciones (Proyecto Final – 40%).</dd>
        </div>
      </dl>

      <section class="purpose-card">
        <h2>Propósito académico</h2>
        <p>
          El proyecto explora cómo llevar algoritmos de optimización combinatoria, en particular
          el Método Húngaro, a herramientas web accesibles que apoyen el análisis de costos y la
          toma de decisiones en la industria nacional.
        </p>
      </section>
    </article>
  </main>
</template>

<script setup>
import { ref } from 'vue'

const authorName = ref('Yerko')
</script>

<style scoped>
.about-view {
  display: grid;
  min-height: calc(100vh - 5rem);
  place-items: center;
  padding: 7rem 1.25rem 4rem;
  background: var(--color-bg);
}
.about-card {
  width: min(100%, 58rem);
  padding: clamp(1.5rem, 5vw, 3.5rem);
  border: 1px solid var(--color-border);
  border-radius: 1.5rem;
  background: var(--color-surface);
  box-shadow: 0 24px 70px var(--shadow-color);
}
.about-eyebrow { color: var(--color-primary-dark); font-size: .75rem; font-weight: 800; letter-spacing: .14em; }
h1 { margin: .8rem 0; color: var(--color-text); font-size: clamp(2.4rem, 6vw, 4rem); }
.about-intro { max-width: 45rem; color: var(--color-muted); font-size: 1.05rem; line-height: 1.75; }
.project-details { margin: 2rem 0; }
.detail-row { display: grid; grid-template-columns: minmax(10rem, .7fr) 1.8fr; gap: 1rem; padding: 1rem 0; border-top: 1px solid var(--color-border); }
.detail-row dt { color: var(--color-primary-dark); font-weight: 800; }
.detail-row dd { margin: 0; color: var(--color-text); line-height: 1.6; }
.author-row dd { display: grid; justify-items: start; gap: .35rem; }
.author-row input { width: min(100%, 22rem); padding: .55rem .7rem; border: 1px solid var(--color-primary); border-radius: .5rem; color: var(--color-text); font: inherit; }
.author-row small { color: var(--color-muted); font-size: .8rem; }
.purpose-card { padding: 1.25rem 1.5rem; border-left: 4px solid var(--color-accent); border-radius: .5rem; background: rgb(255 209 0 / 18%); }
.purpose-card h2 { margin: 0 0 .5rem; color: var(--color-primary-dark); font-size: 1.1rem; }
.purpose-card p { margin: 0; color: var(--color-text); line-height: 1.7; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
@media (max-width: 560px) {
  .about-view { padding-inline: .75rem; }
  .detail-row { grid-template-columns: 1fr; gap: .35rem; }
}
</style>
