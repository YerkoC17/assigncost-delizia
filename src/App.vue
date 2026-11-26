<template>
  <div class="app-root" :class="{ 'app-root-fixed': currentView === 'canvas' }">
    <Navbar
      v-if="currentView !== 'canvas'"
      :current="currentView"
      @navigate="goTo"
    />

    <HomeView v-if="currentView === 'home'" @navigate="goTo" />

    <ExampleView
      v-else-if="currentView === 'ejemplo'"
      @resolve-delizia="startDeliziaCase({ autoResolve: true })"
    />

    <ReportView v-else-if="currentView === 'teoria'" />

    <AboutView v-else-if="currentView === 'about'" />

    <AssignmentCanvas
      v-else
      :key="canvasInstanceKey"
      :nodes="nodes"
      :edges="edges"
      :optimal-edge-ids="optimalAssignmentEdges"
      :auto-resolve-request="autoResolveRequest"
      algorithm-type="asignacion"
      @back="goTo('home')"
      @show-report="openReport"
      @open-load="openAssignmentGraphs"
      @save="handleSaveGraph"
      @clear="confirmClearCanvas"
      @create-node="handleCreateNodeRequest"
      @create-edge="handleCreateEdgeRequest"
      @edit-node="handleEditNodeRequest"
      @edit-edge="handleEditEdgeRequest"
      @delete-node="handleDeleteNodeRequest"
      @delete-edge="handleDeleteEdgeRequest"
      @clear-optimal="optimalAssignmentEdges = []"
      @solution-found="handleSolutionFound"
      @load-delizia-case="startDeliziaCase()"
    />

    <Footer v-if="currentView !== 'canvas'" />

    <div v-if="showAssignmentGraphSelector" class="selector-overlay" @click.self="showAssignmentGraphSelector = false">
      <section class="selector-modal" role="dialog" aria-modal="true" aria-labelledby="saved-graphs-title">
        <header class="selector-header">
          <div>
            <span class="selector-eyebrow">MÉTODO HÚNGARO</span>
            <h2 id="saved-graphs-title">Grafos de asignación</h2>
          </div>
          <button class="close-button" type="button" aria-label="Cerrar" @click="showAssignmentGraphSelector = false">×</button>
        </header>

        <div class="saved-graphs">
          <article v-for="(graph, index) in savedAssignmentGraphs" :key="`${graph.name}-${index}`" class="saved-graph">
            <button class="saved-graph-open" type="button" @click="loadSelectedAssignmentGraph(index)">
              <strong>{{ graph.name || `Grafo ${index + 1}` }}</strong>
              <span>{{ graph.nodes.length }} nodos · {{ graph.edges.length }} conexiones</span>
              <small>{{ graph.date }}</small>
            </button>
            <button class="delete-graph" type="button" :aria-label="`Eliminar ${graph.name}`" @click="deleteSavedAssignmentGraph(index)">Eliminar</button>
          </article>
          <p v-if="savedAssignmentGraphs.length === 0" class="empty-list">Todavía no hay grafos guardados.</p>
        </div>

        <footer class="selector-footer">
          <button class="secondary-button" type="button" @click="showAssignmentGraphSelector = false">Cerrar</button>
          <button class="primary-button" type="button" @click="createNewAssignmentGraph">Crear nuevo grafo</button>
        </footer>
      </section>
    </div>

    <CustomModal
      v-model="showModal"
      :icon-name="modal.iconName"
      :title="modal.title"
      :label="modal.label"
      :placeholder="modal.placeholder"
      :type="modal.type"
      :message="modal.message"
      :initial-value="modal.initialValue"
      :quick-fill="modal.quickFill"
      :quick-fill-value="modal.quickFillValue"
      :show-color-picker="modal.showColorPicker"
      :initial-color="modal.initialColor"
      @submit="handleModalSubmit"
    />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import AssignmentCanvas from './components/AssignmentCanvas.vue'
import CustomModal from './components/CustomModal.vue'
import ExampleView from './components/ExampleView.vue'
import Footer from './components/Footer.vue'
import HomeView from './components/HomeView.vue'
import Navbar from './components/Navbar.vue'
import AboutView from './components/AboutView.vue'
import ReportView from './components/ReportView.vue'
import { DELIZIA_COSTS, DELIZIA_LINES, DELIZIA_ORIGINS } from './config/deliziaCase'
import { getViewRoute, parseAppRoute } from './config/routes'

const currentView = ref(parseAppRoute(window.location.pathname))
const nodes = ref([])
const edges = ref([])
const optimalAssignmentEdges = ref([])
const autoResolveRequest = ref(0)
const canvasInstanceKey = ref(0)
const currentGraphIndex = ref(-1)
const savedAssignmentGraphs = ref([])
const showAssignmentGraphSelector = ref(false)
const showModal = ref(false)
const modalCallback = ref(null)
const modal = reactive({
  title: '',
  label: '',
  placeholder: '',
  type: 'input',
  message: '',
  initialValue: '',
  iconName: '',
  quickFill: false,
  quickFillValue: '',
  showColorPicker: false,
  initialColor: '#20A9D3'
})

const setBrowserRoute = (path, replace = false) => {
  if (`${window.location.pathname}${window.location.search}` === path) return
  const method = replace ? 'replaceState' : 'pushState'
  window.history[method]({}, '', path)
}

const goTo = (destination) => {
  if (destination === 'asignacion') {
    currentView.value = 'canvas'
    setBrowserRoute(getViewRoute(destination))
    return
  }

  currentView.value = destination
  setBrowserRoute(getViewRoute(destination))
}

const syncRoute = () => {
  currentView.value = parseAppRoute(window.location.pathname)
  if (currentView.value === 'canvas') loadDeliziaCaseFromLocation()
}

const loadDeliziaCase = ({ autoResolve = false } = {}) => {
  const canvasWidth = window.innerWidth
  const canvasHeight = Math.max(400, window.innerHeight - 120)
  const sourceX = Math.max(110, Math.min(220, canvasWidth * 0.18))
  const targetX = Math.max(sourceX + 160, canvasWidth - 90)
  const rowY = (index) => canvasHeight * (index + 1) / 5

  const originNodes = DELIZIA_ORIGINS.map((label, index) => ({
    id: `delizia-origin-${index + 1}`,
    label,
    x: sourceX,
    y: rowY(index),
    color: '#20A9D3'
  }))
  const destinationNodes = DELIZIA_LINES.map((label, index) => ({
    id: `delizia-line-${index + 1}`,
    label,
    x: targetX,
    y: rowY(index),
    color: '#0F4C6C'
  }))

  nodes.value = [...originNodes, ...destinationNodes]
  edges.value = DELIZIA_COSTS.flatMap((row, rowIndex) =>
    row.map((weight, colIndex) => ({
      id: `delizia-edge-${rowIndex + 1}-${colIndex + 1}`,
      sourceId: originNodes[rowIndex].id,
      targetId: destinationNodes[colIndex].id,
      weight
    }))
  )
  optimalAssignmentEdges.value = []
  currentGraphIndex.value = -1
  canvasInstanceKey.value += 1
  currentView.value = 'canvas'

  const query = `?caso=delizia${autoResolve ? '&autoresolver=true' : ''}`
  setBrowserRoute(`${getViewRoute('asignacion')}${query}`)
  if (autoResolve) autoResolveRequest.value += 1
  else autoResolveRequest.value = 0
}

const loadDeliziaCaseFromLocation = () => {
  const params = new URLSearchParams(window.location.search)
  if (params.get('caso') !== 'delizia') return
  loadDeliziaCase({ autoResolve: params.get('autoresolver') === 'true' })
}

const startDeliziaCase = ({ autoResolve = false } = {}) => {
  loadDeliziaCase({ autoResolve })
}

watch(currentView, (view) => {
  document.body.classList.toggle('canvas-lock', view === 'canvas')
})

onMounted(() => {
  document.documentElement.setAttribute('data-theme', 'light')
  document.body.classList.toggle('canvas-lock', currentView.value === 'canvas')
  window.addEventListener('popstate', syncRoute)
  if (currentView.value === 'canvas') loadDeliziaCaseFromLocation()
})

onUnmounted(() => {
  document.body.classList.remove('canvas-lock')
  window.removeEventListener('popstate', syncRoute)
})

const openModal = (config) => {
  Object.assign(modal, {
    title: '',
    label: '',
    placeholder: '',
    type: 'input',
    message: '',
    initialValue: '',
    iconName: '',
    quickFill: false,
    quickFillValue: '',
    showColorPicker: false,
    initialColor: '#20A9D3'
  }, config)
  modalCallback.value = config.callback || null
  showModal.value = true
}

const handleModalSubmit = (payload) => {
  const callback = modalCallback.value
  modalCallback.value = null
  if (callback) callback(payload)
}

const openReport = () => goTo('teoria')

const getNextQuickName = () => {
  const usedLabels = new Set(nodes.value.map((node) => String(node.label).toUpperCase()))
  for (let code = 65; code <= 90; code += 1) {
    const label = String.fromCharCode(code)
    if (!usedLabels.has(label)) return label
  }
  return `N${nodes.value.length + 1}`
}

const handleCreateNodeRequest = ({ x, y }) => {
  openModal({
    title: 'Crear recurso o tarea',
    label: 'Nombre del nodo',
    placeholder: 'Ej. Operario 1',
    type: 'input',
    quickFill: true,
    quickFillValue: getNextQuickName(),
    callback: (value) => {
      const label = String(value).trim()
      if (!label) return
      if (nodes.value.some((node) => String(node.label).toLowerCase() === label.toLowerCase())) {
        openModal({
          title: 'Nombre duplicado',
          message: `Ya existe un nodo llamado "${label}". Elige otro nombre.`,
          type: 'info',
          iconName: 'warning'
        })
        return
      }
      nodes.value.push({ id: `node_${Date.now()}`, label, x, y })
    }
  })
}

const handleCreateEdgeRequest = ({ sourceId, targetId }) => {
  openModal({
    title: 'Agregar costo de asignación',
    label: 'Costo o beneficio',
    placeholder: 'Ej. 25',
    type: 'number',
    initialValue: 1,
    callback: (weight) => {
      if (!Number.isFinite(Number(weight))) return
      edges.value.push({
        id: `edge_${Date.now()}`,
        sourceId,
        targetId,
        weight: Number(weight)
      })
    }
  })
}

const handleEditNodeRequest = (node) => {
  openModal({
    title: 'Editar nodo',
    label: 'Nombre del nodo',
    placeholder: 'Ej. Operario 1',
    type: 'input',
    initialValue: node.label,
    showColorPicker: true,
    initialColor: node.color || '#20A9D3',
    callback: ({ value, color }) => {
      const label = String(value).trim()
      if (!label) return
      if (nodes.value.some((other) => other.id !== node.id && String(other.label).toLowerCase() === label.toLowerCase())) {
        openModal({
          title: 'Nombre duplicado',
          message: `Ya existe un nodo llamado "${label}". Elige otro nombre.`,
          type: 'info',
          iconName: 'warning'
        })
        return
      }
      const index = nodes.value.findIndex((item) => item.id === node.id)
      if (index !== -1) nodes.value[index] = { ...nodes.value[index], label, color }
    }
  })
}

const handleEditEdgeRequest = (edge) => {
  openModal({
    title: 'Editar costo de asignación',
    label: 'Costo o beneficio',
    placeholder: 'Ej. 25',
    type: 'number',
    initialValue: edge.weight,
    showColorPicker: true,
    initialColor: edge.color || '#94A3B8',
    callback: ({ value, color }) => {
      const weight = Number(value)
      if (!Number.isFinite(weight)) return
      const index = edges.value.findIndex((item) => item.id === edge.id)
      if (index !== -1) edges.value[index] = { ...edges.value[index], weight, color }
    }
  })
}

const handleDeleteNodeRequest = (nodeId) => {
  const node = nodes.value.find((item) => item.id === nodeId)
  if (!node) return
  openModal({
    title: 'Eliminar nodo',
    message: `¿Eliminar "${node.label}" y sus conexiones?`,
    type: 'confirm',
    callback: () => {
      nodes.value = nodes.value.filter((item) => item.id !== nodeId)
      edges.value = edges.value.filter((edge) => edge.sourceId !== nodeId && edge.targetId !== nodeId)
    }
  })
}

const handleDeleteEdgeRequest = (edgeId) => {
  const edge = edges.value.find((item) => item.id === edgeId)
  if (!edge) return
  openModal({
    title: 'Eliminar conexión',
    message: `¿Eliminar la conexión con costo ${edge.weight}?`,
    type: 'confirm',
    callback: () => {
      edges.value = edges.value.filter((item) => item.id !== edgeId)
    }
  })
}

const confirmClearCanvas = () => {
  openModal({
    title: '¿Limpiar el lienzo?',
    message: 'Se eliminarán todos los nodos y conexiones actuales.',
    type: 'confirm',
    callback: () => {
      nodes.value = []
      edges.value = []
      optimalAssignmentEdges.value = []
    }
  })
}

const readSavedAssignmentGraphs = () => JSON.parse(localStorage.getItem('savedAssignmentGraphs') || '[]')

const loadSavedAssignmentGraphsList = () => {
  savedAssignmentGraphs.value = readSavedAssignmentGraphs()
}

const openAssignmentGraphs = () => {
  loadSavedAssignmentGraphsList()
  showAssignmentGraphSelector.value = true
}

const handleSaveGraph = () => {
  if (nodes.value.length === 0 && edges.value.length === 0) {
    openModal({
      title: 'Lienzo vacío',
      message: 'Agrega nodos o conexiones antes de guardar.',
      type: 'info',
      iconName: 'warning'
    })
    return
  }

  const currentGraph = savedAssignmentGraphs.value[currentGraphIndex.value]
  openModal({
    title: 'Guardar grafo de asignación',
    label: 'Nombre del grafo',
    placeholder: 'Ej. Asignación de turnos',
    type: 'input',
    initialValue: currentGraph?.name || `Grafo Delizia ${new Date().toLocaleDateString()}`,
    callback: (value) => {
      const name = String(value).trim()
      if (!name) return
      const graphs = readSavedAssignmentGraphs()
      const graph = {
        name,
        date: new Date().toLocaleString(),
        nodes: JSON.parse(JSON.stringify(nodes.value)),
        edges: JSON.parse(JSON.stringify(edges.value))
      }
      if (currentGraphIndex.value >= 0 && currentGraphIndex.value < graphs.length) {
        graphs[currentGraphIndex.value] = graph
      } else {
        graphs.push(graph)
        currentGraphIndex.value = graphs.length - 1
      }
      localStorage.setItem('savedAssignmentGraphs', JSON.stringify(graphs))
      loadSavedAssignmentGraphsList()
    }
  })
}

const loadSelectedAssignmentGraph = (index) => {
  const graph = savedAssignmentGraphs.value[index]
  if (!graph) return
  nodes.value = JSON.parse(JSON.stringify(graph.nodes))
  edges.value = JSON.parse(JSON.stringify(graph.edges))
  optimalAssignmentEdges.value = []
  currentGraphIndex.value = index
  showAssignmentGraphSelector.value = false
  goTo('asignacion')
}

const createNewAssignmentGraph = () => {
  nodes.value = []
  edges.value = []
  optimalAssignmentEdges.value = []
  currentGraphIndex.value = -1
  showAssignmentGraphSelector.value = false
  goTo('asignacion')
}

const deleteSavedAssignmentGraph = (index) => {
  const graph = savedAssignmentGraphs.value[index]
  if (!graph) return
  openModal({
    title: 'Eliminar grafo guardado',
    message: `¿Eliminar "${graph.name || `Grafo ${index + 1}`}"? Esta acción no se puede deshacer.`,
    type: 'confirm',
    callback: () => {
      const graphs = readSavedAssignmentGraphs()
      graphs.splice(index, 1)
      localStorage.setItem('savedAssignmentGraphs', JSON.stringify(graphs))
      if (currentGraphIndex.value === index) currentGraphIndex.value = -1
      else if (currentGraphIndex.value > index) currentGraphIndex.value -= 1
      loadSavedAssignmentGraphsList()
    }
  })
}

const handleSolutionFound = (result) => {
  optimalAssignmentEdges.value = result.optimalEdgeIds || []
}
</script>

<style>
.app-root { min-height: 100vh; color: var(--text-primary); }
.app-root-fixed { position: fixed; inset: 0; height: 100vh; overflow: hidden; }
.selector-overlay {
  position: fixed;
  z-index: 5000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(26, 26, 26, .38);
  backdrop-filter: blur(7px);
}
.selector-modal {
  display: flex;
  flex-direction: column;
  width: min(100%, 38rem);
  max-height: min(80vh, 42rem);
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 1.25rem;
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: 0 25px 80px rgba(15, 76, 108, .18);
}
.selector-header, .selector-footer { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.2rem 1.4rem; }
.selector-header { border-bottom: 1px solid var(--border-color); }
.selector-header h2 { margin: .25rem 0 0; font-size: 1.15rem; }
.selector-eyebrow { color: var(--accent-solid); font-size: .65rem; font-weight: 800; letter-spacing: .14em; }
.close-button { border: 0; background: none; color: var(--text-secondary); font-size: 1.7rem; cursor: pointer; }
.saved-graphs { display: grid; gap: .65rem; overflow: auto; padding: 1rem 1.4rem; }
.saved-graph { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .8rem; border: 1px solid var(--border-color); border-radius: .75rem; }
.saved-graph-open { display: grid; flex: 1; gap: .2rem; border: 0; background: none; color: var(--text-primary); text-align: left; cursor: pointer; }
.saved-graph-open span, .saved-graph-open small { color: var(--text-secondary); font-size: .78rem; }
.delete-graph { padding: .45rem .65rem; border: 1px solid color-mix(in srgb, var(--color-accent) 35%, transparent); border-radius: .55rem; background: transparent; color: var(--color-accent); cursor: pointer; }
.empty-list { padding: 1.5rem 0; color: var(--text-secondary); text-align: center; }
.selector-footer { justify-content: flex-end; border-top: 1px solid var(--border-color); }
.primary-button, .secondary-button { padding: .7rem .95rem; border-radius: .65rem; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
.primary-button { border: 0; background: var(--color-accent); color: #FFFFFF; }
.primary-button:hover { background: var(--color-accent-hover); }
.secondary-button { border: 1px solid var(--color-primary); background: #FFFFFF; color: var(--color-primary); }
.secondary-button:hover { background: var(--color-primary); color: #FFFFFF; }
@media (max-width: 520px) {
  .selector-header, .selector-footer { padding: 1rem; }
  .saved-graphs { padding: .75rem 1rem; }
  .saved-graph { align-items: flex-start; }
}
</style>
