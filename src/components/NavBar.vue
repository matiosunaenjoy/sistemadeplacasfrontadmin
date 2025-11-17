<script setup lang="ts">
import { useRouter } from 'vue-router'
import Menubar from 'primevue/menubar'

const router = useRouter()

const menuItems = [
  {
    label: 'Gestión Programaciones',
    icon: 'pi pi-sliders-h',
    command: () => router.push('/gestion-programaciones'),
  },
  {
    separator: true,
  },
  {
    label: 'Diagrama',
    icon: 'pi pi-sitemap',
    command: () => router.push('/diagrama'),
  },
  {
    separator: true,
  },
  {
    label: 'Grupos',
    icon: 'pi pi-th-large',
    command: () => router.push('/grupos'),
  },
  {
    label: 'Máquinas',
    icon: 'pi pi-desktop',
    command: () => router.push('/maquinas'),
  },
  {
    label: 'Placas',
    icon: 'pi pi-images',
    command: () => router.push('/placas'),
  },
  {
    label: 'Programaciones',
    icon: 'pi pi-calendar',
    command: () => router.push('/programaciones'),
  },
]
</script>

<template>
  <nav class="navbar">
    <div class="navbar-content">
      <div class="navbar-brand">
        <i class="pi pi-bolt" style="font-size: 1.5rem; color: #3b82f6"></i>
        <h2>Sistema Cartelería Digital</h2>
      </div>

      <Menubar :model="menuItems" class="navbar-menu">
        <template #end>
          <div class="navbar-actions">
            <i class="pi pi-bell" style="font-size: 1.2rem; cursor: pointer"></i>
            <i class="pi pi-user" style="font-size: 1.2rem; cursor: pointer"></i>
          </div>
        </template>
      </Menubar>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.5rem 2rem;
  display: flex;
  align-items: center;
  gap: 2rem;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.navbar-brand h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #1f2937;
  font-weight: 600;
}

.navbar-menu {
  flex: 1;
  border: none;
  background: transparent;
}

.navbar-actions {
  display: flex;
  gap: 1.5rem;
  align-items: center;
  color: #6b7280;
}

.navbar-actions i:hover {
  color: #3b82f6;
}
</style>
