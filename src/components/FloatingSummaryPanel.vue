<script setup>
import { ref, computed } from 'vue'
import { X, GripHorizontal, Calculator, ArrowRight } from '@lucide/vue'

const props = defineProps({
  show: Boolean,
  result: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close'])

// Lógica para arrastrar / mover el panel flotante
const position = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const startPos = ref({ x: 0, y: 0 })

const startDrag = (e) => {
  isDragging.value = true
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY
  
  startPos.value = {
    x: clientX - position.value.x,
    y: clientY - position.value.y
  }

  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
  window.addEventListener('touchmove', onDrag)
  window.addEventListener('touchend', stopDrag)
}

const onDrag = (e) => {
  if (!isDragging.value) return
  const clientX = e.touches ? e.touches[0].clientX : e.clientX
  const clientY = e.touches ? e.touches[0].clientY : e.clientY
  
  position.value = {
    x: clientX - startPos.value.x,
    y: clientY - startPos.value.y
  }
}

const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
  window.removeEventListener('touchmove', onDrag)
  window.removeEventListener('touchend', stopDrag)
}

// Normalización adaptativa de datos
const normalizedMode = computed(() => props.result?.mode || props.result?.modo || 'minimize')
const isMaximize = computed(() => normalizedMode.value === 'maximize')

const totalValue = computed(() => {
  if (props.result?.totalCost !== undefined && props.result?.totalCost !== null) return props.result.totalCost
  if (props.result?.costoTotal !== undefined && props.result?.costoTotal !== null) return props.result.costoTotal
  if (props.result?.totalBenefit !== undefined && props.result?.totalBenefit !== null) return props.result.totalBenefit
  return 0
})

const formattedTotalValue = computed(() => {
  const formattedValue = new Intl.NumberFormat('en-US').format(totalValue.value)
  return props.result?.currency ? `${formattedValue} ${props.result.currency}` : formattedValue
})

const normalizedAssignments = computed(() => {
  const list = props.result?.assignments || props.result?.asignaciones || []
  return list.map(a => ({
    rowLabel: a.rowLabel || a.origen || a.row || 'Fila',
    colLabel: a.colLabel || a.destino || a.col || 'Columna',
    originalCost: a.originalCost ?? a.costo ?? a.weight ?? 0
  }))
})
</script>

<template>
  <div
    v-if="show && result && normalizedAssignments.length > 0"
    class="summary-panel"
    :style="{ transform: `translate(calc(-50% + ${position.x}px), ${position.y}px)` }"
  >
    <div
      @mousedown="startDrag"
      @touchstart="startDrag"
      class="summary-header"
    >
      <div class="summary-heading">
        <GripHorizontal class="summary-grip" />
        <span>
          Resumen de Asignación Óptima
        </span>
      </div>

      <button
        @click="emit('close')"
        class="summary-close"
        title="Cerrar resumen"
      >
        <X />
      </button>
    </div>

    <div class="summary-body">
      <div class="summary-total">
        <div class="summary-total-icon"><Calculator /></div>
        <div>
          <div class="summary-total-label">
            {{ result.currency ? (isMaximize ? 'Beneficio Total Máximo' : 'Costo Total Mínimo') : (isMaximize ? 'Beneficio Total' : 'Costo Total') }}
          </div>
          <div class="summary-total-value">
            {{ formattedTotalValue }}
          </div>
        </div>
      </div>

      <div class="summary-assignments">
        <div
          v-for="(asig, idx) in normalizedAssignments"
          :key="idx"
          class="summary-assignment"
        >
          <span class="summary-origin">{{ asig.rowLabel }}</span>
          <ArrowRight class="summary-arrow" />
          <span class="summary-destination">{{ asig.colLabel }}</span>
          <span class="summary-cost">
            Valor: {{ asig.originalCost }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.summary-panel {
  position: fixed;
  z-index: 40;
  bottom: 1.5rem;
  left: 50%;
  width: max-content;
  max-width: calc(100vw - 2rem);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-surface);
  box-shadow: 0 16px 40px rgba(15, 76, 108, .18);
  user-select: none;
}

.summary-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: .65rem 1rem;
  background: var(--color-primary);
  color: #FFFFFF;
  cursor: grab;
}

.summary-heading { display: flex; align-items: center; gap: .5rem; font-size: .75rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.summary-grip { width: 1rem; height: 1rem; opacity: .8; }
.summary-close { display: grid; width: 1.8rem; height: 1.8rem; place-items: center; border: 0; border-radius: .45rem; background: transparent; color: #FFFFFF; cursor: pointer; }
.summary-close:hover { background: rgba(255, 255, 255, .18); }
.summary-close svg { width: 1rem; height: 1rem; }
.summary-body { display: flex; align-items: center; gap: 1rem; padding: 1rem; }
.summary-total { display: flex; min-width: 12rem; align-items: center; gap: .75rem; padding: .7rem .85rem; border: 1px solid var(--color-secondary); border-radius: .75rem; background: var(--color-secondary); }
.summary-total-icon { display: grid; width: 2.4rem; height: 2.4rem; place-items: center; border-radius: .6rem; background: rgba(255, 255, 255, .45); color: var(--color-primary-dark); }
.summary-total-icon svg { width: 1.25rem; height: 1.25rem; }
.summary-total-label { color: var(--color-primary-dark); font-size: .65rem; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
.summary-total-value { color: var(--color-text); font-size: 1.2rem; font-weight: 900; }
.summary-assignments { display: flex; max-width: min(52vw, 42rem); align-items: center; gap: .5rem; overflow-x: auto; padding: .15rem; }
.summary-assignment { display: flex; flex: 0 0 auto; align-items: center; gap: .45rem; padding: .5rem .65rem; border: 1px solid var(--color-border); border-radius: .7rem; background: #FFFFFF; color: var(--color-text); font-size: .7rem; white-space: nowrap; }
.summary-origin { color: var(--color-primary); font-weight: 800; }
.summary-destination { color: var(--color-primary-dark); font-weight: 800; }
.summary-arrow { width: .85rem; height: .85rem; color: #94A3B8; }
.summary-cost { margin-left: .1rem; padding: .2rem .35rem; border: 1px solid var(--color-border); border-radius: .35rem; background: #F1F5F9; color: var(--color-muted); font-size: .65rem; }

@media (max-width: 760px) {
  .summary-body { align-items: stretch; flex-direction: column; }
  .summary-assignments { max-width: calc(100vw - 4rem); }
}
</style>