<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { maquinasApi } from '@/api/maquinas'
import type { Maquina } from '@/types'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import Tag from 'primevue/tag'

const maquinas = ref<Maquina[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const cargarMaquinas = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await maquinasApi.getAll()
    maquinas.value = res
    console.log('✅ Máquinas cargadas:', res.length, 'máquinas')
  } catch (err) {
    console.error('❌ Error al cargar máquinas:', err)
    error.value = 'No se pudieron cargar las máquinas.'
  } finally {
    loading.value = false
  }
}

const editarMaquina = (maquina: Maquina) => {
  alert(`Editar máquina: ${maquina.maquinaNmb}`)
}

const eliminarMaquina = async (maquina: Maquina) => {
  if (confirm(`¿Eliminar la máquina ${maquina.maquinaNmb}?`)) {
    try {
      // Nota: necesitarás implementar delete con el ID correcto cuando lo tengas
      alert('Funcionalidad de eliminación pendiente')
      // await maquinasApi.delete(maquina.mqnId)
      // cargarMaquinas()
    } catch (err) {
      alert('Error al eliminar la máquina')
    }
  }
}

onMounted(() => {
  cargarMaquinas()
})
</script>

<template>
  <div class="maquinas-container">
    <div class="header">
      <h1>📺 Gestión de Máquinas (Pantallas)</h1>
      <Button label="Nueva Máquina" icon="pi pi-plus" severity="success" />
    </div>

    <div v-if="loading" class="estado-carga">
      <ProgressSpinner />
      <p>Cargando máquinas...</p>
    </div>

    <div v-else-if="error" class="estado-error">
      <p>⚠️ {{ error }}</p>
      <Button label="Reintentar" @click="cargarMaquinas" icon="pi pi-refresh" />
    </div>

    <div v-else-if="maquinas.length === 0" class="estado-vacio">
      <p>📭 No hay máquinas registradas.</p>
      <Button label="Recargar" @click="cargarMaquinas" severity="secondary" />
    </div>

    <div v-else class="tabla-container">
      <p class="info-total">Total: {{ maquinas.length }} máquinas</p>

      <DataTable
        :value="maquinas"
        stripedRows
        paginator
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        tableStyle="min-width: 50rem"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} máquinas"
      >
        <Column field="maquinaNmb" header="Nombre" sortable></Column>

        <Column field="esKiosco" header="Es Kiosco" sortable style="width: 130px">
          <template #body="slotProps">
            <Tag
              :value="slotProps.data.esKiosco ? 'Sí' : 'No'"
              :severity="slotProps.data.esKiosco ? 'success' : 'secondary'"
            />
          </template>
        </Column>

        <Column field="volumen" header="Volumen" sortable style="width: 110px">
          <template #body="slotProps">
            <span v-if="slotProps.data.volumen !== null">{{ slotProps.data.volumen }}</span>
            <span v-else style="color: #999; font-style: italic">N/A</span>
          </template>
        </Column>

        <Column header="Acciones" style="width: 120px">
          <template #body="slotProps">
            <div class="acciones">
              <Button
                icon="pi pi-pencil"
                severity="info"
                text
                rounded
                v-tooltip.top="'Editar'"
                @click="editarMaquina(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                v-tooltip.top="'Eliminar'"
                @click="eliminarMaquina(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<style scoped>
.maquinas-container {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.header h1 {
  margin: 0;
  font-size: 2rem;
  color: #2c3e50;
}

.estado-carga,
.estado-error,
.estado-vacio {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
  border-radius: 8px;
  gap: 1rem;
}

.estado-carga {
  background: #f8f9fa;
}

.estado-error {
  background: #fee;
  color: #c00;
}

.estado-vacio {
  background: #f8f9fa;
}

.tabla-container {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.info-total {
  margin: 0 0 1rem 0;
  color: #666;
  font-weight: 500;
}

.acciones {
  display: flex;
  gap: 0.25rem;
  justify-content: center;
}
</style>
