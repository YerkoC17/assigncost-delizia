<template>
  <nav class="navbar">
    <button class="navbar-brand" type="button" @click="navigateTo('home')">
      <svg viewBox="0 0 40 40" class="brand-logo" aria-hidden="true">
        <line x1="20" y1="8" x2="9" y2="28" class="brand-edge edge-a" />
        <line x1="20" y1="8" x2="31" y2="28" class="brand-edge edge-b" />
        <line x1="9" y1="28" x2="31" y2="28" class="brand-edge edge-c" />
        <circle cx="20" cy="8" r="4" class="brand-node node-a" />
        <circle cx="9" cy="28" r="4" class="brand-node node-b" />
        <circle cx="31" cy="28" r="4" class="brand-node node-c" />
      </svg>
      <span class="brand-name">AsignCost</span>
    </button>

    <button class="menu-toggle" type="button" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" aria-label="Abrir menú">
      <X v-if="menuOpen" class="menu-icon" />
      <Menu v-else class="menu-icon" />
    </button>

    <div class="navbar-links" :class="{ 'navbar-links-open': menuOpen }">
      <button
        v-for="item in NAV_ITEMS"
        :key="item.id"
        class="nav-link"
        :class="{ 'nav-link-active': current === item.id }"
        type="button"
        @click="navigateTo(item.id)"
      >
        {{ item.label }}
      </button>
    </div>

  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { Menu, X } from '@lucide/vue'
import { NAV_ITEMS } from '../config/routes'

defineProps({
  current: { type: String, default: 'home' }
})

const emit = defineEmits(['navigate'])
const menuOpen = ref(false)

const navigateTo = (id) => {
  menuOpen.value = false
  emit('navigate', id)
}
</script>

<style scoped>
.navbar {
  position: fixed;
  z-index: 1000;
  top: 0;
  left: 0;
  box-sizing: border-box;
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: .75rem 1.5rem;
  background: var(--color-primary);
  border-bottom: 1px solid color-mix(in srgb, var(--color-primary-dark) 30%, transparent);
  box-shadow: 0 4px 24px rgba(15, 76, 108, .18);
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: .6rem;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

.brand-logo { width: 1.75rem; height: 1.75rem; }
.brand-edge { stroke-width: 3px; stroke-linecap: round; }
.edge-a, .edge-b, .edge-c { stroke: #fff; }
.brand-node { stroke: var(--color-primary-dark); stroke-width: 1.5px; }
.node-a, .node-b { fill: #fff; }
.node-c { fill: var(--color-secondary); }

.brand-name {
  color: #FFFFFF;
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -.03em;
}

.navbar-links {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: .25rem;
}

.nav-link {
  position: relative;
  padding: .6rem .9rem;
  border: 0;
  border-radius: .6rem;
  background: none;
  color: rgba(255, 255, 255, .92);
  font: inherit;
  font-size: .85rem;
  cursor: pointer;
}

.nav-link:hover { color: #fff; background: rgba(255, 255, 255, .14); }
.nav-link.nav-link-active, .nav-link.nav-link-active:hover {
  color: var(--color-text);
  background: var(--color-secondary);
  font-weight: 700;
}
.nav-link-active::after {
  position: absolute;
  right: 20%;
  bottom: 0;
  left: 20%;
  height: 2px;
  border-radius: 2px;
  background: var(--color-secondary);
  content: '';
  display: none;
}

.menu-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.4rem;
  height: 2.4rem;
  border: 1px solid rgba(255, 255, 255, .45);
  border-radius: .55rem;
  background: rgba(255, 255, 255, .12);
  color: white;
  cursor: pointer;
}

.menu-toggle { display: none; }
.menu-icon { width: 1.2rem; height: 1.2rem; }

@media (max-width: 820px) {
  .navbar { flex-wrap: wrap; padding: .6rem .85rem; }
  .navbar-brand { flex: 1; }
  .menu-toggle { display: flex; order: 2; }
  .navbar-links {
    display: none;
    order: 4;
    flex-basis: 100%;
    flex-direction: column;
    align-items: stretch;
    padding: .65rem 0 .15rem;
    border-top: 1px solid rgba(255, 255, 255, .35);
  }
  .navbar-links-open { display: flex; }
  .nav-link { width: 100%; padding: .7rem .8rem; text-align: left; }
  .nav-link-active::after { display: none; }
}
</style>
