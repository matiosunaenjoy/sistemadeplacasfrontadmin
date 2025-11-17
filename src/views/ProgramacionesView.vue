<!-- <script setup lang="ts">
import { ref, onMounted } from 'vue'
import { programacionesApi } from '@/api/programaciones'
import type { Programacion } from '@/types'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'
import Tag from 'primevue/tag'

const programaciones = ref<Programacion[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const cargarProgramaciones = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await programacionesApi.getAll()
    programaciones.value = res
    console.log('✅ Programaciones cargadas:', res.length, 'programaciones')
  } catch (err) {
    console.error('❌ Error al cargar programaciones:', err)
    error.value = 'No se pudieron cargar las programaciones.'
  } finally {
    loading.value = false
  }
}

const editarProgramacion = (programacion: Programacion) => {
  alert(`Editar programación: ${programacion.prgNmb}`)
}

const eliminarProgramacion = async (programacion: Programacion) => {
  if (confirm(`¿Eliminar la programación ${programacion.prgNmb}?`)) {
    try {
      await programacionesApi.delete(programacion.prgId)
      alert('Programación eliminada correctamente')
      cargarProgramaciones()
    } catch (err) {
      alert('Error al eliminar la programación')
    }
  }
}

const verPlacas = async (programacion: Programacion) => {
  try {
    const placas = await programacionesApi.getPlacas(programacion.prgId)
    console.log('Placas de la programación:', placas)
    alert(`Esta programación tiene ${placas.length} placas asociadas`)
  } catch (err) {
    alert('Error al cargar las placas')
  }
}

onMounted(() => {
  cargarProgramaciones()
})
</script>

<template>
  <div class="programaciones-container">
    <div class="header">
      <h1>📅 Gestión de Programaciones</h1>
      <Button label="Nueva Programación" icon="pi pi-plus" severity="success" />
    </div>

    <div v-if="loading" class="estado-carga">
      <ProgressSpinner />
      <p>Cargando programaciones...</p>
    </div>

    <div v-else-if="error" class="estado-error">
      <p>⚠️ {{ error }}</p>
      <Button label="Reintentar" @click="cargarProgramaciones" icon="pi pi-refresh" />
    </div>

    <div v-else-if="programaciones.length === 0" class="estado-vacio">
      <p>📭 No hay programaciones disponibles.</p>
      <Button label="Recargar" @click="cargarProgramaciones" severity="secondary" />
    </div>

    <div v-else class="tabla-container">
      <p class="info-total">Total: {{ programaciones.length }} programaciones</p>

      <DataTable
        :value="programaciones"
        stripedRows
        paginator
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        tableStyle="min-width: 50rem"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} programaciones"
      >
        <Column field="prgId" header="ID" sortable style="width: 80px"></Column>
        <Column field="prgNmb" header="Nombre" sortable></Column>

        <Column field="grpId" header="Grupo" sortable style="width: 100px">
          <template #body="slotProps">
            <Tag :value="`Grupo ${slotProps.data.grpId}`" severity="info" />
          </template>
        </Column>

        <Column field="tprId" header="Tipo" sortable style="width: 100px">
          <template #body="slotProps">
            <Tag :value="`Tipo ${slotProps.data.tprId}`" severity="secondary" />
          </template>
        </Column>

        <Column header="Acciones" style="width: 160px">
          <template #body="slotProps">
            <div class="acciones">
              <Button
                icon="pi pi-list"
                severity="secondary"
                text
                rounded
                v-tooltip.top="'Ver placas'"
                @click="verPlacas(slotProps.data)"
              />
              <Button
                icon="pi pi-pencil"
                severity="info"
                text
                rounded
                v-tooltip.top="'Editar'"
                @click="editarProgramacion(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                v-tooltip.top="'Eliminar'"
                @click="eliminarProgramacion(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<style scoped>
.programaciones-container {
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
</style> -->
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { programacionesApi } from '@/api/programaciones'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import ProgressSpinner from 'primevue/progressspinner'

const programaciones = ref<any[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const cargarProgramaciones = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await programacionesApi.getAll()
    programaciones.value = res
    console.log('✅ Programaciones cargadas:', res.length, 'programaciones')
    if (res.length > 0) {
      console.log('👀 Primera programación:', res[0])
    }
  } catch (err) {
    console.error('❌ Error al cargar programaciones:', err)
    error.value = 'No se pudieron cargar las programaciones.'
  } finally {
    loading.value = false
  }
}

const editarProgramacion = (programacion: any) => {
  alert(`Editar programación - Datos: ${JSON.stringify(programacion, null, 2)}`)
}

const eliminarProgramacion = async (programacion: any) => {
  if (confirm(`¿Eliminar esta programación?`)) {
    alert('Funcionalidad de eliminación pendiente')
  }
}

const verPlacas = async (programacion: any) => {
  console.log('Ver placas de:', programacion)
  alert('Funcionalidad de ver placas pendiente')
}

onMounted(() => {
  cargarProgramaciones()
})
</script>

<template>
  <div class="programaciones-container">
    <div class="header">
      <h1>📅 Gestión de Programaciones</h1>
      <Button label="Nueva Programación" icon="pi pi-plus" severity="success" />
    </div>

    <div v-if="loading" class="estado-carga">
      <ProgressSpinner />
      <p>Cargando programaciones...</p>
    </div>

    <div v-else-if="error" class="estado-error">
      <p>⚠️ {{ error }}</p>
      <Button label="Reintentar" @click="cargarProgramaciones" icon="pi pi-refresh" />
    </div>

    <div v-else-if="programaciones.length === 0" class="estado-vacio">
      <p>📭 No hay programaciones disponibles.</p>
      <Button label="Recargar" @click="cargarProgramaciones" severity="secondary" />
    </div>

    <div v-else class="tabla-container">
      <p class="info-total">Total: {{ programaciones.length }} programaciones</p>

      <DataTable
        :value="programaciones"
        stripedRows
        paginator
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        tableStyle="min-width: 50rem"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} programaciones"
      >
        <!-- Columnas dinámicas basadas en los datos -->
        <Column
          v-for="(value, key) in programaciones[0]"
          :key="key"
          :field="String(key)"
          :header="String(key)"
          sortable
        >
          <template #body="slotProps">
            {{ slotProps.data[key] }}
          </template>
        </Column>

        <Column header="Acciones" style="width: 160px" :frozen="true" alignFrozen="right">
          <template #body="slotProps">
            <div class="acciones">
              <Button
                icon="pi pi-list"
                severity="secondary"
                text
                rounded
                v-tooltip.top="'Ver placas'"
                @click="verPlacas(slotProps.data)"
              />
              <Button
                icon="pi pi-pencil"
                severity="info"
                text
                rounded
                v-tooltip.top="'Editar'"
                @click="editarProgramacion(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                v-tooltip.top="'Eliminar'"
                @click="eliminarProgramacion(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<style scoped>
.programaciones-container {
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
