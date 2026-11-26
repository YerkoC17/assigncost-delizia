<template>
  <main class="report-view">
    <article class="report-card">
      <header class="report-header">
        <span class="report-eyebrow">INFORME ACADÉMICO · INVESTIGACIÓN DE OPERACIONES</span>
        <h1>Algoritmo de Asignación aplicado a la Planta Delizia</h1>
        <p>
          AsignCost: optimización inteligente de costos de producción mediante el Método Húngaro.
        </p>
        <a
          class="download-button"
          href="/recursos/informe_asigncost_delizia.pdf"
          download="informe_asigncost_delizia.pdf"
        >
          Descargar Informe en PDF
        </a>
      </header>

      <figure class="case-media">
        <img
          v-if="mediaAvailable"
          :src="'/recursos/delizia.jpg'"
          alt="Planta Industrial Delizia en El Alto, Bolivia"
          @error="mediaAvailable = false"
        />
        <div v-else class="media-fallback">
          <span class="media-badge">RECURSO MULTIMEDIA</span>
          <strong>Planta Industrial Delizia</strong>
          <p>
            Espacio preparado para una imagen del caso. Agrega
            <code>delizia.jpg</code> a <code>public/recursos/</code> para mostrarla aquí.
          </p>
        </div>
        <figcaption>
          Caso de estudio: asignación de cisternas de leche cruda a líneas de procesamiento.
        </figcaption>
      </figure>

      <div class="report-sections">
        <section class="report-section" id="introduccion">
          <span class="section-number">01</span>
          <div>
            <h2>Introducción</h2>
            <p>
              La optimización de operaciones ayuda a distribuir recursos limitados y tomar
              decisiones consistentes en entornos industriales. En la Planta Industrial Delizia,
              ubicada en El Alto, La Paz, la recepción matutina de leche cruda plantea decisiones
              de asignación entre cisternas y líneas de procesamiento. AsignCost presenta este
              problema mediante una herramienta web interactiva basada en el Método Húngaro.
            </p>
          </div>
        </section>

        <section class="report-section" id="problema">
          <span class="section-number">02</span>
          <div>
            <h2>Definición del Problema</h2>
            <p>
              En cada jornada se reciben <em>N</em> cisternas y deben asignarse a <em>N</em>
              líneas de producción. Cada combinación tiene un costo operativo
              <em>c<sub>ij</sub></em>, que puede variar según las condiciones de la materia prima
              y los requerimientos del proceso. La asignación debe ser biunívoca: cada cisterna
              se destina a una sola línea y cada línea recibe una sola cisterna.
            </p>
            <p class="problem-question">
              ¿Cómo asignar las <em>N</em> cisternas a las <em>N</em> líneas para minimizar el
              costo total sin repetir orígenes ni destinos?
            </p>
          </div>
        </section>

        <section class="report-section" id="objetivo">
          <span class="section-number">03</span>
          <div>
            <h2>Objetivo General</h2>
            <p>
              Desarrollar la plataforma web interactiva AsignCost, que aplica el Método Húngaro
              para minimizar costos operativos en problemas de asignación y permite crear,
              guardar y volver a cargar escenarios de análisis.
            </p>
          </div>
        </section>

        <section class="report-section" id="marco-teorico">
          <span class="section-number">04</span>
          <div>
            <h2>Marco Teórico</h2>
            <p>
              La Investigación de Operaciones emplea modelos matemáticos para apoyar decisiones
              óptimas. El problema de asignación es un caso particular de programación lineal
              entera: <em>c<sub>ij</sub></em> representa el costo de asignar el origen <em>i</em>
              al destino <em>j</em>, y <em>x<sub>ij</sub></em> vale 1 si esa asignación se realiza
              y 0 en caso contrario.
            </p>
            <div class="equation" aria-label="Minimizar Z igual a la suma de costos cij por variables xij">
              min Z = ∑<sub>i=1</sub><sup>N</sup> ∑<sub>j=1</sub><sup>N</sup>
              c<sub>ij</sub>x<sub>ij</sub>
            </div>
            <ul class="constraint-list">
              <li>∑<sub>j=1</sub><sup>N</sup> x<sub>ij</sub> = 1, para cada origen <em>i</em>.</li>
              <li>∑<sub>i=1</sub><sup>N</sup> x<sub>ij</sub> = 1, para cada destino <em>j</em>.</li>
              <li>x<sub>ij</sub> ∈ {0, 1}, para toda combinación de origen y destino.</li>
            </ul>
            <p>
              Harold W. Kuhn publicó el algoritmo en 1955. Para un problema de minimización,
              el procedimiento puede resumirse en cuatro pasos:
            </p>
            <ol class="hungarian-steps">
              <li><strong>Reducción por filas:</strong> restar el mínimo de cada fila a todos sus elementos.</li>
              <li><strong>Reducción por columnas:</strong> restar el mínimo de cada columna a sus elementos.</li>
              <li><strong>Evaluación de ceros:</strong> cubrir los ceros con el menor número de líneas; si son menos que N, ajustar la matriz y repetir.</li>
              <li><strong>Asignación óptima:</strong> seleccionar ceros independientes, uno por fila y columna, para obtener la solución.</li>
            </ol>
          </div>
        </section>

        <section class="report-section" id="aplicacion">
          <span class="section-number">05</span>
          <div>
            <h2>Aplicación Práctica</h2>
            <p>
              La pizarra permite construir un grafo bipartito N × N con nodos de origen,
              destinos y conexiones ponderadas por costo. El usuario puede editar el escenario,
              resolverlo en modo minimización y revisar las asignaciones resultantes. Los
              escenarios se serializan en formato JSON y se conservan en el almacenamiento local
              del navegador para cargarlos nuevamente desde la aplicación.
            </p>
            <p>
              En el caso ilustrativo de Delizia, la solución asigna Achacachi a UHT Larga Vida
              (420 Bs.), Batallas a Derivados Lácteos (410 Bs.), Viacha a Leche Saborizada
              (430 Bs.) y Patacamaya a Yogurt Bebible (440 Bs.). El total mínimo es
              <strong>1,700 Bs.</strong>, frente al costo de referencia de 2,120 Bs., equivalente
              a un ahorro de <strong>19.8%</strong>.
            </p>
          </div>
        </section>

        <section class="report-section" id="conclusiones">
          <span class="section-number">06</span>
          <div>
            <h2>Conclusiones</h2>
            <p>
              AsignCost muestra cómo la optimización combinatoria puede apoyar decisiones
              concretas de la industria boliviana. La representación visual y la resolución
              matemática acercan el Método Húngaro a estudiantes y equipos de operaciones,
              mediante una herramienta web accesible que no depende de software propietario
              costoso.
            </p>
          </div>
        </section>
      </div>
    </article>
  </main>
</template>

<script setup>
import { ref } from 'vue'

const mediaAvailable = ref(true)
</script>

<style scoped>
.report-view {
  min-height: calc(100vh - 5rem);
  padding: 7rem 1.25rem 4rem;
  background: var(--color-bg);
}
.report-card {
  width: min(100%, 70rem);
  margin: 0 auto;
  padding: clamp(1.25rem, 5vw, 3.5rem);
  border: 1px solid var(--color-border);
  border-radius: 1.5rem;
  background: var(--color-surface);
  box-shadow: 0 24px 70px var(--shadow-color);
}
.report-header { text-align: center; }
.report-eyebrow, .media-badge {
  color: var(--color-primary-dark);
  font-size: .75rem;
  font-weight: 800;
  letter-spacing: .14em;
}
.report-header h1 {
  max-width: 56rem;
  margin: .8rem auto;
  color: var(--color-text);
  font-size: clamp(2rem, 5vw, 3.5rem);
  line-height: 1.15;
}
.report-header p { color: var(--color-muted); line-height: 1.7; }
.download-button {
  display: inline-flex;
  margin-top: .75rem;
  padding: .85rem 1.2rem;
  border-radius: .7rem;
  background: var(--color-accent);
  color: #FFFFFF;
  font-weight: 700;
  text-decoration: none;
}
.download-button:hover { background: var(--color-accent-hover); }
.case-media { margin: 2rem 0 2.5rem; }
.case-media img, .media-fallback {
  display: grid;
  width: 100%;
  min-height: 14rem;
  max-height: 28rem;
  aspect-ratio: 16 / 7;
  place-content: center;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  object-fit: cover;
  background: linear-gradient(135deg, rgb(32 169 211 / 12%), rgb(255 209 0 / 18%));
}
.media-fallback { padding: 1.5rem; text-align: center; color: var(--color-text); }
.media-fallback strong { margin-top: .6rem; font-size: 1.35rem; }
.media-fallback p { max-width: 35rem; color: var(--color-muted); line-height: 1.6; }
.media-fallback code { padding: .1rem .3rem; border-radius: .25rem; background: #FFFFFF; }
.case-media figcaption { margin-top: .55rem; color: var(--color-muted); font-size: .85rem; text-align: center; }
.report-sections { display: grid; gap: 1.5rem; }
.report-section {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: 1rem;
  padding: 1.35rem 0;
  border-top: 1px solid var(--color-border);
  color: var(--color-text);
}
.section-number { color: var(--color-accent); font-weight: 900; }
.report-section h2 { margin: 0 0 .7rem; color: var(--color-primary-dark); font-size: 1.35rem; }
.report-section p { margin: 0 0 .75rem; color: var(--color-text); line-height: 1.75; }
.problem-question {
  padding: .9rem 1rem;
  border-left: 4px solid var(--color-accent);
  background: rgb(255 209 0 / 18%);
  font-weight: 700;
}
.equation {
  margin: 1rem 0;
  padding: 1rem;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: .7rem;
  background: var(--color-bg);
  color: var(--color-primary-dark);
  font-size: clamp(1rem, 2.6vw, 1.4rem);
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
}
.constraint-list, .hungarian-steps { padding-left: 1.4rem; color: var(--color-text); line-height: 1.75; }
.constraint-list { list-style-type: disc; }
.hungarian-steps li { padding: .25rem 0; }
@media (max-width: 600px) {
  .report-view { padding-inline: .75rem; }
  .report-card { padding: 1.2rem; border-radius: 1rem; }
  .report-section { grid-template-columns: 1.8rem minmax(0, 1fr); gap: .6rem; }
}
</style>
