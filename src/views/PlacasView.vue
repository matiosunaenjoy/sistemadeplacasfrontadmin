<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { placasApi } from '@/api/placas'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Checkbox from 'primevue/checkbox'
import ProgressSpinner from 'primevue/progressspinner'
import Chip from 'primevue/chip'
import Image from 'primevue/image'
import FileUpload from 'primevue/fileupload'

// Estado
const placas = ref<any[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Modales
const showModalPlaca = ref(false)
const showModalPreview = ref(false)
const modoEdicion = ref(false)
const placaActual = ref<any>(null)

// Filtros
const filtroTipo = ref<string | null>(null)
const filtroEstado = ref<string | null>(null)
const tiposPlaca = [
  { label: 'Todos', value: null },
  { label: 'Imagen', value: 'imagen' },
  { label: 'Video', value: 'video' },
]
const estadosPlaca = [
  { label: 'Todos', value: null },
  { label: 'Activas', value: 'activa' },
  { label: 'Inactivas', value: 'inactiva' },
  { label: 'Vigentes', value: 'vigente' },
]

// Formulario de placa
const formPlaca = ref({
  placa: '',
  tipo: 'imagen',
  desde: new Date(),
  hasta: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 días
  ruta: '',
  esPlaca: true,
  intervalo: 10,
  activo: true,
})

// Preview
const placaPreview = ref<any>(null)

// ============================================
// COMPUTED - Filtrado
// ============================================
const placasFiltradas = computed(() => {
  let resultado = [...placas.value]

  // Filtro por tipo
  if (filtroTipo.value) {
    resultado = resultado.filter((p) => {
      const tipo = (p.tipo || p.plcTp || '').toLowerCase()
      return tipo === filtroTipo.value
    })
  }

  // Filtro por estado
  if (filtroEstado.value === 'activa') {
    resultado = resultado.filter((p) => p.activo === true || p.plcActv === true)
  } else if (filtroEstado.value === 'inactiva') {
    resultado = resultado.filter((p) => p.activo === false || p.plcActv === false)
  } else if (filtroEstado.value === 'vigente') {
    const hoy = new Date()
    resultado = resultado.filter((p) => {
      const desde = new Date(p.desde || p.plcFcDsd)
      const hasta = new Date(p.hasta || p.plcFcHst)
      return hoy >= desde && hoy <= hasta
    })
  }

  return resultado
})

// ============================================
// CARGAR DATOS
// ============================================
const cargarPlacas = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await placasApi.getAll()
    placas.value = res
    console.log('✅ Placas cargadas:', res.length)
  } catch (err: any) {
    console.error('❌ Error al cargar placas:', err)
    error.value = err.message || 'No se pudieron cargar las placas'
    alert('❌ Error al cargar placas: ' + error.value)
  } finally {
    loading.value = false
  }
}

// ============================================
// CRUD PLACAS
// ============================================

// Abrir modal nueva placa
const abrirModalNuevaPlaca = () => {
  modoEdicion.value = false
  placaActual.value = null
  formPlaca.value = {
    placa: '',
    tipo: 'imagen',
    desde: new Date(),
    hasta: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ruta: '',
    esPlaca: true,
    intervalo: 10,
    activo: true,
  }
  showModalPlaca.value = true
}

// Abrir modal editar placa
const editarPlaca = (placa: any) => {
  modoEdicion.value = true
  placaActual.value = placa

  formPlaca.value = {
    placa: placa.placa || placa.plcNmb || '',
    tipo: placa.tipo || placa.plcTp || 'imagen',
    desde: placa.desde
      ? new Date(placa.desde)
      : placa.plcFcDsd
        ? new Date(placa.plcFcDsd)
        : new Date(),
    hasta: placa.hasta
      ? new Date(placa.hasta)
      : placa.plcFcHst
        ? new Date(placa.plcFcHst)
        : new Date(),
    ruta: placa.ruta || placa.plcPath || '',
    esPlaca: placa.esPlaca ?? placa.plcEsPlc ?? true,
    intervalo: placa.intervalo ?? placa.plcIntvl ?? 10,
    activo: placa.activo ?? placa.plcActv ?? true,
  }

  showModalPlaca.value = true
}

// Guardar placa (crear o actualizar)
const guardarPlaca = async () => {
  // Validaciones
  if (!formPlaca.value.placa?.trim()) {
    alert('⚠️ El nombre de la placa es obligatorio')
    return
  }

  if (!formPlaca.value.ruta?.trim()) {
    alert('⚠️ La ruta del archivo es obligatoria')
    return
  }

  if (formPlaca.value.desde >= formPlaca.value.hasta) {
    alert('⚠️ La fecha "Desde" debe ser anterior a la fecha "Hasta"')
    return
  }

  if (formPlaca.value.intervalo < 1) {
    alert('⚠️ El intervalo debe ser al menos 1 segundo')
    return
  }

  loading.value = true

  try {
    const datos = {
      placa: formPlaca.value.placa,
      tipo: formPlaca.value.tipo,
      desde: formPlaca.value.desde.toISOString(),
      hasta: formPlaca.value.hasta.toISOString(),
      ruta: formPlaca.value.ruta,
      esPlaca: formPlaca.value.esPlaca,
      intervalo: formPlaca.value.intervalo,
      activo: formPlaca.value.activo,
    }

    if (modoEdicion.value && placaActual.value) {
      // Actualizar
      const id = placaActual.value.idPlaca || placaActual.value.plcId
      await placasApi.update(id, datos)
      alert('✅ Placa actualizada correctamente')
    } else {
      // Crear
      await placasApi.create(datos)
      alert('✅ Placa creada correctamente')
    }

    showModalPlaca.value = false
    await cargarPlacas()
  } catch (err: any) {
    console.error('❌ Error al guardar placa:', err)
    alert('❌ Error al guardar: ' + (err.message || 'Error desconocido'))
  } finally {
    loading.value = false
  }
}

// Eliminar placa
const eliminarPlaca = async (placa: any) => {
  const nombre = placa.placa || placa.plcNmb || 'esta placa'

  if (!confirm(`¿Está seguro de eliminar "${nombre}"?`)) {
    return
  }

  loading.value = true

  try {
    const id = placa.idPlaca || placa.plcId
    await placasApi.delete(id)
    alert('✅ Placa eliminada correctamente')
    await cargarPlacas()
  } catch (err: any) {
    console.error('❌ Error al eliminar:', err)
    alert('❌ Error al eliminar: ' + (err.message || 'Error desconocido'))
  } finally {
    loading.value = false
  }
}

// Preview de placa
const verPlaca = (placa: any) => {
  placaPreview.value = placa
  showModalPreview.value = true
}

// ============================================
// HELPERS
// ============================================

// Obtener nombre de placa
const getNombrePlaca = (placa: any): string => {
  return placa.placa || placa.plcNmb || 'Sin nombre'
}

// Obtener tipo de placa
const getTipoPlaca = (placa: any): string => {
  return placa.tipo || placa.plcTp || 'desconocido'
}

// Obtener ruta de placa
const getRutaPlaca = (placa: any): string => {
  return placa.ruta || placa.plcPath || ''
}

// Verificar si es imagen
const esImagen = (ruta: string): boolean => {
  const ext = ruta.split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext || '')
}

// Verificar si es video
const esVideo = (ruta: string): boolean => {
  const ext = ruta.split('.').pop()?.toLowerCase()
  return ['mp4', 'webm', 'ogg', 'avi', 'mov'].includes(ext || '')
}

// Formatear fecha
const formatearFecha = (fecha: any): string => {
  if (!fecha) return 'N/A'
  try {
    const d = new Date(fecha)
    return d.toLocaleDateString('es-ES')
  } catch {
    return 'Fecha inválida'
  }
}

// Verificar si está vigente
const estaVigente = (placa: any): boolean => {
  try {
    const hoy = new Date()
    const desde = new Date(placa.desde || placa.plcFcDsd)
    const hasta = new Date(placa.hasta || placa.plcFcHst)
    return hoy >= desde && hoy <= hasta
  } catch {
    return false
  }
}

// Handle file upload
const onFileUpload = (event: any) => {
  const file = event.files[0]
  if (file) {
    // En producción, aquí subirías el archivo al servidor
    // Por ahora, solo guardamos el nombre
    formPlaca.value.ruta = `/uploads/${file.name}`

    // Detectar tipo automáticamente
    if (esImagen(file.name)) {
      formPlaca.value.tipo = 'imagen'
    } else if (esVideo(file.name)) {
      formPlaca.value.tipo = 'video'
    }

    alert(`✅ Archivo seleccionado: ${file.name}`)
  }
}

// ============================================
// LIFECYCLE
// ============================================
onMounted(() => {
  cargarPlacas()
})
</script>

<template>
  <div class="placas-container">
    <!-- Header -->
    <div class="header">
      <h1>🖼️ Gestión de Placas (Contenido)</h1>
      <Button
        label="Nueva Placa"
        icon="pi pi-plus"
        severity="success"
        @click="abrirModalNuevaPlaca"
      />
    </div>

    <!-- Filtros -->
    <div class="filtros">
      <div class="filtro-item">
        <label>Tipo:</label>
        <Dropdown
          v-model="filtroTipo"
          :options="tiposPlaca"
          optionLabel="label"
          optionValue="value"
          placeholder="Todos"
        />
      </div>
      <div class="filtro-item">
        <label>Estado:</label>
        <Dropdown
          v-model="filtroEstado"
          :options="estadosPlaca"
          optionLabel="label"
          optionValue="value"
          placeholder="Todos"
        />
      </div>
      <Button
        label="Limpiar Filtros"
        icon="pi pi-filter-slash"
        severity="secondary"
        @click="
          () => {
            filtroTipo = null
            filtroEstado = null
          }
        "
      />
    </div>

    <!-- Estados de carga -->
    <div v-if="loading" class="estado-carga">
      <ProgressSpinner />
      <p>Cargando placas...</p>
    </div>

    <div v-else-if="error" class="estado-error">
      <p>⚠️ {{ error }}</p>
      <Button label="Reintentar" @click="cargarPlacas" icon="pi pi-refresh" />
    </div>

    <div v-else-if="placasFiltradas.length === 0" class="estado-vacio">
      <p>📭 No hay placas que coincidan con los filtros.</p>
      <Button label="Recargar" @click="cargarPlacas" severity="secondary" />
    </div>

    <!-- Tabla -->
    <div v-else class="tabla-container">
      <p class="info-total">Mostrando {{ placasFiltradas.length }} de {{ placas.length }} placas</p>

      <DataTable
        :value="placasFiltradas"
        stripedRows
        paginator
        :rows="10"
        :rowsPerPageOptions="[5, 10, 20, 50]"
        tableStyle="min-width: 50rem"
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
      >
        <!-- Preview Thumbnail -->
        <Column header="Vista" style="width: 100px">
          <template #body="{ data }">
            <div class="thumbnail">
              <img
                v-if="esImagen(getRutaPlaca(data))"
                :src="getRutaPlaca(data)"
                alt="preview"
                @error="(e: any) => (e.target.src = '/placeholder.png')"
              />
              <i
                v-else-if="esVideo(getRutaPlaca(data))"
                class="pi pi-video"
                style="font-size: 2rem"
              ></i>
              <i v-else class="pi pi-file" style="font-size: 2rem"></i>
            </div>
          </template>
        </Column>

        <!-- Nombre -->
        <Column field="placa" header="Nombre" sortable>
          <template #body="{ data }">
            <div class="placa-info">
              <strong>{{ getNombrePlaca(data) }}</strong>
              <Chip
                :label="getTipoPlaca(data)"
                :class="getTipoPlaca(data) === 'imagen' ? 'chip-imagen' : 'chip-video'"
              />
            </div>
          </template>
        </Column>

        <!-- Vigencia -->
        <Column header="Vigencia" sortable>
          <template #body="{ data }">
            <div class="vigencia">
              <div>Desde: {{ formatearFecha(data.desde || data.plcFcDsd) }}</div>
              <div>Hasta: {{ formatearFecha(data.hasta || data.plcFcHst) }}</div>
              <Chip
                :label="estaVigente(data) ? 'Vigente' : 'No vigente'"
                :class="estaVigente(data) ? 'chip-vigente' : 'chip-no-vigente'"
              />
            </div>
          </template>
        </Column>

        <!-- Intervalo -->
        <Column header="Intervalo" sortable>
          <template #body="{ data }"> {{ data.intervalo || data.plcIntvl || 0 }} seg </template>
        </Column>

        <!-- Estado -->
        <Column header="Estado" sortable>
          <template #body="{ data }">
            <Chip
              :label="(data.activo ?? data.plcActv) ? 'Activa' : 'Inactiva'"
              :class="(data.activo ?? data.plcActv) ? 'chip-activa' : 'chip-inactiva'"
            />
          </template>
        </Column>

        <!-- Acciones -->
        <Column header="Acciones" style="width: 160px" :frozen="true" alignFrozen="right">
          <template #body="{ data }">
            <div class="acciones">
              <Button
                icon="pi pi-eye"
                severity="secondary"
                text
                rounded
                v-tooltip.top="'Ver'"
                @click="verPlaca(data)"
              />
              <Button
                icon="pi pi-pencil"
                severity="info"
                text
                rounded
                v-tooltip.top="'Editar'"
                @click="editarPlaca(data)"
              />
              <Button
                icon="pi pi-trash"
                severity="danger"
                text
                rounded
                v-tooltip.top="'Eliminar'"
                @click="eliminarPlaca(data)"
              />
            </div>
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Modal Crear/Editar Placa -->
    <Dialog
      v-model:visible="showModalPlaca"
      :header="modoEdicion ? '✏️ Editar Placa' : '➕ Nueva Placa'"
      :modal="true"
      :style="{ width: '600px' }"
    >
      <div class="form-container">
        <!-- Nombre -->
        <div class="field">
          <label>Nombre de la Placa *</label>
          <InputText v-model="formPlaca.placa" placeholder="Ej: Promoción Verano 2024" />
        </div>

        <!-- Tipo -->
        <div class="field">
          <label>Tipo de Contenido *</label>
          <Dropdown
            v-model="formPlaca.tipo"
            :options="[
              { label: 'Imagen', value: 'imagen' },
              { label: 'Video', value: 'video' },
            ]"
            optionLabel="label"
            optionValue="value"
            placeholder="Seleccionar tipo"
          />
        </div>

        <!-- Upload de archivo -->
        <div class="field">
          <label>Archivo Multimedia *</label>
          <FileUpload
            mode="basic"
            :auto="false"
            :maxFileSize="50000000"
            @select="onFileUpload"
            chooseLabel="Seleccionar archivo"
          />
          <small v-if="formPlaca.ruta">Archivo actual: {{ formPlaca.ruta }}</small>
        </div>

        <!-- Ruta manual (opcional) -->
        <div class="field">
          <label>Ruta Manual (opcional)</label>
          <InputText v-model="formPlaca.ruta" placeholder="\\servidor\carpeta\archivo.jpg" />
        </div>

        <!-- Fechas -->
        <div class="field-row">
          <div class="field">
            <label>Fecha Desde *</label>
            <Calendar v-model="formPlaca.desde" dateFormat="dd/mm/yy" showIcon />
          </div>
          <div class="field">
            <label>Fecha Hasta *</label>
            <Calendar v-model="formPlaca.hasta" dateFormat="dd/mm/yy" showIcon />
          </div>
        </div>

        <!-- Intervalo -->
        <div class="field">
          <label>Intervalo de Reproducción (segundos) *</label>
          <InputNumber v-model="formPlaca.intervalo" :min="1" :max="3600" suffix=" segundos" />
        </div>

        <!-- Checkboxes -->
        <div class="checkbox-field">
          <Checkbox v-model="formPlaca.esPlaca" :binary="true" inputId="esPlaca" />
          <label for="esPlaca">Es Placa</label>
        </div>

        <div class="checkbox-field">
          <Checkbox v-model="formPlaca.activo" :binary="true" inputId="activo" />
          <label for="activo">Activa</label>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancelar"
          icon="pi pi-times"
          @click="showModalPlaca = false"
          severity="secondary"
        />
        <Button
          :label="modoEdicion ? 'Actualizar' : 'Crear'"
          icon="pi pi-check"
          @click="guardarPlaca"
          severity="success"
          :loading="loading"
        />
      </template>
    </Dialog>

    <!-- Modal Preview -->
    <Dialog
      v-model:visible="showModalPreview"
      header="👁️ Preview de Placa"
      :modal="true"
      :style="{ width: '800px' }"
    >
      <div v-if="placaPreview" class="preview-container">
        <h3>{{ getNombrePlaca(placaPreview) }}</h3>

        <div class="preview-content">
          <img
            v-if="esImagen(getRutaPlaca(placaPreview))"
            :src="getRutaPlaca(placaPreview)"
            alt="preview"
            class="preview-image"
            @error="(e: any) => (e.target.src = '/placeholder.png')"
          />
          <video
            v-else-if="esVideo(getRutaPlaca(placaPreview))"
            :src="getRutaPlaca(placaPreview)"
            controls
            class="preview-video"
          />
          <div v-else class="preview-no-disponible">
            <i class="pi pi-file" style="font-size: 4rem"></i>
            <p>Preview no disponible</p>
          </div>
        </div>

        <div class="preview-info">
          <p><strong>Tipo:</strong> {{ getTipoPlaca(placaPreview) }}</p>
          <p><strong>Ruta:</strong> {{ getRutaPlaca(placaPreview) }}</p>
          <p>
            <strong>Vigencia:</strong>
            {{ formatearFecha(placaPreview.desde || placaPreview.plcFcDsd) }} -
            {{ formatearFecha(placaPreview.hasta || placaPreview.plcFcHst) }}
          </p>
          <p>
            <strong>Intervalo:</strong> {{ placaPreview.intervalo || placaPreview.plcIntvl }}
            segundos
          </p>
          <p>
            <strong>Estado:</strong>
            {{ (placaPreview.activo ?? placaPreview.plcActv) ? '✅ Activa' : '❌ Inactiva' }}
          </p>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cerrar"
          icon="pi pi-times"
          @click="showModalPreview = false"
          severity="secondary"
        />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.placas-container {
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

.filtros {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  align-items: flex-end;
}

.filtro-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 200px;
}

.filtro-item label {
  font-weight: 600;
  font-size: 0.9rem;
  color: #495057;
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

.thumbnail {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 4px;
  overflow: hidden;
  background: #f0f0f0;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.placa-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.vigencia {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.9rem;
}

.chip-imagen {
  background: #dbeafe;
  color: #1e40af;
}

.chip-video {
  background: #fce7f3;
  color: #9f1239;
}

.chip-vigente {
  background: #d1fae5;
  color: #065f46;
}

.chip-no-vigente {
  background: #fee2e2;
  color: #991b1b;
}

.chip-activa {
  background: #d1fae5;
  color: #065f46;
}

.chip-inactiva {
  background: #f3f4f6;
  color: #6b7280;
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

.field small {
  color: #6b7280;
  font-size: 0.85rem;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.preview-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.preview-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
}

.preview-image {
  max-width: 100%;
  max-height: 400px;
  border-radius: 4px;
}

.preview-video {
  max-width: 100%;
  max-height: 400px;
  border-radius: 4px;
}

.preview-no-disponible {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  color: #6b7280;
}

.preview-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.preview-info p {
  margin: 0;
}
</style>
