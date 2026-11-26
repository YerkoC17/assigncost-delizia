<template>
  <div class="canvas-workspace">

    <!-- Barra de Herramientas Superior -->
    <div class="canvas-header">
      <div class="header-left">
        <button @click="$emit('back')" class="btn-icon-only" title="Volver a Inicio">
          <ArrowLeft class="icon" />
        </button>
        <div class="header-info">
          <h2 class="header-title">
            Pizarra de Asignación
            <span class="status-indicator"></span>
          </h2>
          <p class="header-subtitle">
            {{ getModeDescription() }}
          </p>
        </div>
      </div>

      <div class="stats-container">
        <div class="stat-badge">
          Nodos: <strong class="stat-number">{{ nodes.length }}</strong>
        </div>
        <div class="stat-badge">
          Aristas: <strong class="stat-number">{{ edges.length }}</strong>
        </div>
        <div v-if="optimalEdgeIds && optimalEdgeIds.length > 0" class="stat-badge stat-badge-optimal">
          Asignados: <strong class="stat-number">{{ optimalEdgeIds.length }}</strong>
          <button @click="$emit('clear-optimal')" class="btn-clear-opt" title="Quitar solución">✕</button>
        </div>
      </div>

      <div class="header-actions">
        <button @click="$emit('save')" class="btn-text btn-save-graph">
          <Save class="btn-icon" />
          <span>Guardar</span>
        </button>
        <button @click="$emit('show-report')" class="btn-text btn-report" title="Abrir el informe académico">
          <BookOpen class="btn-icon" />
          <span>Informe</span>
        </button>
        <button @click="$emit('open-load')" class="btn-text btn-load-graph" title="Abrir un grafo de asignación ya guardado">
          <FolderOpen class="btn-icon" />
          <span>Cargar</span>
        </button>
        <button @click="$emit('load-delizia-case')" class="btn-text btn-delizia-case" title="Cargar el caso de estudio de la Planta Delizia">
          <Factory class="btn-icon" />
          <span>Cargar Caso Delizia</span>
        </button>
        <button @click="showMatrixModal = true" class="btn-text btn-matrix" title="Consultar la matriz de costos">
          <Grid3x3 class="btn-icon" />
          <span>Matriz</span>
        </button>
        <button @click="openSolverChoiceModal" class="btn-text btn-resolver" title="Resolver el problema de asignación">
          <Sparkles class="btn-icon" />
          <span> Resolver</span>
        </button>
        <a
          href="/recursos/manual_pizarra_asigncost.pdf"
          target="_blank"
          rel="noopener"
          class="btn-text"
          title="Abrir el manual de usuario en una pestaña nueva"
        >
          <BookOpen class="btn-icon" />
          <span>Manual</span>
        </a>
        <button @click="confirmClear" class="btn-text btn-danger" title="Limpiar el lienzo">
          <Trash2 class="btn-icon" />
          <span>Limpiar</span>
        </button>
      </div>
    </div>

    <!-- Panel Lateral Izquierdo -->
    <div class="side-panel">
      <button
        v-for="tool in tools"
        :key="tool.id"
        class="tool-btn"
        :class="{ 'tool-active': activeTool === tool.id }"
        @click="setActiveTool(tool.id)"
        :title="tool.description"
      >
        <component :is="tool.icon" class="tool-icon" />
        <span class="tool-label">{{ tool.label }}</span>
      </button>
    </div>

    <!-- Indicador de Lienzo Vacío -->
    <div v-if="nodes.length === 0 && activeTool !== 'delete'" class="empty-indicator">
      <div class="empty-icon-wrapper">
        <MousePointerClick class="empty-icon" />
      </div>
      <h3 class="empty-title">Lienzo Vacío</h3>
      <p class="empty-desc">
        Selecciona <strong>Nodo</strong> en el panel izquierdo y haz clic o pulsa el lienzo para crear uno.
      </p>
    </div>

    <!-- Mensajes de Ayuda -->
    <div v-if="activeTool === 'connect' && selectedNodeId" class="connection-tip">
      <span class="pulse-dot"></span>
      <span>Origen seleccionado. Elige un destino para crear la conexión o pulsa el fondo para cancelar.</span>
    </div>

    <div v-if="activeTool === 'delete'" class="connection-tip delete-tip">
      <span class="pulse-dot"></span>
      <span>Modo de eliminación: selecciona un nodo o una conexión; se solicitará confirmación.</span>
    </div>

    <div v-if="activeTool === 'edit'" class="connection-tip edit-tip">
      <span class="pulse-dot"></span>
      <span>Modo de edición: selecciona un nodo o una conexión para modificar sus propiedades.</span>
    </div>

    <!-- Contenedor del Lienzo SVG -->
    <div
      class="canvas-container"
      ref="canvasContainerRef"
      @mousedown="onCanvasMouseDown"
      @touchstart="onCanvasTouchStart"
    >
      <svg
        ref="svgRef"
        class="svg-canvas"
        @mousemove="onMouseMove"
        @touchmove="onTouchMove"
        @mouseup="onMouseUp"
        @touchend="onTouchEnd"
      >
        <g :transform="`translate(${panOffset.x}, ${panOffset.y})`">
          <defs>
            <marker id="arrow-assignment-slate" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#94A3B8" />
            </marker>
            <marker id="arrow-assignment-hover" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0F4C6C" />
            </marker>
            <marker id="arrow-assignment-optimal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#E31E24" />
            </marker>
          </defs>

          <g v-for="edge in processedEdges" :key="edge.id" class="edge-group">
            <path
              :d="edge.path"
              fill="none"
              :stroke="edge.isOptimal ? '#E31E24' : (edge.customColor || edge.color)"
              :stroke-width="edge.isOptimal ? 4 : 2.5"
              class="edge-path"
              :class="{ 
                'edge-highlight': hoveredEdgeId === edge.id,
                'edge-optimal-flow': edge.isOptimal
              }"
              :marker-end="`url(#${edge.isOptimal ? 'arrow-assignment-optimal' : edge.markerId})`"
              @mousedown.stop="onEdgeMouseDown(edge, $event)"
              @touchstart.stop.prevent="onEdgeTouchStart(edge, $event)"
              @mouseenter="hoveredEdgeId = edge.id"
              @mouseleave="hoveredEdgeId = null"
            />
            <path
              :d="edge.path"
              fill="none"
              stroke="transparent"
              stroke-width="40"
              class="edge-touch-area"
              @mousedown.stop="onEdgeMouseDown(edge, $event)"
              @touchstart.stop.prevent="onEdgeTouchStart(edge, $event)"
            />
            <g
              :transform="`translate(${edge.labelX}, ${edge.labelY})`"
              class="edge-label-group"
              @mousedown.stop="onEdgeMouseDown(edge, $event)"
              @touchstart.stop.prevent="onEdgeTouchStart(edge, $event)"
            >
              <rect
                :x="-edge.rectW / 2"
                :y="-12"
                :width="edge.rectW"
                :height="24"
                rx="6"
                class="edge-rect"
                :class="{ 'edge-rect-optimal': edge.isOptimal }"
                :style="{ stroke: edge.isOptimal ? '#E31E24' : (edge.customColor || edge.color) }"
              />
              <text 
                y="4" 
                class="edge-text"
                :class="{ 'edge-text-optimal': edge.isOptimal }"
                fill="#1A1A1A"
              >
                {{ edge.weight }}
              </text>
            </g>
          </g>

          <g
            v-for="node in nodes"
            :key="node.id"
            :transform="`translate(${node.x}, ${node.y})`"
            class="node-group"
            :class="{
              'node-active': selectedNodeId === node.id,
              'node-hover': hoveredNodeId === node.id,
              'node-dragging': draggedNodeId === node.id,
              'node-delete-mode': activeTool === 'delete'
            }"
            @mousedown.stop="onNodeMouseDown(node, $event)"
            @touchstart.stop.prevent="onNodeTouchStart(node, $event)"
            @mouseenter="hoveredNodeId = node.id"
            @mouseleave="hoveredNodeId = null"
          >
            <title>{{ node.label }}</title>
            <circle 
              r="28" 
              class="node-circle" 
              :class="{ 'node-circle-optimal': isNodeInOptimal(node.id) }"
              :style="{ '--node-color': node.color || '#94A3B8' }"
            />
            <text class="node-text" y="1" dominant-baseline="middle">
              {{ truncateLabel(node.label) }}
            </text>
          </g>
        </g>
      </svg>
    </div>

    <!-- Modal Matriz (solo tabla) -->
    <AssignmentMatrix
      :show="showMatrixModal"
      mode="matrix"
      :nodes="nodes"
      :edges="edges"
      @close="showMatrixModal = false"
    />

    <!-- Modal Resolver (pregunta MIN/MAX) -->
    <AssignmentMatrix
      :show="showSolverChoiceModal"
      mode="solver"
      :nodes="nodes"
      :edges="edges"
      @close="showSolverChoiceModal = false"
      @resolve="handleSolverChoice"
    />

    <!-- Modal de Advertencia -->
    <AssignmentWarning
      :show="showWarningModal"
      :title="warningTitle"
      :message="warningMessage"
      :sub-message="warningSubMessage"
      @close="showWarningModal = false"
    />

    <!-- Único Modal de Resolución Paso a Paso en Carrusel Animado -->
    <HungarianCarouselStepsModal
      :show="isStepsModalOpen"
      :result="solverResult"
      :rows="matrixHeaders.rows"
      :cols="matrixHeaders.cols"
      @close="isStepsModalOpen = false"
      @apply="applySolutionOnCanvas"
    />
    <!-- Panel Resumen Flotante (Movible y Cerrable) -->
<FloatingSummaryPanel
  :show="showFloatingSummary"
  :result="solverResult"
  @close="showFloatingSummary = false"
/>

  </div>
</template>


<script setup>
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import {
  ArrowLeft,
  Trash2,
  BookOpen,
  MousePointerClick,
  Grid3x3,
  Save,
  Plus,
  Link,
  Hand,
  Eraser,
  Pencil,
  Sparkles,
  X,
  FolderOpen,
  Factory
} from '@lucide/vue'
import AssignmentMatrix from './AssignmentMatrixModal.vue'
import AssignmentWarning from './AssignmentWarning.vue'
import HungarianCarouselStepsModal from './HungarianCarouselStepsModal.vue'
import FloatingSummaryPanel from './FloatingSummaryPanel.vue'

const showFloatingSummary = ref(false)
import { solveAlgorithm } from '../utils/solver.js'

const matrixHeaders = computed(() => {
  const sourceIds = [...new Set(props.edges.map(e => e.sourceId))]
  const targetIds = [...new Set(props.edges.map(e => e.targetId))]

  const sourceNodes = props.nodes.filter(n => sourceIds.includes(n.id))
  const targetNodes = props.nodes.filter(n => targetIds.includes(n.id))

  const numRows = sourceNodes.length
  const numCols = targetNodes.length
  const N = Math.max(numRows, numCols)

  const rows = sourceNodes.map(n => ({ id: n.id, label: n.label }))
  for (let i = numRows + 1; i <= N; i++) {
    rows.push({ id: `dummy-row-${i}`, label: `Ficticio ${i - numRows}` })
  }

  const cols = targetNodes.map(n => ({ id: n.id, label: n.label }))
  for (let j = numCols + 1; j <= N; j++) {
    cols.push({ id: `dummy-col-${j}`, label: `Ficticio ${j - numCols}` })
  }

  return { rows, cols }
})

const props = defineProps({
  nodes: { type: Array, required: true, default: () => [] },
  edges: { type: Array, required: true, default: () => [] },
  optimalEdgeIds: { type: Array, default: () => [] },
  algorithmType: { type: String, default: 'asignacion' },
  autoResolveRequest: { type: Number, default: 0 }
})

const emit = defineEmits([
  'back', 'save', 'open-load', 'clear',
  'show-report', 'load-delizia-case', 'create-node', 'create-edge', 'edit-node', 'edit-edge',
  'delete-node', 'delete-edge', 'clear-optimal', 'solution-found'
])

const canvasContainerRef = ref(null)
const svgRef = ref(null)

const tools = [
  { id: 'node', label: 'Nodo', icon: Plus, description: 'Crear un nodo en el lienzo' },
  { id: 'connect', label: 'Conectar', icon: Link, description: 'Conectar un nodo de origen con uno de destino' },
  { id: 'move', label: 'Mover', icon: Hand, description: 'Mover un nodo en el lienzo' },
  { id: 'delete', label: 'Borrar', icon: Eraser, description: 'Eliminar un nodo o una conexión con confirmación' },
  { id: 'edit', label: 'Editar', icon: Pencil, description: 'Editar el nombre, color o costo de un elemento' }
]

const activeTool = ref('node')
const selectedNodeId = ref(null)
const draggedNodeId = ref(null)
const dragOffset = ref({ x: 0, y: 0 })
const hasDragged = ref(false)
const hoveredNodeId = ref(null)
const hoveredEdgeId = ref(null)

const showMatrixModal = ref(false)
const showSolverChoiceModal = ref(false)
const isStepsModalOpen = ref(false)
const solverMode = ref('minimize')

const solverResult = ref({
  alpha: [], beta: [], costMatrix: [], rawCostMatrix: [],
  rowReducedMatrix: [], finalMatrix: [], assignments: [],
  optimalEdgeIds: [], totalCost: 0, mode: 'minimize',
  maxWeight: 0, INF: Number.MAX_SAFE_INTEGER
})

const showWarningModal = ref(false)
const warningTitle = ref('')
const warningMessage = ref('')
const warningSubMessage = ref('')

const openWarning = (title, message, subMessage = '') => {
  warningTitle.value = title
  warningMessage.value = message
  warningSubMessage.value = subMessage
  showWarningModal.value = true
}

const canvasTouchStart = ref({ x: 0, y: 0 })
const canvasTouchMoved = ref(false)
const TOUCH_THRESHOLD = 10
const panOffset = ref({ x: 0, y: 0 })
const twoFingerStart = ref({ x: 0, y: 0 })

const preventScroll = (e) => {
  if (e.target.closest('.canvas-container')) {
    e.preventDefault()
  }
}

onMounted(() => {
  document.addEventListener('touchmove', preventScroll, { passive: false })
})

onUnmounted(() => {
  document.removeEventListener('touchmove', preventScroll)
})

const setActiveTool = (toolId) => {
  activeTool.value = toolId
  selectedNodeId.value = null
}

const getModeDescription = () => {
  const tool = tools.find(t => t.id === activeTool.value)
  return tool ? tool.description : 'Selecciona una herramienta'
}

const truncateLabel = (label) => {
  if (!label) return ''
  const deliziaLabels = {
    Achacachi: 'Achaca',
    Batallas: 'Batall',
    Patacamaya: 'Pataca',
    'Línea 1: UHT': 'L1 UHT',
    'Línea 2: Yogurt': 'L2 Yog',
    'Línea 3: Saborizada': 'L3 Sab',
    'Línea 4: Derivados': 'L4 Der'
  }
  if (deliziaLabels[label]) return deliziaLabels[label]
  return label.length > 6 ? label.slice(0, 5) + '..' : label
}

const isNodeInOptimal = (nodeId) => {
  if (!props.optimalEdgeIds || props.optimalEdgeIds.length === 0) return false
  return props.edges.some(
    e => props.optimalEdgeIds.includes(e.id) && (e.sourceId === nodeId || e.targetId === nodeId)
  )
}

const confirmClear = () => {
  emit('clear')
}

const openSolverChoiceModal = () => {
  if (props.nodes.length === 0) {
    openWarning(
      'Lienzo Vacío',
      'No hay nodos en el lienzo para resolver.',
      'Crea nodos y conexiones unidireccionales antes de resolver.'
    )
    return
  }
  showSolverChoiceModal.value = true
}

const handleSolverChoice = (mode) => {
  executeSolver(mode)

  showSolverChoiceModal.value = false
  showMatrixModal.value = false
  isStepsModalOpen.value = true
}

const executeSolver = (mode, currency = null) => {
  solverMode.value = mode
  const result = solveAlgorithm(props.nodes, props.edges, mode)

  solverResult.value = {
    ...result,
    mode: mode,
    modo: mode,
    ...(currency ? { currency } : {})
  }

  emit('solution-found', solverResult.value)
  showFloatingSummary.value = true
}

watch(
  () => props.autoResolveRequest,
  async (request) => {
    if (!request) return
    await nextTick()
    executeSolver('minimize', 'Bs.')
  },
  { flush: 'post', immediate: true }
)

// ============================================================
// Quitar la solución cuando ya no corresponde al grafo
// ============================================================
const EMPTY_RESULT = () => ({
  alpha: [], beta: [], costMatrix: [], rawCostMatrix: [],
  rowReducedMatrix: [], finalMatrix: [], assignments: [],
  optimalEdgeIds: [], totalCost: 0, mode: 'minimize',
  maxWeight: 0, INF: Number.MAX_SAFE_INTEGER
})

const resetSolution = () => {
  showFloatingSummary.value = false
  isStepsModalOpen.value = false
  solverResult.value = EMPTY_RESULT()
  if (props.optimalEdgeIds && props.optimalEdgeIds.length > 0) emit('clear-optimal')
}

// Al limpiar, borrar o editar nodos y conexiones (o cargar otro grafo), la solución
// anterior deja de ser válida. Mover nodos NO cambia la solución, por eso no se
// consideran las posiciones.
watch(
  () => [
    props.nodes.map((node) => `${node.id}:${node.label}`).join('|'),
    props.edges.map((edge) => `${edge.id}:${edge.sourceId}:${edge.targetId}:${edge.weight}`).join('|')
  ],
  () => resetSolution()
)

// Si se quita la solución con la ✕ de "Asignados", también se cierra el resumen
watch(
  () => (props.optimalEdgeIds ? props.optimalEdgeIds.length : 0),
  (length) => {
    if (length === 0) showFloatingSummary.value = false
  }
)

const applySolutionOnCanvas = () => {
  emit('solution-found', solverResult.value)
  isStepsModalOpen.value = false
}

const isAssignedCell = (asignaciones, rIdx, cIdx) => {
  if (!asignaciones) return false
  return asignaciones.some(a => a.rowIdx === rIdx && a.colIdx === cIdx)
}

const hasDirectedPath = (startId, endId, visited = new Set()) => {
  if (startId === endId) return true
  visited.add(startId)
  const outgoing = props.edges.filter(e => e.sourceId === startId)
  for (const edge of outgoing) {
    if (!visited.has(edge.targetId)) {
      if (hasDirectedPath(edge.targetId, endId, visited)) return true
    }
  }
  return false
}

const processedEdges = computed(() => {
  const nodeRadius = 28

  return props.edges.map(edge => {
    const sourceNode = props.nodes.find(n => n.id === edge.sourceId)
    const targetNode = props.nodes.find(n => n.id === edge.targetId)

    if (!sourceNode || !targetNode) return null

    const x1 = sourceNode.x
    const y1 = sourceNode.y
    const x2 = targetNode.x
    const y2 = targetNode.y

    const dx = x2 - x1
    const dy = y2 - y1
    const distance = Math.hypot(dx, dy) || 1

    const ux = dx / distance
    const uy = dy / distance
    const nx = -uy
    const ny = ux

    const sx = x1 + ux * nodeRadius
    const sy = y1 + uy * nodeRadius
    const ex = x2 - ux * nodeRadius
    const ey = y2 - uy * nodeRadius

    const path = `M ${sx} ${sy} L ${ex} ${ey}`

    const mx = (x1 + x2) / 2
    const my = (y1 + y2) / 2
    const labelX = mx - nx * 14
    const labelY = my - ny * 14

    const rectW = Math.max(28, String(edge.weight).length * 8 + 12)
    const isOptimal = props.optimalEdgeIds && props.optimalEdgeIds.includes(edge.id)

    return {
      id: edge.id, sourceId: edge.sourceId, targetId: edge.targetId, weight: edge.weight,
      path, labelX, labelY, rectW,
      color: '#94A3B8', markerId: 'arrow-assignment-slate', isOptimal,
      customColor: edge.color
    }
  }).filter(Boolean)
})

const onCanvasMouseDown = (e) => {
  if (activeTool.value !== 'node') {
    if (activeTool.value === 'connect' && selectedNodeId.value) {
      selectedNodeId.value = null
    }
    return
  }

  if (selectedNodeId.value) {
    selectedNodeId.value = null
    return
  }

  const rect = svgRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left - panOffset.value.x
  const y = e.clientY - rect.top - panOffset.value.y

  emit('create-node', { x, y })
}

const onCanvasTouchStart = (e) => {
  if (activeTool.value !== 'node') {
    if (activeTool.value === 'connect' && selectedNodeId.value) {
      selectedNodeId.value = null
    }
    return
  }

  if (selectedNodeId.value) {
    selectedNodeId.value = null
    return
  }

  if (e.touches.length !== 1) return

  const touch = e.touches[0]
  canvasTouchStart.value = { x: touch.clientX, y: touch.clientY }
  canvasTouchMoved.value = false
}

const onNodeMouseDown = (node, e) => {
  if (activeTool.value === 'delete') { emit('delete-node', node.id); return }
  if (activeTool.value === 'edit') { emit('edit-node', node); return }
  if (activeTool.value === 'connect') { handleConnectNode(node); return }

  if (activeTool.value === 'move') {
    draggedNodeId.value = node.id
    hasDragged.value = false
    dragOffset.value = { x: e.clientX - node.x, y: e.clientY - node.y }
  }
}

const onNodeTouchStart = (node, e) => {
  if (activeTool.value === 'delete') { emit('delete-node', node.id); return }
  if (activeTool.value === 'edit') { emit('edit-node', node); return }
  if (activeTool.value === 'connect') { handleConnectNode(node); return }

  if (activeTool.value === 'move' && e.touches.length === 1) {
    draggedNodeId.value = node.id
    hasDragged.value = false
    const touch = e.touches[0]
    dragOffset.value = { x: touch.clientX - node.x, y: touch.clientY - node.y }
  }
}

const onEdgeMouseDown = (edge, e) => {
  if (activeTool.value === 'delete') { emit('delete-edge', edge.id); return }
  if (activeTool.value === 'edit') { emit('edit-edge', edge); return }
}

const onEdgeTouchStart = (edge, e) => {
  e.stopPropagation()
  e.preventDefault()
  if (activeTool.value === 'delete') { emit('delete-edge', edge.id); return }
  if (activeTool.value === 'edit') { emit('edit-edge', edge); return }
}

const handleConnectNode = (node) => {
  if (!selectedNodeId.value) {
    selectedNodeId.value = node.id
    return
  }

  const sourceId = selectedNodeId.value
  const targetId = node.id

  if (sourceId === targetId) {
    openWarning('Auto-conexión no permitida', 'Un nodo no puede conectarse a sí mismo en asignación.')
    selectedNodeId.value = null
    return
  }

  const directReverse = props.edges.some(e => e.sourceId === targetId && e.targetId === sourceId)
  const createsCycle = directReverse || hasDirectedPath(targetId, sourceId)

  if (createsCycle) {
    openWarning(
      'Dirección de retorno no permitida',
      'No se permiten nodos de retorno para esta herramienta.',
      'El grafo debe tener una sola dirección (sin retornos ni ciclos).'
    )
    selectedNodeId.value = null
    return
  }

  const alreadyExists = props.edges.some(e => e.sourceId === sourceId && e.targetId === targetId)
  if (alreadyExists) {
    const existing = props.edges.find(e => e.sourceId === sourceId && e.targetId === targetId)
    if (existing) emit('edit-edge', existing)
    selectedNodeId.value = null
    return
  }

  emit('create-edge', { sourceId, targetId })
  selectedNodeId.value = null
}

const onMouseMove = (e) => {
  if (!draggedNodeId.value || activeTool.value !== 'move') return

  hasDragged.value = true
  const node = props.nodes.find(n => n.id === draggedNodeId.value)
  if (node) {
    const rect = svgRef.value.getBoundingClientRect()
    node.x = Math.max(30, Math.min(rect.width - 30, e.clientX - rect.left - panOffset.value.x))
    node.y = Math.max(30, Math.min(rect.height - 30, e.clientY - rect.top - panOffset.value.y))
  }
}

const onMouseUp = () => {
  draggedNodeId.value = null
}

const onTouchMove = (e) => {
  if (e.touches.length === 2) {
    hasDragged.value = true
    canvasTouchMoved.value = true

    const touch1 = e.touches[0]
    const touch2 = e.touches[1]
    const currentX = (touch1.clientX + touch2.clientX) / 2
    const currentY = (touch1.clientY + touch2.clientY) / 2

    if (twoFingerStart.value.x === 0) {
      twoFingerStart.value = { x: currentX, y: currentY }
      return
    }

    const deltaX = currentX - twoFingerStart.value.x
    const deltaY = currentY - twoFingerStart.value.y

    panOffset.value.x += deltaX
    panOffset.value.y += deltaY

    twoFingerStart.value = { x: currentX, y: currentY }
    return
  }

  if (draggedNodeId.value && e.touches.length === 1 && activeTool.value === 'move') {
    hasDragged.value = true
    const touch = e.touches[0]
    const node = props.nodes.find(n => n.id === draggedNodeId.value)
    if (node) {
      const rect = svgRef.value.getBoundingClientRect()
      node.x = Math.max(30, Math.min(rect.width - 30, touch.clientX - rect.left - panOffset.value.x))
      node.y = Math.max(30, Math.min(rect.height - 30, touch.clientY - rect.top - panOffset.value.y))
    }
  }

  if (e.touches.length === 1 && !canvasTouchMoved.value && activeTool.value === 'node') {
    const touch = e.touches[0]
    const dx = Math.abs(touch.clientX - canvasTouchStart.value.x)
    const dy = Math.abs(touch.clientY - canvasTouchStart.value.y)

    if (dx > TOUCH_THRESHOLD || dy > TOUCH_THRESHOLD) {
      canvasTouchMoved.value = true
    }
  }
}

const onTouchEnd = () => {
  twoFingerStart.value = { x: 0, y: 0 }
  draggedNodeId.value = null
}
</script>

<style scoped>
.canvas-workspace {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--bg-body);
  color: var(--text-primary);
  overflow: hidden;
  position: relative;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}

.canvas-header {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-surface);
  z-index: 20;
}

@media (min-width: 640px) {
  .canvas-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.75rem 1.5rem;
  }
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

@media (min-width: 640px) {
  .header-left { flex: 1; }
}

.btn-icon-only {
  padding: 0.5rem;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  min-width: 2.5rem;
  min-height: 2.5rem;
}

.btn-icon-only:active { transform: scale(0.95); }

.icon { width: 1.25rem; height: 1.25rem; }

.header-info { display: flex; flex-direction: column; flex: 1; }

.header-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
}

@media (min-width: 640px) { .header-title { font-size: 1rem; } }

.status-indicator {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: #10b981;
}

.header-subtitle {
  font-size: 0.6rem;
  color: var(--text-secondary);
  margin: 0;
}

@media (min-width: 640px) { .header-subtitle { font-size: 0.7rem; } }

.stats-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 0.7rem;
  width: 100%;
}

@media (min-width: 640px) {
  .stats-container {
    width: auto;
    gap: 1rem;
    font-size: 0.8rem;
    justify-content: flex-start;
  }
}

.stat-badge {
  padding: 0.25rem 0.5rem;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-color);
  border-radius: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.7rem;
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

@media (min-width: 640px) {
  .stat-badge { padding: 0.375rem 0.75rem; font-size: 0.8rem; }
}

.stat-number { color: var(--text-primary); font-weight: 600; }

.stat-badge-optimal {
  background-color: var(--color-secondary);
  border-color: var(--color-secondary);
  color: var(--color-text);
}

.btn-clear-opt {
  background: transparent; border: none; color: var(--color-text);
  cursor: pointer; font-size: 0.7rem; padding: 0 0.2rem;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  flex-wrap: wrap;
}

@media (min-width: 640px) {
  .header-actions {
    width: auto;
    justify-content: flex-end;
    flex-wrap: nowrap;
  }
}

.btn-matrix { border-color: var(--color-primary); color: var(--color-primary); }

.btn-text {
  padding: 0.4rem 0.6rem;
  background-color: #FFFFFF;
  border: 1px solid var(--color-primary);
  border-radius: 0.5rem;
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--color-primary);
  display: flex;
  align-items: center;
  gap: 0.25rem;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
  min-height: 2.5rem;
  text-decoration: none;
}

@media (min-width: 640px) {
  .btn-text {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
    gap: 0.375rem;
    min-height: auto;
  }
}

.btn-text:active { transform: scale(0.95); }
.btn-text.btn-resolver, .btn-text.btn-delizia-case {
  background: var(--color-accent);
  border-color: var(--color-accent);
  color: #FFFFFF;
  font-weight: 700;
}
.btn-text.btn-resolver:hover, .btn-text.btn-delizia-case:hover { background: var(--color-accent-hover); }
.btn-text:not(.btn-resolver):not(.btn-delizia-case):not(.btn-danger):hover {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: #FFFFFF;
}

.btn-danger {
  background-color: #FFFFFF;
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.btn-danger:hover { background: var(--color-accent); color: #FFFFFF; }

.btn-icon { width: 0.9rem; height: 0.9rem; }

@media (min-width: 640px) { .btn-icon { width: 1rem; height: 1rem; } }

.side-panel {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  z-index: 15;
  background-color: var(--color-primary);
  padding: 0.5rem 0.4rem;
  border-radius: 0.75rem;
  border: 1px solid var(--color-primary-dark);
  box-shadow: 0 4px 12px var(--shadow-color);
}

@media (min-width: 640px) {
  .side-panel { left: 1rem; padding: 0.6rem 0.5rem; gap: 0.4rem; }
}

.tool-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.4rem 0.3rem;
  border: 2px solid transparent;
  border-radius: 0.5rem;
  background: transparent;
  color: #FFFFFF;
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 3.2rem;
  min-height: 3.2rem;
}

@media (min-width: 640px) {
  .tool-btn { min-width: 3.8rem; min-height: 3.8rem; padding: 0.5rem 0.4rem; }
}

.tool-btn:hover { background-color: rgba(255, 255, 255, .16); color: #FFFFFF; }
.tool-btn:active { transform: scale(0.92); }

.tool-btn.tool-active, .tool-btn.tool-active:hover {
  border-color: var(--color-secondary);
  background-color: var(--color-secondary);
  color: var(--color-text);
}

.tool-icon { width: 1.2rem; height: 1.2rem; }

@media (min-width: 640px) { .tool-icon { width: 1.4rem; height: 1.4rem; } }

.tool-label { font-size: 0.5rem; font-weight: 600; margin-top: 0.1rem; }

@media (min-width: 640px) { .tool-label { font-size: 0.6rem; margin-top: 0.15rem; } }

.empty-indicator {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  max-width: 18rem;
  pointer-events: none;
  padding: 1.5rem;
  border-radius: 1rem;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 6px -1px var(--shadow-color);
  z-index: 10;
}

.empty-icon-wrapper {
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 50%;
  background-color: var(--accent-soft-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  color: var(--accent-solid);
}

.empty-icon { width: 1.8rem; height: 1.8rem; }

.empty-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
  margin-top: 0;
}

.empty-desc {
  font-size: 0.8rem;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.4;
}

.connection-tip {
  position: absolute;
  bottom: 5rem;
  left: 50%;
  transform: translateX(-50%);
  padding: 0.6rem 1rem;
  background-color: var(--accent-soft-bg);
  color: var(--accent-solid);
  font-size: 0.75rem;
  font-weight: 500;
  border: 1px solid var(--accent-solid);
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px -1px var(--shadow-color);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 20;
  max-width: 90%;
  text-align: center;
}

.delete-tip { background-color: #FFFFFF; border-color: var(--color-accent); color: var(--color-accent); }
.edit-tip { background-color: #FFFFFF; border-color: var(--color-primary-dark); color: var(--color-primary-dark); }

.pulse-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--accent-solid);
  animation: pulse 1s infinite;
}

.delete-tip .pulse-dot { background-color: var(--color-accent); }
.edit-tip .pulse-dot { background-color: var(--color-primary-dark); }

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.3); }
}

/* ===== CONTENEDOR DEL LIENZO ===== */
.canvas-container {
  flex-grow: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  position: relative;
  cursor: crosshair;
  overflow: hidden;
  touch-action: none;
  background-color: var(--bg-body);
}

.svg-canvas {
  display: block;
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  background-color: transparent !important;
  touch-action: none;
}

.edge-path {
  transition: stroke-width 0.15s ease, stroke 0.15s ease, filter 0.15s ease;
  cursor: pointer;
}

.edge-path:active { stroke-width: 5px; }

.edge-highlight { stroke-width: 4px; filter: brightness(1.2); }

.edge-optimal-flow {
  stroke: #E31E24 !important;
  stroke-width: 4px !important;
  stroke-dasharray: 6 3;
  animation: dashFlow 1s linear infinite;
  filter: drop-shadow(0 0 5px rgba(227, 30, 36, .35));
}

@keyframes dashFlow {
  from { stroke-dashoffset: 18; }
  to { stroke-dashoffset: 0; }
}

.edge-touch-area { cursor: pointer; }
.edge-label-group { cursor: pointer; }

.edge-rect {
  fill: var(--bg-surface);
  stroke: var(--border-color);
  stroke-width: 1.5px;
}

.edge-rect-optimal {
  stroke: #E31E24 !important;
  fill: #FFD100 !important;
}

.edge-text {
  font-family: system-ui, sans-serif;
  font-size: 12px;
  font-weight: 700;
  text-anchor: middle;
  fill: var(--text-primary);
}

.edge-text-optimal { fill: #1A1A1A !important; font-weight: 800; }

.node-circle {
  fill: var(--bg-surface);
  stroke: var(--node-color, var(--text-secondary));
  stroke-width: 2.5px;
  transition: all 0.15s ease-in-out;

  filter: drop-shadow(0 2px 4px rgba(15, 76, 108, .14));
}

.node-circle-optimal {
  stroke: #E31E24 !important;
  stroke-width: 3.5px !important;
}

.node-text {
  font-family: system-ui, sans-serif;
  font-size: 13px;
  font-weight: 600;
  fill: var(--text-primary);
  text-anchor: middle;
  user-select: none;
}

.node-group:active .node-circle {
  stroke: var(--accent-solid);
  fill: var(--accent-soft-bg);
}

.node-active .node-circle {
  stroke: var(--accent-solid) !important;
  stroke-width: 3px;
  fill: var(--accent-soft-bg);
}

.node-dragging .node-circle {
  stroke: var(--accent-solid) !important;
  fill: var(--accent-soft-bg);
}

.node-hover .node-circle { stroke-width: 3px; }

.node-delete-mode .node-circle {
  stroke: var(--color-accent);
  stroke-dasharray: 4 4;
}

/* ===== MODAL PASO A PASO ===== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  width: 100%;
  max-width: 720px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 25px -5px var(--shadow-color);
  color: var(--color-text);
  overflow: hidden;
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.algorithm-badge {
  background: color-mix(in srgb, var(--color-primary) 14%, white);
  color: var(--color-primary-dark);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.25rem 0.6rem;
  border-radius: 9999px;
  border: 1px solid color-mix(in srgb, var(--color-primary) 35%, white);
}

.btn-close-icon {
  background: transparent;
  border: none;
  color: var(--color-muted);
  font-size: 1.5rem;
  cursor: pointer;
  line-height: 1;
  transition: color 0.2s;
}

.btn-close-icon:hover { color: var(--color-text); }

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.metric-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.metric-card.highlight { border-color: var(--color-secondary); background: color-mix(in srgb, var(--color-secondary) 24%, white); }

.metric-label { font-size: 0.85rem; color: var(--color-muted); }

.metric-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary-dark);
}

.section-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.section-heading {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text);
  margin: 0;
}

.table-wrapper {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  overflow: hidden;
}

.result-table, .step-matrix-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
  font-size: 0.9rem;
}

.result-table th, .step-matrix-table th {
  background: var(--color-primary);
  color: #FFFFFF;
  padding: 0.75rem;
  font-weight: 600;
  border-bottom: 1px solid var(--color-border);
}

.result-table td, .step-matrix-table td {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text);
}

.font-medium { font-weight: 500; }
.arrow-cell { color: var(--color-primary); }
.cost-badge { color: var(--color-primary-dark); font-weight: 600; }

.steps-accordion {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.step-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem;
}

.step-title {
  font-weight: 600;
  color: var(--color-primary-dark);
  display: block;
  margin-bottom: 0.25rem;
}

.step-desc {
  font-size: 0.85rem;
  color: var(--color-muted);
  margin: 0 0 0.75rem 0;
}

.matrix-preview-wrapper { overflow-x: auto; }

.step-matrix-table { border: 1px solid var(--color-border); }

.step-matrix-table td, .step-matrix-table th {
  border: 1px solid var(--color-border);
}

.corner-cell, .row-label-cell {
  background: #F1F5F9 !important;
  color: var(--color-text);
  font-weight: 600;
}

.zero-cell {
  background: color-mix(in srgb, var(--color-secondary) 24%, white);
  color: var(--color-text);
  font-weight: 700;
}

.assigned-cell {
  background: color-mix(in srgb, var(--color-secondary) 35%, white) !important;
  color: var(--color-text) !important;
  font-weight: 700;
  border: 1px solid var(--color-accent) !important;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--color-border);
  display: flex;
  justify-content: flex-end;
  background: var(--color-surface);
}

.btn-primary {
  background: var(--color-accent);
  color: #ffffff;
  border: none;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover { background: var(--color-accent-hover); }
</style>