<template>
  <div class="app-root" :class="{ 'app-root-fixed': currentView === 'canvas' }">
    <Navbar
      v-if="currentView !== 'canvas'"
      :current="currentView"
      :theme="theme"
      @navigate="goTo"
      @toggle-theme="toggleTheme"
    />

    <HomeView v-if="currentView === 'home'" @navigate="goTo" />

    <SectionView
      v-else-if="currentView === 'ejemplo'"
      title="Ejemplo aplicativo"
      eyebrow="PLANTA DELIZIA"
      description="Pendiente: aquí se presentará el contexto del problema real de asignación de la planta Delizia."
      :show-action="true"
      @navigate="goTo"
    />

    <SectionView
      v-else-if="currentView === 'teoria'"
      title="Método Húngaro"
      eyebrow="ALGORITMO DE ASIGNACIÓN"
      description="Pendiente: aquí se desarrollará el marco teórico, las etapas del Método Húngaro y su aplicación al problema de Delizia."
      :show-action="true"
      @navigate="goTo"
    />

    <SectionView
      v-else-if="currentView === 'about'"
      title="Quiénes Somos"
      description="Pendiente"
    />

    <AssignmentCanvas
      v-else
      :nodes="nodes"
      :edges="edges"
      :optimal-edge-ids="optimalAssignmentEdges"
      algorithm-type="asignacion"
      @back="goTo('home')"
      @show-instructions="openManual"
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
import Footer from './components/Footer.vue'
import HomeView from './components/HomeView.vue'
import Navbar from './components/Navbar.vue'
import SectionView from './components/SectionView.vue'
import { getViewRoute, parseAppRoute } from './config/routes'

const currentView = ref(parseAppRoute(window.location.pathname))
const theme = ref('light')
const nodes = ref([])
const edges = ref([])
const optimalAssignmentEdges = ref([])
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
  initialColor: '#64748b'
})

const setBrowserRoute = (path, replace = false) => {
  if (window.location.pathname === path) return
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
}

watch(currentView, (view) => {
  document.body.classList.toggle('canvas-lock', view === 'canvas')
})

const toggleTheme = () => {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', theme.value)
  localStorage.setItem('asigncost-delizia-theme', theme.value)
}

onMounted(() => {
  const savedTheme = localStorage.getItem('asigncost-delizia-theme')
  if (savedTheme === 'dark' || savedTheme === 'light') theme.value = savedTheme
  document.documentElement.setAttribute('data-theme', theme.value)
  document.body.classList.toggle('canvas-lock', currentView.value === 'canvas')
  window.addEventListener('popstate', syncRoute)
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
    initialColor: '#64748b'
  }, config)
  modalCallback.value = config.callback || null
  showModal.value = true
}

const handleModalSubmit = (payload) => {
  const callback = modalCallback.value
  modalCallback.value = null
  if (callback) callback(payload)
}

const openReport = () => window.open(encodeURI('/Informe Técnico - AsignCost.pdf'), '_blank', 'noopener')
const openManual = () => window.open(encodeURI('/Manual de Uso - Pizarra de Asignación (AsignCost).pdf'), '_blank', 'noopener')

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
    initialColor: node.color || '#64748b',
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
    initialColor: edge.color || '#64748b',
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
  background: rgba(8, 10, 20, .62);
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
  box-shadow: 0 25px 80px rgba(0, 0, 0, .35);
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
.delete-graph { padding: .45rem .65rem; border: 1px solid rgba(239, 68, 68, .3); border-radius: .55rem; background: transparent; color: #dc2626; cursor: pointer; }
.empty-list { padding: 1.5rem 0; color: var(--text-secondary); text-align: center; }
.selector-footer { justify-content: flex-end; border-top: 1px solid var(--border-color); }
.primary-button, .secondary-button { padding: .7rem .95rem; border-radius: .65rem; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
.primary-button { border: 0; background: linear-gradient(135deg, var(--accent-start), var(--accent-end)); color: white; }
.secondary-button { border: 1px solid var(--border-color); background: transparent; color: var(--text-primary); }
@media (max-width: 520px) {
  .selector-header, .selector-footer { padding: 1rem; }
  .saved-graphs { padding: .75rem 1rem; }
  .saved-graph { align-items: flex-start; }
}
</style>
