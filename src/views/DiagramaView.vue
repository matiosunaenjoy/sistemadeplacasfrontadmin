<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'

// APIs
import { gruposApi } from '@/api/grupos'
import { maquinasApi } from '@/api/maquinas'
import { placasApi } from '@/api/placas'
import { programacionesApi } from '@/api/programaciones'

// PrimeVue
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'

const loading = ref(true)
const elements = ref([])

const cargarDatos = async () => {
  loading.value = true
  try {
    const [grupos, maquinas, placas, programaciones] = await Promise.all([
      gruposApi.getAll(),
      maquinasApi.getAll(),
      placasApi.getAll(),
      programacionesApi.getAll(),
    ])

    console.log('✅ Datos cargados')
    console.log('Grupos:', grupos.length)
    console.log('Máquinas:', maquinas.length)
    console.log('Placas:', placas.length)
    console.log('Programaciones:', programaciones.length)

    const tempElements: any[] = []
    let nodeId = 0

    // GRUPOS (columna 1)
    grupos.slice(0, 10).forEach((grupo, i) => {
      tempElements.push({
        id: `grupo-${grupo.grpId}`,
        type: 'default',
        position: { x: 100, y: 100 + i * 120 },
        label: grupo.grpNmb || `Grupo ${grupo.grpId}`,
        data: {
          label: grupo.grpNmb || `Grupo ${grupo.grpId}`,
          info: grupo,
        },
        style: {
          background: '#3B82F6',
          color: 'white',
          border: '2px solid #2563EB',
          padding: '15px',
          borderRadius: '8px',
          width: '200px',
          fontWeight: 'bold',
        },
      })
    })

    // MÁQUINAS (columna 2)
    maquinas.slice(0, 15).forEach((maquina, i) => {
      const id = `maquina-${i}`
      tempElements.push({
        id,
        type: 'default',
        position: { x: 400, y: 100 + i * 90 },
        label: maquina.maquinaNmb || `Máquina ${i}`,
        data: {
          label: maquina.maquinaNmb || `Máquina ${i}`,
          info: maquina,
        },
        style: {
          background: '#10B981',
          color: 'white',
          border: '2px solid #059669',
          padding: '12px',
          borderRadius: '8px',
          width: '180px',
        },
      })

      // Conectar con grupo si tiene grpId
      if (maquina.grpId) {
        tempElements.push({
          id: `e-g-m-${nodeId++}`,
          source: `grupo-${maquina.grpId}`,
          target: id,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#10B981', strokeWidth: 2 },
        })
      }
    })

    // PROGRAMACIONES (columna 3)
    programaciones.slice(0, 15).forEach((prog, i) => {
      const id = `prog-${prog.prgId || i}`
      tempElements.push({
        id,
        type: 'default',
        position: { x: 700, y: 100 + i * 100 },
        label: prog.prgNmb || `Prog ${i}`,
        data: {
          label: prog.prgNmb || `Prog ${i}`,
          info: prog,
        },
        style: {
          background: '#8B5CF6',
          color: 'white',
          border: '2px solid #7C3AED',
          padding: '12px',
          borderRadius: '8px',
          width: '170px',
        },
      })

      if (prog.grpId) {
        tempElements.push({
          id: `e-g-p-${nodeId++}`,
          source: `grupo-${prog.grpId}`,
          target: id,
          type: 'smoothstep',
          style: { stroke: '#8B5CF6', strokeWidth: 2 },
        })
      }
    })

    // PLACAS (columna 4)
    placas.slice(0, 20).forEach((placa, i) => {
      const id = `placa-${placa.plcId || i}`
      tempElements.push({
        id,
        type: 'default',
        position: { x: 1000, y: 100 + i * 75 },
        label: placa.plcNmb || `Placa ${i}`,
        data: {
          label: placa.plcNmb || `Placa ${i}`,
          info: placa,
        },
        style: {
          background: '#F59E0B',
          color: 'white',
          border: '2px solid #D97706',
          padding: '10px',
          borderRadius: '8px',
          width: '160px',
          fontSize: '13px',
        },
      })

      // Conectar con programaciones
      const progIndex = Math.floor(i / 3)
      if (progIndex < programaciones.length) {
        const prog = programaciones[progIndex]
        tempElements.push({
          id: `e-p-pl-${nodeId++}`,
          source: `prog-${prog.prgId || progIndex}`,
          target: id,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#F59E0B', strokeWidth: 2 },
        })
      }
    })

    elements.value = tempElements
    console.log('✅ Diagrama creado:', tempElements.length, 'elementos')
  } catch (err) {
    console.error('❌ Error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div class="diagrama-container">
    <!-- Header -->
    <div class="header">
      <h1>🔗 Diagrama de Conexiones</h1>
      <Button label="Recargar" icon="pi pi-refresh" @click="cargarDatos" :loading="loading" />
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading">
      <ProgressSpinner />
      <p>Cargando diagrama...</p>
    </div>

    <!-- Diagrama -->
    <div v-else class="flow-wrapper">
      <VueFlow
        :model-value="elements"
        class="vue-flow"
        :default-zoom="0.8"
        :min-zoom="0.2"
        :max-zoom="2"
        :snap-to-grid="true"
        fit-view-on-init
      >
        <Background pattern-color="#aaa" :gap="20" />
        <Controls />
        <MiniMap />
      </VueFlow>

      <!-- Leyenda -->
      <div class="leyenda">
        <h3>Leyenda</h3>
        <div class="ley-item">
          <span class="color" style="background: #3b82f6"></span>
          <span>Grupos</span>
        </div>
        <div class="ley-item">
          <span class="color" style="background: #10b981"></span>
          <span>Máquinas</span>
        </div>
        <div class="ley-item">
          <span class="color" style="background: #f59e0b"></span>
          <span>Placas</span>
        </div>
        <div class="ley-item">
          <span class="color" style="background: #8b5cf6"></span>
          <span>Programaciones</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@import '@vue-flow/core/dist/style.css';
@import '@vue-flow/core/dist/theme-default.css';
@import '@vue-flow/controls/dist/style.css';
@import '@vue-flow/minimap/dist/style.css';
</style>

<style scoped>
.diagrama-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  background: white;
  border-bottom: 1px solid #ddd;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #2c3e50;
}

.loading {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.flow-wrapper {
  flex: 1;
  position: relative;
}

.vue-flow {
  width: 100%;
  height: 100%;
}

.leyenda {
  position: absolute;
  top: 20px;
  right: 20px;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  min-width: 180px;
}

.leyenda h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1rem;
}

.ley-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
  font-size: 14px;
}

.color {
  width: 20px;
  height: 20px;
  border-radius: 4px;
}
</style>
