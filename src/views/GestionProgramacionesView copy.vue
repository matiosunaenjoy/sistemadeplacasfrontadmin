<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { gruposApi } from '@/api/grupos'
import { maquinasApi } from '@/api/maquinas'
import { placasApi } from '@/api/placas'
import { programacionesApi } from '@/api/programaciones'

// PrimeVue
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Card from 'primevue/card'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Calendar from 'primevue/calendar'
import Checkbox from 'primevue/checkbox'
import InputNumber from 'primevue/inputnumber'
import Chip from 'primevue/chip'
import ProgressSpinner from 'primevue/progressspinner'
import Splitter from 'primevue/splitter'
import SplitterPanel from 'primevue/splitterpanel'
import Listbox from 'primevue/listbox'

// Estado
const loading = ref(true)
const grupos = ref<any[]>([])
const maquinas = ref<any[]>([])
const placas = ref<any[]>([])
const programaciones = ref<any[]>([])

const grupoSeleccionado = ref<any>(null)
const maquinasDelGrupo = ref<any[]>([])
const programacionesDelGrupo = ref<any[]>([])

// Modal de nueva programación
const showModalProgramacion = ref(false)
const nuevaProgramacion = ref({
  nombre: '',
  fechaInicio: new Date(),
  fechaFin: new Date(),
  horaInicio: '00:00',
  horaFin: '23:59',
  diasSemana: {
    lun: true,
    mar: true,
    mie: true,
    jue: true,
    vie: true,
    sab: true,
    dom: true,
  },
  tipo: 'Unica', // Unica, Semanalmente, Mensualmente
  habilitada: true,
  placasSeleccionadas: [] as any[],
})

// Cargar datos iniciales
const cargarDatos = async () => {
  loading.value = true
  try {
    const [gps, maqs, plcs, progs] = await Promise.all([
      gruposApi.getAll(),
      maquinasApi.getAll(),
      placasApi.getAll(),
      programacionesApi.getAll(),
    ])

    grupos.value = gps
    maquinas.value = maqs
    placas.value = plcs
    programaciones.value = progs

    console.log('✅ Datos cargados')
  } catch (err) {
    console.error('❌ Error:', err)
  } finally {
    loading.value = false
  }
}

// Cuando se selecciona un grupo
const seleccionarGrupo = (grupo: any) => {
  grupoSeleccionado.value = grupo

  // Filtrar máquinas del grupo (si tienen grpId)
  maquinasDelGrupo.value = maquinas.value.filter((m) => m.grpId === grupo.grpId)

  // Filtrar programaciones del grupo
  programacionesDelGrupo.value = programaciones.value.filter((p) => p.grpId === grupo.grpId)

  console.log('Grupo seleccionado:', grupo.grpNmb)
  console.log('Máquinas:', maquinasDelGrupo.value.length)
  console.log('Programaciones:', programacionesDelGrupo.value.length)
}

// Drag & Drop de placas
const onDragStart = (event: DragEvent, placa: any) => {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'copy'
    event.dataTransfer.setData('placa', JSON.stringify(placa))
  }
}

const onDrop = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    const placaData = event.dataTransfer.getData('placa')
    if (placaData) {
      const placa = JSON.parse(placaData)

      // Verificar que no esté ya en la lista
      const yaExiste = nuevaProgramacion.value.placasSeleccionadas.find(
        (p) => p.plcId === placa.plcId,
      )

      if (!yaExiste) {
        nuevaProgramacion.value.placasSeleccionadas.push({
          ...placa,
          orden: nuevaProgramacion.value.placasSeleccionadas.length + 1,
          duracion: 15, // duración por defecto en segundos
        })
      }
    }
  }
}

const onDragOver = (event: DragEvent) => {
  event.preventDefault()
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'copy'
  }
}

// Eliminar placa de la programación
const eliminarPlacaDeProgramacion = (index: number) => {
  nuevaProgramacion.value.placasSeleccionadas.splice(index, 1)
  // Reordenar
  nuevaProgramacion.value.placasSeleccionadas.forEach((p, i) => {
    p.orden = i + 1
  })
}

// Mover placa arriba/abajo
const moverPlaca = (index: number, direccion: 'up' | 'down') => {
  const arr = nuevaProgramacion.value.placasSeleccionadas
  if (direccion === 'up' && index > 0) {
    ;[arr[index], arr[index - 1]] = [arr[index - 1], arr[index]]
  } else if (direccion === 'down' && index < arr.length - 1) {
    ;[arr[index], arr[index + 1]] = [arr[index + 1], arr[index]]
  }
  // Actualizar orden
  arr.forEach((p, i) => {
    p.orden = i + 1
  })
}

// Abrir modal para nueva programación
const abrirModalNuevaProgramacion = () => {
  if (!grupoSeleccionado.value) {
    alert('Primero selecciona un grupo')
    return
  }

  // Reset
  nuevaProgramacion.value = {
    nombre: `Prog Automática ${programacionesDelGrupo.value.length + 1}`,
    fechaInicio: new Date(),
    fechaFin: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 días
    horaInicio: '00:00',
    horaFin: '23:59',
    diasSemana: {
      lun: true,
      mar: true,
      mie: true,
      jue: true,
      vie: true,
      sab: true,
      dom: true,
    },
    tipo: 'Unica',
    habilitada: true,
    placasSeleccionadas: [],
  }

  showModalProgramacion.value = true
}

// Guardar programación
const guardarProgramacion = async () => {
  if (nuevaProgramacion.value.placasSeleccionadas.length === 0) {
    alert('Debes agregar al menos una placa')
    return
  }

  console.log('Guardando programación:', nuevaProgramacion.value)

  try {
    // Aquí llamarías a tu API para crear la programación
    // const resultado = await programacionesApi.create({
    //   prgNmb: nuevaProgramacion.value.nombre,
    //   grpId: grupoSeleccionado.value.grpId,
    //   tprId: 1, // Tipo de programación
    //   placas: nuevaProgramacion.value.placasSeleccionadas.map(p => ({
    //     plcId: p.plcId,
    //     orden: p.orden,
    //     duracion: p.duracion
    //   }))
    // })

    alert('Programación guardada (simulado)')
    showModalProgramacion.value = false

    // Recargar programaciones
    await cargarDatos()
    if (grupoSeleccionado.value) {
      seleccionarGrupo(grupoSeleccionado.value)
    }
  } catch (err) {
    console.error('Error al guardar:', err)
    alert('Error al guardar la programación')
  }
}

const diasSemanaTexto = computed(() => {
  const dias = nuevaProgramacion.value.diasSemana
  const activos = []
  if (dias.lun) activos.push('Lun')
  if (dias.mar) activos.push('Mar')
  if (dias.mie) activos.push('Mie')
  if (dias.jue) activos.push('Jue')
  if (dias.vie) activos.push('Vie')
  if (dias.sab) activos.push('Sab')
  if (dias.dom) activos.push('Dom')
  return activos.join(', ')
})

onMounted(() => {
  cargarDatos()
})
</script>

<template>
  <div class="gestion-container">
    <div class="header">
      <h1>📅 Gestión de Programaciones</h1>
      <Button
        label="Nueva Programación"
        icon="pi pi-plus"
        severity="success"
        @click="abrirModalNuevaProgramacion"
        :disabled="!grupoSeleccionado"
      />
    </div>

    <div v-if="loading" class="loading-state">
      <ProgressSpinner />
      <p>Cargando datos...</p>
    </div>

    <div v-else class="main-content">
      <!-- GRID PRINCIPAL -->
      <div class="grid-layout">
        <!-- COLUMNA IZQUIERDA: GRUPOS Y PLACAS -->
        <div class="left-column">
          <!-- GRUPOS -->
          <Card class="section-card">
            <template #title>
              <div class="card-title">
                <i class="pi pi-th-large"></i>
                <span>Grupos ({{ grupos.length }})</span>
              </div>
            </template>
            <template #content>
              <Listbox
                v-model="grupoSeleccionado"
                :options="grupos"
                optionLabel="grpNmb"
                @change="seleccionarGrupo(grupoSeleccionado)"
                class="grupos-list"
                :filter="true"
                filterPlaceholder="Buscar grupo..."
              >
                <template #option="slotProps">
                  <div class="grupo-item">
                    <strong>{{ slotProps.option.grpNmb }}</strong>
                    <small
                      >{{ slotProps.option.form_Width }}x{{ slotProps.option.form_Height }}</small
                    >
                  </div>
                </template>
              </Listbox>
            </template>
          </Card>

          <!-- PLACAS DISPONIBLES -->
          <Card class="section-card">
            <template #title>
              <div class="card-title">
                <i class="pi pi-images"></i>
                <span>Placas Disponibles ({{ placas.length }})</span>
              </div>
            </template>
            <template #content>
              <div class="placas-grid">
                <div
                  v-for="placa in placas.slice(0, 50)"
                  :key="placa.plcId"
                  class="placa-item"
                  draggable="true"
                  @dragstart="onDragStart($event, placa)"
                >
                  <i class="pi pi-file"></i>
                  <span class="placa-nombre">{{ placa.plcNmb || 'Sin nombre' }}</span>
                </div>
              </div>
              <small style="color: #666; display: block; margin-top: 0.5rem">
                💡 Arrastra las placas a la zona de programación
              </small>
            </template>
          </Card>
        </div>

        <!-- COLUMNA DERECHA: MÁQUINAS Y PROGRAMACIONES -->
        <div class="right-column">
          <!-- MÁQUINAS DEL GRUPO -->
          <Card class="section-card">
            <template #title>
              <div class="card-title">
                <i class="pi pi-desktop"></i>
                <span>Máquinas del Grupo</span>
              </div>
            </template>
            <template #content>
              <div v-if="!grupoSeleccionado" class="empty-state">
                Selecciona un grupo para ver sus máquinas
              </div>
              <div v-else-if="maquinasDelGrupo.length === 0" class="empty-state">
                Este grupo no tiene máquinas asignadas
              </div>
              <div v-else class="maquinas-list">
                <Chip
                  v-for="maq in maquinasDelGrupo"
                  :key="maq.maquinaNmb"
                  :label="maq.maquinaNmb"
                  icon="pi pi-desktop"
                  class="maquina-chip"
                />
              </div>
            </template>
          </Card>

          <!-- PROGRAMACIONES DEL GRUPO -->
          <Card class="section-card programaciones-card">
            <template #title>
              <div class="card-title">
                <i class="pi pi-calendar"></i>
                <span>Programaciones Activas</span>
              </div>
            </template>
            <template #content>
              <div v-if="!grupoSeleccionado" class="empty-state">
                Selecciona un grupo para ver sus programaciones
              </div>
              <div v-else-if="programacionesDelGrupo.length === 0" class="empty-state">
                No hay programaciones para este grupo
              </div>
              <DataTable v-else :value="programacionesDelGrupo" size="small" stripedRows>
                <Column field="prgNmb" header="Nombre" sortable></Column>
                <Column field="prgId" header="ID" style="width: 80px"></Column>
                <Column header="Acciones" style="width: 120px">
                  <template #body="slotProps">
                    <Button icon="pi pi-pencil" text rounded severity="info" @click="() => {}" />
                    <Button icon="pi pi-trash" text rounded severity="danger" @click="() => {}" />
                  </template>
                </Column>
              </DataTable>
            </template>
          </Card>
        </div>
      </div>
    </div>

    <!-- MODAL DE NUEVA PROGRAMACIÓN -->
    <Dialog
      v-model:visible="showModalProgramacion"
      modal
      header="Nueva Programación"
      :style="{ width: '900px' }"
      :closable="true"
    >
      <div class="modal-content">
        <!-- CONFIGURACIÓN BÁSICA -->
        <div class="form-section">
          <h3>Configuración Básica</h3>

          <div class="form-grid">
            <div class="field">
              <label>Nombre de la Programación</label>
              <InputText v-model="nuevaProgramacion.nombre" style="width: 100%" />
            </div>

            <div class="field">
              <label>Tipo de Programación</label>
              <div class="radio-group">
                <div class="radio-item">
                  <input
                    type="radio"
                    id="tipo-unica"
                    value="Unica"
                    v-model="nuevaProgramacion.tipo"
                  />
                  <label for="tipo-unica">Única</label>
                </div>
                <div class="radio-item">
                  <input
                    type="radio"
                    id="tipo-semanal"
                    value="Semanalmente"
                    v-model="nuevaProgramacion.tipo"
                  />
                  <label for="tipo-semanal">Semanalmente</label>
                </div>
                <div class="radio-item">
                  <input
                    type="radio"
                    id="tipo-mensual"
                    value="Mensualmente"
                    v-model="nuevaProgramacion.tipo"
                  />
                  <label for="tipo-mensual">Mensualmente</label>
                </div>
              </div>
            </div>
          </div>

          <div class="form-grid">
            <div class="field">
              <label>Fecha Inicio</label>
              <Calendar v-model="nuevaProgramacion.fechaInicio" dateFormat="dd/mm/yy" showIcon />
            </div>
            <div class="field">
              <label>Fecha Fin</label>
              <Calendar v-model="nuevaProgramacion.fechaFin" dateFormat="dd/mm/yy" showIcon />
            </div>
          </div>

          <div class="form-grid">
            <div class="field">
              <label>Hora Inicio</label>
              <InputText v-model="nuevaProgramacion.horaInicio" placeholder="00:00" />
            </div>
            <div class="field">
              <label>Hora Fin</label>
              <InputText v-model="nuevaProgramacion.horaFin" placeholder="23:59" />
            </div>
          </div>

          <!-- DÍAS DE LA SEMANA -->
          <div class="field">
            <label>Días de la Semana</label>
            <div class="dias-semana">
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.lun" :binary="true" inputId="lun" />
                <label for="lun">Lun</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.mar" :binary="true" inputId="mar" />
                <label for="mar">Mar</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.mie" :binary="true" inputId="mie" />
                <label for="mie">Mié</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.jue" :binary="true" inputId="jue" />
                <label for="jue">Jue</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.vie" :binary="true" inputId="vie" />
                <label for="vie">Vie</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.sab" :binary="true" inputId="sab" />
                <label for="sab">Sáb</label>
              </div>
              <div class="dia-check">
                <Checkbox v-model="nuevaProgramacion.diasSemana.dom" :binary="true" inputId="dom" />
                <label for="dom">Dom</label>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="checkbox-field">
              <Checkbox
                v-model="nuevaProgramacion.habilitada"
                :binary="true"
                inputId="habilitada"
              />
              <label for="habilitada">Programación Habilitada</label>
            </div>
          </div>
        </div>

        <!-- PLAYLIST DE PLACAS -->
        <div class="form-section">
          <h3>Playlist de Contenido</h3>

          <div class="drop-zone" @drop="onDrop" @dragover="onDragOver">
            <div v-if="nuevaProgramacion.placasSeleccionadas.length === 0" class="drop-zone-empty">
              <i class="pi pi-cloud-upload" style="font-size: 2rem; color: #999"></i>
              <p>Arrastra placas aquí para agregarlas a la programación</p>
            </div>

            <div v-else class="playlist">
              <div
                v-for="(placa, index) in nuevaProgramacion.placasSeleccionadas"
                :key="index"
                class="playlist-item"
              >
                <div class="playlist-item-orden">{{ placa.orden }}</div>
                <div class="playlist-item-info">
                  <strong>{{ placa.plcNmb }}</strong>
                  <small>{{ placa.plcPath }}</small>
                </div>
                <div class="playlist-item-duracion">
                  <InputNumber
                    v-model="placa.duracion"
                    :min="1"
                    :max="300"
                    suffix=" seg"
                    style="width: 100px"
                  />
                </div>
                <div class="playlist-item-acciones">
                  <Button
                    icon="pi pi-arrow-up"
                    text
                    rounded
                    size="small"
                    :disabled="index === 0"
                    @click="moverPlaca(index, 'up')"
                  />
                  <Button
                    icon="pi pi-arrow-down"
                    text
                    rounded
                    size="small"
                    :disabled="index === nuevaProgramacion.placasSeleccionadas.length - 1"
                    @click="moverPlaca(index, 'down')"
                  />
                  <Button
                    icon="pi pi-trash"
                    text
                    rounded
                    size="small"
                    severity="danger"
                    @click="eliminarPlacaDeProgramacion(index)"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="playlist-summary" v-if="nuevaProgramacion.placasSeleccionadas.length > 0">
            <strong>Total:</strong>
            {{ nuevaProgramacion.placasSeleccionadas.length }} placas, Duración:
            {{
              nuevaProgramacion.placasSeleccionadas.reduce((acc, p) => acc + p.duracion, 0)
            }}
            segundos
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" @click="showModalProgramacion = false" text />
        <Button
          label="Guardar Programación"
          icon="pi pi-check"
          @click="guardarProgramacion"
          severity="success"
        />
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.gestion-container {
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
  border-bottom: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #2c3e50;
}

.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.main-content {
  flex: 1;
  overflow: auto;
  padding: 1.5rem;
}

.grid-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 1.5rem;
  height: 100%;
}

.left-column,
.right-column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.section-card {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-card:first-child {
  flex: 0 0 300px;
}

.section-card:last-child {
  flex: 1;
}

.programaciones-card {
  min-height: 400px;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
}

.grupos-list {
  width: 100%;
  max-height: 250px;
  border: none;
}

.grupo-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.grupo-item small {
  color: #666;
  font-size: 0.85em;
}

.placas-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  max-height: 400px;
  overflow-y: auto;
}

.placa-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  cursor: grab;
  transition: all 0.2s;
}

.placa-item:hover {
  background: #e9ecef;
  transform: translateY(-2px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.placa-item:active {
  cursor: grabbing;
}

.placa-nombre {
  font-size: 0.85rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.maquinas-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.maquina-chip {
  background: #10b981;
  color: white;
}

.empty-state {
  padding: 2rem;
  text-align: center;
  color: #666;
  font-style: italic;
}

/* MODAL */
.modal-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-section h3 {
  margin: 0;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e5e7eb;
  color: #2c3e50;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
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

.radio-group {
  display: flex;
  gap: 1.5rem;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.dias-semana {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.dia-check {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.drop-zone {
  border: 2px dashed #cbd5e0;
  border-radius: 8px;
  min-height: 300px;
  padding: 1rem;
  background: #f8f9fa;
  transition: all 0.3s;
}

.drop-zone:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.drop-zone-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 280px;
  gap: 1rem;
}

.playlist {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.playlist-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 6px;
}

.playlist-item-orden {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #3b82f6;
  color: white;
  border-radius: 50%;
  font-weight: bold;
  font-size: 0.85rem;
}

.playlist-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.playlist-item-info small {
  color: #666;
  font-size: 0.8rem;
}

.playlist-item-duracion {
  display: flex;
  align-items: center;
}

.playlist-item-acciones {
  display: flex;
  gap: 0.25rem;
}

.playlist-summary {
  padding: 0.75rem;
  background: #e7f3ff;
  border-radius: 6px;
  text-align: center;
  color: #1e40af;
}
</style>
