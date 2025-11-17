<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { gruposApi } from '@/api/grupos'
import { maquinasApi } from '@/api/maquinas'
import { placasApi } from '@/api/placas'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import ProgressSpinner from 'primevue/progressspinner'
import Card from 'primevue/card'
import Chip from 'primevue/chip'
import MultiSelect from 'primevue/multiselect'
import Dropdown from 'primevue/dropdown'
// Toast removido - usando alerts simples por ahora

// Estado
const grupos = ref<any[]>([])
const todasLasMaquinas = ref<any[]>([])
const todasLasPlacas = ref<any[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Modales
const showModalGrupo = ref(false)
const showModalMaquinas = ref(false)
const showModalPlacas = ref(false)
const modoEdicion = ref(false)
const grupoActual = ref<any>(null)

// Formulario de grupo
const formGrupo = ref({
  grpNmb: '',
  form_Width: 1280,
  form_Height: 768,
  actualizaCada: 60,
  servicio: '',
  dirOrigen: '',
  agrupacionId: null as number | null,
})

// Relaciones
const maquinasDelGrupo = ref<any[]>([])
const maquinasSeleccionadas = ref<any[]>([])
const placasDelGrupo = ref<any[]>([])
const placasSeleccionadas = ref<any[]>([])

// Servicios disponibles
const serviciosDisponibles = [
  { label: 'Comsal_Torneos', value: 'Comsal_Torneos' },
  { label: 'Comsal_Saliatica', value: 'Comsal_Saliatica' },
  { label: 'Comsal_Plasmas', value: 'Comsal_Plasmas' },
  { label: 'Otro', value: '' },
]

// Cargar datos
const cargarDatos = async () => {
  loading.value = true
  error.value = null

  try {
    const [gps, maqs, plcs] = await Promise.all([
      gruposApi.getAll(),
      maquinasApi.getAll(),
      placasApi.getAll(),
    ])

    grupos.value = gps
    todasLasMaquinas.value = maqs
    todasLasPlacas.value = plcs

    console.log('✅ Datos cargados:', {
      grupos: gps.length,
      maquinas: maqs.length,
      placas: plcs.length,
    })
  } catch (err: any) {
    console.error('❌ Error:', err)
    error.value = err.message || 'Error al cargar datos'
    alert('Error: No se pudieron cargar los datos')
  } finally {
    loading.value = false
  }
}

// ============================================
// CRUD GRUPOS
// ============================================

// Abrir modal nuevo grupo
const abrirModalNuevoGrupo = () => {
  modoEdicion.value = false
  grupoActual.value = null
  formGrupo.value = {
    grpNmb: '',
    form_Width: 1280,
    form_Height: 768,
    actualizaCada: 60,
    servicio: 'Comsal_Plasmas',
    dirOrigen: '\\\\corredor\\Plasmas',
    agrupacionId: null,
  }
  showModalGrupo.value = true
}

// Abrir modal editar grupo
const editarGrupo = (grupo: any) => {
  modoEdicion.value = true
  grupoActual.value = grupo
  formGrupo.value = {
    grpNmb: grupo.grpNmb || grupo.GrpNmb || '',
    form_Width: grupo.form_Width || grupo.Form_Width || 1280,
    form_Height: grupo.form_Height || grupo.Form_Height || 768,
    actualizaCada: grupo.actualizaCada || grupo.ActualizaCada || 60,
    servicio: grupo.servicio || grupo.Servicio || '',
    dirOrigen: grupo.dirOrigen || grupo.DirOrigen || '',
    agrupacionId: grupo.agrupacionId || grupo.AgrupacionId || null,
  }
  showModalGrupo.value = true
}

// Guardar grupo
const guardarGrupo = async () => {
  if (!formGrupo.value.grpNmb.trim()) {
    alert('⚠️ El nombre del grupo es requerido')
    return
  }

  try {
    loading.value = true

    if (modoEdicion.value && grupoActual.value) {
      // Actualizar
      const id = grupoActual.value.grpId || grupoActual.value.GrpId
      await gruposApi.update(id, formGrupo.value)
      alert('✅ Grupo actualizado correctamente')
    } else {
      // Crear
      await gruposApi.create(formGrupo.value)
      alert('✅ Grupo creado correctamente')
    }

    showModalGrupo.value = false
    await cargarDatos()
  } catch (err: any) {
    console.error('Error al guardar grupo:', err)
    alert('❌ Error al guardar el grupo: ' + (err.message || ''))
  } finally {
    loading.value = false
  }
}

// Eliminar grupo
const eliminarGrupo = async (grupo: any) => {
  const nombre = grupo.grpNmb || grupo.GrpNmb || 'este grupo'

  if (
    !confirm(
      `¿Eliminar el grupo "${nombre}"?\n\nEsto también eliminará sus relaciones con máquinas y placas.`,
    )
  ) {
    return
  }

  try {
    loading.value = true
    const id = grupo.grpId || grupo.GrpId
    await gruposApi.delete(id)

    alert('✅ Grupo eliminado correctamente')

    await cargarDatos()
  } catch (err: any) {
    console.error('Error al eliminar:', err)
    alert('❌ Error al eliminar el grupo: ' + (err.message || ''))
  } finally {
    loading.value = false
  }
}

// ============================================
// GESTIÓN DE MÁQUINAS DEL GRUPO
// ============================================

const abrirModalMaquinas = async (grupo: any) => {
  grupoActual.value = grupo
  loading.value = true

  try {
    const id = grupo.grpId || grupo.GrpId
    maquinasDelGrupo.value = await gruposApi.getMaquinas(id)

    // Pre-seleccionar las máquinas ya asignadas
    maquinasSeleccionadas.value = maquinasDelGrupo.value.map((m) => m.maquinaNmb || m.MaquinaNmb)

    showModalMaquinas.value = true
  } catch (err) {
    console.error('Error cargando máquinas:', err)
    alert('❌ No se pudieron cargar las máquinas del grupo')
  } finally {
    loading.value = false
  }
}

const guardarMaquinasDelGrupo = async () => {
  if (!grupoActual.value) return

  try {
    loading.value = true
    const grupoId = grupoActual.value.grpId || grupoActual.value.GrpId

    // Máquinas actuales del grupo
    const maquinasActuales = maquinasDelGrupo.value.map((m) => m.maquinaNmb || m.MaquinaNmb)

    // Máquinas a agregar (están seleccionadas pero no estaban antes)
    const maquinasAgregar = maquinasSeleccionadas.value.filter((m) => !maquinasActuales.includes(m))

    // Máquinas a quitar (estaban antes pero ya no están seleccionadas)
    const maquinasQuitar = maquinasActuales.filter((m) => !maquinasSeleccionadas.value.includes(m))

    // Ejecutar operaciones
    for (const maquinaId of maquinasAgregar) {
      await gruposApi.addMaquina(grupoId, maquinaId)
    }

    for (const maquinaId of maquinasQuitar) {
      await gruposApi.removeMaquina(grupoId, maquinaId)
    }

    alert('✅ Máquinas actualizadas correctamente')

    showModalMaquinas.value = false
    await cargarDatos()
  } catch (err: any) {
    console.error('Error al guardar máquinas:', err)
    alert('❌ Error al actualizar las máquinas: ' + (err.message || ''))
  } finally {
    loading.value = false
  }
}

// ============================================
// GESTIÓN DE PLACAS DEL GRUPO
// ============================================

const abrirModalPlacas = async (grupo: any) => {
  grupoActual.value = grupo
  loading.value = true

  try {
    const id = grupo.grpId || grupo.GrpId
    placasDelGrupo.value = await gruposApi.getPlacas(id)

    // Pre-seleccionar las placas ya asignadas
    placasSeleccionadas.value = placasDelGrupo.value.map((p) => p.idPlaca || p.IdPlaca)

    showModalPlacas.value = true
  } catch (err) {
    console.error('Error cargando placas:', err)
    // Si falla, mostrar todas las placas sin pre-selección
    placasSeleccionadas.value = []
    showModalPlacas.value = true
  } finally {
    loading.value = false
  }
}

const guardarPlacasDelGrupo = async () => {
  if (!grupoActual.value) return

  try {
    loading.value = true
    // Aquí necesitarías endpoints para agregar/quitar placas del grupo
    // Similar a lo que hicimos con máquinas

    alert('ℹ️ Funcionalidad de gestión de placas pendiente de implementar en el backend')

    showModalPlacas.value = false
  } catch (err: any) {
    console.error('Error al guardar placas:', err)
    alert('❌ Error al actualizar las placas: ' + (err.message || ''))
  } finally {
    loading.value = false
  }
}

// Computed
const maquinasOptions = computed(() => {
  return todasLasMaquinas.value.map((m) => ({
    label: m.maquinaNmb || m.MaquinaNmb,
    value: m.maquinaNmb || m.MaquinaNmb,
  }))
})

const placasOptions = computed(() => {
  return todasLasPlacas.value.map((p) => ({
    label: `${p.placa || p.Placa} (${p.tipo || p.Tipo})`,
    value: p.idPlaca || p.IdPlaca,
  }))
})

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div class="grupos-container">
    <div class="header">
      <h1>📦 Gestión de Grupos</h1>
      <Button
        label="Nuevo Grupo"
        icon="pi pi-plus"
        severity="success"
        @click="abrirModalNuevoGrupo"
      />
    </div>

    <div v-if="loading && grupos.length === 0" class="estado-carga">
      <ProgressSpinner />
      <p>Cargando grupos...</p>
    </div>

    <div v-else-if="error" class="estado-error">
      <p>⚠️ {{ error }}</p>
      <Button label="Reintentar" @click="cargarDatos" icon="pi pi-refresh" />
    </div>

    <div v-else-if="grupos.length === 0" class="estado-vacio">
      <p>📭 No hay grupos disponibles.</p>
      <Button
        label="Crear Primer Grupo"
        icon="pi pi-plus"
        @click="abrirModalNuevoGrupo"
        severity="success"
      />
    </div>

    <div v-else class="tabla-container">
      <p class="info-total">Total: {{ grupos.length }} grupos</p>

      <DataTable
        :value="grupos"
        stripedRows
        paginator
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        tableStyle="min-width: 50rem"
        :loading="loading"
      >
        <Column field="grpId" header="ID" sortable style="width: 80px">
          <template #body="slotProps">
            {{ slotProps.data.grpId || slotProps.data.GrpId }}
          </template>
        </Column>

        <Column field="grpNmb" header="Nombre" sortable>
          <template #body="slotProps">
            <strong>{{ slotProps.data.grpNmb || slotProps.data.GrpNmb }}</strong>
          </template>
        </Column>

        <Column header="Dimensiones" sortable style="width: 150px">
          <template #body="slotProps">
            {{ slotProps.data.form_Width || slotProps.data.Form_Width || 0 }} x
            {{ slotProps.data.form_Height || slotProps.data.Form_Height || 0 }}
          </template>
        </Column>

        <Column field="servicio" header="Servicio" sortable>
          <template #body="slotProps">
            {{ slotProps.data.servicio || slotProps.data.Servicio || '-' }}
          </template>
        </Column>

        <Column field="actualizaCada" header="Actualiza" sortable style="width: 120px">
          <template #body="slotProps">
            {{ slotProps.data.actualizaCada || slotProps.data.ActualizaCada || '-' }} seg
          </template>
        </Column>

        <Column header="Acciones" style="width: 250px" :frozen="true" alignFrozen="right">
          <template #body="slotProps">
            <div class="acciones">
              <Button
                icon="pi pi-desktop"
                severity="secondary"
                text
                rounded
                v-tooltip.top="'Máquinas'"
                @click="abrirModalMaquinas(slotProps.data)"
              />
              <Button
                icon="pi pi-images"
                severity="secondary"
                text
                rounded
                v-tooltip.top="'Placas'"
                @click="abrirModalPlacas(slotProps.data)"
              />
              <Button
                icon="pi pi-pencil"
                severity="info"
                text
                rounded
                v-tooltip.top="'Editar'"
                @click="editarGrupo(slotProps.data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                v-tooltip.top="'Eliminar'"
                @click="eliminarGrupo(slotProps.data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- MODAL CREAR/EDITAR GRUPO -->
    <Dialog
      v-model:visible="showModalGrupo"
      :header="modoEdicion ? 'Editar Grupo' : 'Nuevo Grupo'"
      :modal="true"
      :style="{ width: '600px' }"
    >
      <div class="form-container">
        <div class="field">
          <label for="nombre">Nombre del Grupo *</label>
          <InputText id="nombre" v-model="formGrupo.grpNmb" style="width: 100%" />
        </div>

        <div class="form-grid">
          <div class="field">
            <label for="width">Ancho (px)</label>
            <InputNumber id="width" v-model="formGrupo.form_Width" :min="0" style="width: 100%" />
          </div>
          <div class="field">
            <label for="height">Alto (px)</label>
            <InputNumber id="height" v-model="formGrupo.form_Height" :min="0" style="width: 100%" />
          </div>
        </div>

        <div class="field">
          <label for="actualiza">Actualiza Cada (segundos)</label>
          <InputNumber
            id="actualiza"
            v-model="formGrupo.actualizaCada"
            :min="1"
            style="width: 100%"
          />
        </div>

        <div class="field">
          <label for="servicio">Servicio</label>
          <Dropdown
            id="servicio"
            v-model="formGrupo.servicio"
            :options="serviciosDisponibles"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecciona un servicio"
            style="width: 100%"
            :editable="true"
          />
        </div>

        <div class="field">
          <label for="dirOrigen">Directorio Origen</label>
          <InputText
            id="dirOrigen"
            v-model="formGrupo.dirOrigen"
            placeholder="\\servidor\carpeta"
            style="width: 100%"
          />
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" @click="showModalGrupo = false" text />
        <Button
          :label="modoEdicion ? 'Actualizar' : 'Crear'"
          icon="pi pi-check"
          @click="guardarGrupo"
          severity="success"
          :loading="loading"
        />
      </template>
    </Dialog>

    <!-- MODAL GESTIÓN MÁQUINAS -->
    <Dialog
      v-model:visible="showModalMaquinas"
      header="Gestionar Máquinas del Grupo"
      :modal="true"
      :style="{ width: '600px' }"
    >
      <div class="form-container">
        <p class="info-text">
          Grupo: <strong>{{ grupoActual?.grpNmb || grupoActual?.GrpNmb }}</strong>
        </p>

        <div class="field">
          <label>Máquinas Asignadas</label>
          <MultiSelect
            v-model="maquinasSeleccionadas"
            :options="maquinasOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecciona máquinas"
            :filter="true"
            style="width: 100%"
            display="chip"
          />
          <small>{{ maquinasSeleccionadas.length }} máquinas seleccionadas</small>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" @click="showModalMaquinas = false" text />
        <Button
          label="Guardar Cambios"
          icon="pi pi-check"
          @click="guardarMaquinasDelGrupo"
          severity="success"
          :loading="loading"
        />
      </template>
    </Dialog>

    <!-- MODAL GESTIÓN PLACAS -->
    <Dialog
      v-model:visible="showModalPlacas"
      header="Gestionar Placas del Grupo"
      :modal="true"
      :style="{ width: '600px' }"
    >
      <div class="form-container">
        <p class="info-text">
          Grupo: <strong>{{ grupoActual?.grpNmb || grupoActual?.GrpNmb }}</strong>
        </p>

        <div class="field">
          <label>Placas Asignadas</label>
          <MultiSelect
            v-model="placasSeleccionadas"
            :options="placasOptions"
            optionLabel="label"
            optionValue="value"
            placeholder="Selecciona placas"
            :filter="true"
            style="width: 100%"
            display="chip"
          />
          <small>{{ placasSeleccionadas.length }} placas seleccionadas</small>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" @click="showModalPlacas = false" text />
        <Button
          label="Guardar Cambios"
          icon="pi pi-check"
          @click="guardarPlacasDelGrupo"
          severity="success"
          :loading="loading"
        />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.grupos-container {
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

.form-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1rem 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.field label {
  font-weight: 600;
  font-size: 0.9rem;
  color: #495057;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-text {
  background: #f0f9ff;
  padding: 1rem;
  border-radius: 6px;
  margin: 0;
  color: #0369a1;
  border-left: 4px solid #0284c7;
}
</style>
