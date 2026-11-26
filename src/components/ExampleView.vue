<template>
  <main class="example-view">
    <section class="example-card">
      <span class="example-eyebrow">CASO REAL · PLANTA INDUSTRIAL DELIZIA</span>
      <h1>Ejemplo aplicativo</h1>
      <p class="example-intro">
        En la recepción matutina de la Planta Industrial Delizia, situada en la carretera a
        Viacha, El Alto (La Paz, Bolivia), llegan cuatro cisternas de leche cruda desde
        Achacachi, Batallas, Viacha y Patacamaya. Cada carga presenta distintas condiciones de
        acidez y grasa, que deben considerarse al planificar su procesamiento.
      </p>
      <p class="example-intro">
        El reto es asignar cada cisterna a una línea de producción —UHT Larga Vida, Yogurt
        Bebible, Leche Saborizada o Derivados Lácteos— sin repetir destinos y minimizando los
        costos operativos estimados.
      </p>

      <div class="cost-table-wrapper">
        <table class="cost-table">
          <caption class="sr-only">Costos operativos en bolivianos para asignar cisternas a líneas de producción</caption>
          <thead>
            <tr>
              <th scope="col">Cisterna de origen</th>
              <th v-for="line in DELIZIA_LINE_DESCRIPTIONS" :key="line" scope="col">{{ line }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(origin, rowIndex) in DELIZIA_ORIGINS" :key="origin">
              <th scope="row">{{ origin }}</th>
              <td
                v-for="(cost, colIndex) in DELIZIA_COSTS[rowIndex]"
                :key="DELIZIA_LINES[colIndex]"
                :class="{ 'optimal-cost': optimalAssignmentColumns[rowIndex] === colIndex }"
              >
                {{ cost }} <span>Bs.</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="optimal-result" aria-label="Resultado óptimo del caso Delizia">
        <div class="optimal-result-heading">
          <span class="result-label">Asignación óptima con el Método Húngaro</span>
          <strong>1,700 Bs.</strong>
          <span class="result-caption">Costo total mínimo</span>
        </div>
        <div class="saving-badge">
          <strong>19.8% de ahorro</strong>
          <span>1,700 Bs. frente al costo de referencia de 2,120 Bs. (420 Bs. menos)</span>
        </div>
      </div>
      <p class="example-note">
        Las celdas resaltadas muestran la solución: Achacachi → UHT, Batallas → Derivados,
        Viacha → Saborizada y Patacamaya → Yogurt.
      </p>
      <button class="resolve-button" type="button" @click="$emit('resolve-delizia')">
        Resolver problema en la Pizarra
        <ArrowUpRight :size="18" />
      </button>
    </section>
  </main>
</template>

<script setup>
import { ArrowUpRight } from '@lucide/vue'
import {
  DELIZIA_COSTS,
  DELIZIA_LINE_DESCRIPTIONS,
  DELIZIA_LINES,
  DELIZIA_ORIGINS
} from '../config/deliziaCase'

defineEmits(['resolve-delizia'])

const optimalAssignmentColumns = [0, 3, 2, 1]
</script>

<style scoped>
.example-view {
  display: grid;
  min-height: calc(100vh - 5rem);
  place-items: center;
  padding: 7rem 1.5rem 4rem;
  background: var(--bg-body);
}

.example-card {
  width: min(100%, 70rem);
  padding: clamp(1.5rem, 5vw, 3.5rem);
  border: 1px solid var(--border-color);
  border-radius: 2rem;
  background: var(--bg-surface);
  box-shadow: 0 24px 70px var(--shadow-color);
}

.example-eyebrow {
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

.example-intro, .example-note {
  color: var(--text-secondary);
  line-height: 1.8;
}

.example-intro {
  max-width: 58rem;
  margin: 0 0 1.5rem;
  font-size: 1.05rem;
}
.example-intro + .example-intro { margin-top: -1rem; }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.cost-table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: .9rem;
}

.cost-table {
  width: 100%;
  min-width: 42rem;
  border-collapse: collapse;
  color: var(--text-primary);
  text-align: left;
}

.cost-table th, .cost-table td {
  padding: .9rem 1rem;
  border-bottom: 1px solid var(--border-color);
}

.cost-table thead th {
  background: var(--color-primary);
  color: #FFFFFF;
  font-size: .85rem;
}

.cost-table tbody th {
  font-weight: 700;
}

.cost-table tbody td {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.cost-table tbody td span {
  color: var(--text-secondary);
  font-size: .78rem;
}

.cost-table tbody tr:last-child th,
.cost-table tbody tr:last-child td {
  border-bottom: 0;
}

.cost-table tbody td.optimal-cost {
  border: 1px solid var(--color-accent);
  background-color: rgb(255 209 0 / 25%);
  color: var(--color-text);
  font-weight: 700;
}

.optimal-result {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.25rem;
}
.optimal-result-heading, .saving-badge {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: .25rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--border-color);
  border-radius: .9rem;
}
.optimal-result-heading { flex: 0 0 auto; background: var(--color-primary-dark); color: #FFFFFF; }
.result-label, .result-caption { font-size: .78rem; }
.result-caption { opacity: .85; }
.optimal-result-heading strong { color: var(--color-secondary); font-size: 1.6rem; }
.saving-badge { flex: 1; background: rgb(255 209 0 / 25%); border-color: var(--color-secondary); color: var(--color-text); }
.saving-badge strong { color: var(--color-accent); font-size: 1.1rem; }
.saving-badge span { font-size: .9rem; line-height: 1.5; }
.example-note { margin: 1.25rem 0 0; }

.resolve-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .6rem;
  margin-top: 1.5rem;
  padding: .9rem 1.25rem;
  border: 0;
  border-radius: .8rem;
  background: var(--color-accent);
  box-shadow: 0 10px 28px var(--shadow-color);
  color: white;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.resolve-button:hover { filter: brightness(1.08); }
.resolve-button:hover { background: var(--color-accent-hover); }
@media (max-width: 700px) {
  .optimal-result { flex-direction: column; }
  .example-view { padding-inline: 1rem; }
}
</style>
