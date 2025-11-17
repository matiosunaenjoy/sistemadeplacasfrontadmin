<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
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
import Chip from 'primevue/chip'
import ProgressSpinner from 'primevue/progressspinner'
import Listbox from 'primevue/listbox'
import Dropdown from 'primevue/dropdown'
import InputMask from 'primevue/inputmask'
import RadioButton from 'primevue/radiobutton'

// Estado
const loading = ref(true)
const grupos = ref<any[]>([])
const todasLasMaquinas = ref<any[]>([])
const todasLasPlacas = ref<any[]>([])
const todasLasProgramaciones = ref<any[]>([])

// Relaciones de base de datos
const gruposMaquinas = ref<any[]>([])
const gruposPlacas = ref<any[]>([])

const grupoSeleccionado = ref<any>(null)
const maquinasDelGrupo = ref<any[]>([])
const placasDelGrupo = ref<any[]>([])
const programacionesDelGrupo = ref<any[]>([])

// Modal de nueva/editar programación
const showModalProgramacion = ref(false)
const modoEdicion = ref(false)
const programacionActual = ref<any>(null)

const nuevaProgramacion = ref({
  nombre: '',
  descripcion: '',
  placaId: null as number | null,
  fechaInicio: new Date(),
  fechaFin: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  horaInicio: '00:00',
  horaFin: '23:59',
  diasSemana: {
    lunes: true,
    martes: true,
    miercoles: true,
    jueves: true,
    viernes: true,
    sabados: true,
    domingos: true,
  },
  tipoProgramacion: 'Unica', // Unica, Semanalmente, Mensualmente
  habilitada: true,
  forzarHorario: false,
  solo: false,
  pantallaNro: 1,
})

// Cargar datos iniciales
const cargarDatos = async () => {
  loading.value = true
  try {
    console.log('🔄 Cargando datos del sistema...')

    const [gps, maqs, plcs, progs] = await Promise.all([
      gruposApi.getAll(),
      maquinasApi.getAll(),
      placasApi.getAll(),
      programacionesApi.getAll(),
    ])

    grupos.value = gps
    todasLasMaquinas.value = maqs
    todasLasPlacas.value = plcs
    todasLasProgramaciones.value = progs

    console.log('✅ Datos cargados:')
    console.log('   Grupos:', gps.length)
    console.log('   Máquinas:', maqs.length)
    console.log('   Placas:', plcs.length)
    console.log('   Programaciones:', progs.length)

    // Cargar relaciones
    await cargarRelaciones()
  } catch (err) {
    console.error('❌ Error al cargar datos:', err)
  } finally {
    loading.value = false
  }
}

// Cargar relaciones de grupos
const cargarRelaciones = async () => {
  try {
    // Aquí podrías cargar las tablas de relación si tienes endpoints
    // Por ahora, filtraremos por grpId que debería estar en las máquinas
    console.log('📊 Relaciones cargadas desde datos existentes')
  } catch (err) {
    console.error('Error cargando relaciones:', err)
  }
}

// Cuando se selecciona un grupo
const seleccionarGrupo = async (grupo: any) => {
  if (!grupo) return

  grupoSeleccionado.value = grupo
  console.log('📦 Grupo seleccionado:', grupo.grpNmb || grupo.GrpNmb)

  // Cargar máquinas del grupo
  await cargarMaquinasDelGrupo(grupo.grpId || grupo.GrpId)

  // Cargar placas del grupo
  await cargarPlacasDelGrupo(grupo.grpId || grupo.GrpId)

  // Filtrar programaciones del grupo
  programacionesDelGrupo.value = todasLasProgramaciones.value.filter(
    (p) => p.grpId === (grupo.grpId || grupo.GrpId),
  )

  console.log('   Máquinas:', maquinasDelGrupo.value.length)
  console.log('   Placas:', placasDelGrupo.value.length)
  console.log('   Programaciones:', programacionesDelGrupo.value.length)
}

// Cargar máquinas del grupo desde la API
const cargarMaquinasDelGrupo = async (grpId: number) => {
  try {
    const maquinas = await gruposApi.getMaquinas(grpId)
    maquinasDelGrupo.value = maquinas
  } catch (err) {
    console.error('Error cargando máquinas del grupo:', err)
    // Fallback: filtrar por grpId si existe en el modelo Maquina
    maquinasDelGrupo.value = todasLasMaquinas.value.filter((m) => m.grpId === grpId)
  }
}

// Cargar placas del grupo
const cargarPlacasDelGrupo = async (grpId: number) => {
  try {
    // Obtener placas específicas del grupo
    const placas = await gruposApi.getPlacas(grpId)
    placasDelGrupo.value = placas
    console.log(`   ✅ Placas del grupo ${grpId}:`, placas.length)
  } catch (err) {
    console.error('Error cargando placas del grupo:', err)
    // Fallback: mostrar todas las placas si falla
    placasDelGrupo.value = todasLasPlacas.value
    console.warn('   ⚠️ Mostrando todas las placas como fallback')
  }
}

// Abrir modal para nueva programación
const abrirModalNuevaProgramacion = () => {
  if (!grupoSeleccionado.value) {
    alert('Primero selecciona un grupo')
    return
  }

  modoEdicion.value = false
  programacionActual.value = null

  // Reset con valores por defecto
  nuevaProgramacion.value = {
    nombre: `Prog Automática ${programacionesDelGrupo.value.length + 1}`,
    descripcion: `Se ejecuta desde las ${new Date().toLocaleDateString()}`,
    placaId: null,
    fechaInicio: new Date(),
    fechaFin: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    horaInicio: '00:00',
    horaFin: '23:59',
    diasSemana: {
      lunes: true,
      martes: true,
      miercoles: true,
      jueves: true,
      viernes: true,
      sabados: true,
      domingos: true,
    },
    tipoProgramacion: 'Unica',
    habilitada: true,
    forzarHorario: false,
    solo: false,
    pantallaNro: 1,
  }

  showModalProgramacion.value = true
}

// Editar programación existente
const editarProgramacion = (programacion: any) => {
  modoEdicion.value = true
  programacionActual.value = programacion

  // Cargar datos de la programación
  nuevaProgramacion.value = {
    nombre: programacion.nombre || programacion.Nombre || '',
    descripcion: programacion.descripcion || programacion.Descripcion || '',
    placaId: programacion.idPlaca || programacion.IdPlaca,
    fechaInicio: programacion.fechaInicio ? new Date(programacion.fechaInicio) : new Date(),
    fechaFin: programacion.fechaFinal ? new Date(programacion.fechaFinal) : new Date(),
    horaInicio: programacion.horaInicio || programacion.HoraInicio || '00:00',
    horaFin: programacion.horaFinal || programacion.HoraFinal || '23:59',
    diasSemana: {
      lunes: programacion.lunes_C || programacion.Lunes_C || false,
      martes: programacion.martes_C || programacion.Martes_C || false,
      miercoles: programacion.miercoles_C || programacion.Miercoles_C || false,
      jueves: programacion.jueves_C || programacion.Jueves_C || false,
      viernes: programacion.viernes_C || programacion.Viernes_C || false,
      sabados: programacion.sabados_C || programacion.Sabados_C || false,
      domingos: programacion.domingos_C || programacion.Domingos_C || false,
    },
    tipoProgramacion: 'Unica',
    habilitada: programacion.habilitada ?? programacion.Habilitada ?? true,
    forzarHorario: programacion.forzarHorario ?? programacion.ForzarHorario ?? false,
    solo: programacion.solo ?? programacion.Solo ?? false,
    pantallaNro: programacion.pantallaNro || programacion.PantallaNro || 1,
  }

  showModalProgramacion.value = true
}

// Guardar programación
const guardarProgramacion = async () => {
  if (!nuevaProgramacion.value.placaId) {
    alert('Debes seleccionar una placa')
    return
  }

  if (!grupoSeleccionado.value) {
    alert('Debes seleccionar un grupo')
    return
  }

  console.log('💾 Guardando programación:', nuevaProgramacion.value)

  try {
    const programacionData = {
      grpId: grupoSeleccionado.value.grpId || grupoSeleccionado.value.GrpId,
      idPlaca: nuevaProgramacion.value.placaId,
      nombre: nuevaProgramacion.value.nombre,
      descripcion: nuevaProgramacion.value.descripcion,
      fechaInicio: nuevaProgramacion.value.fechaInicio,
      fechaFinal: nuevaProgramacion.value.fechaFin,
      horaInicio: nuevaProgramacion.value.horaInicio,
      horaFinal: nuevaProgramacion.value.horaFin,
      lunes_C: nuevaProgramacion.value.diasSemana.lunes,
      martes_C: nuevaProgramacion.value.diasSemana.martes,
      miercoles_C: nuevaProgramacion.value.diasSemana.miercoles,
      jueves_C: nuevaProgramacion.value.diasSemana.jueves,
      viernes_C: nuevaProgramacion.value.diasSemana.viernes,
      sabados_C: nuevaProgramacion.value.diasSemana.sabados,
      domingos_C: nuevaProgramacion.value.diasSemana.domingos,
      habilitada: nuevaProgramacion.value.habilitada,
      forzarHorario: nuevaProgramacion.value.forzarHorario,
      solo: nuevaProgramacion.value.solo,
      pantallaNro: nuevaProgramacion.value.pantallaNro,
      tipoProgId: 1, // Tipo de programación por defecto
    }

    if (modoEdicion.value && programacionActual.value) {
      // Actualizar
      const id = programacionActual.value.idProgramacion || programacionActual.value.IdProgramacion
      await programacionesApi.update(id, programacionData)
      console.log('✅ Programación actualizada')
    } else {
      // Crear nueva
      await programacionesApi.create(programacionData)
      console.log('✅ Programación creada')
    }

    showModalProgramacion.value = false

    // Recargar datos
    await cargarDatos()
    if (grupoSeleccionado.value) {
      await seleccionarGrupo(grupoSeleccionado.value)
    }
  } catch (err) {
    console.error('❌ Error al guardar:', err)
    alert('Error al guardar la programación: ' + (err as Error).message)
  }
}

// Eliminar programación
const eliminarProgramacion = async (programacion: any) => {
  const nombre = programacion.nombre || programacion.Nombre || 'esta programación'

  if (!confirm(`¿Eliminar "${nombre}"?`)) {
    return
  }

  try {
    const id = programacion.idProgramacion || programacion.IdProgramacion
    await programacionesApi.delete(id)
    console.log('✅ Programación eliminada')

    // Recargar datos
    await cargarDatos()
    if (grupoSeleccionado.value) {
      await seleccionarGrupo(grupoSeleccionado.value)
    }
  } catch (err) {
    console.error('❌ Error al eliminar:', err)
    alert('Error al eliminar la programación')
  }
}

// Computed para lista de placas en el dropdown
const placasOptions = computed(() => {
  return placasDelGrupo.value.map((p) => ({
    label: p.placa || p.Placa || 'Sin nombre',
    value: p.idPlaca || p.IdPlaca,
  }))
})

// Computed para texto de días
const diasSemanaTexto = computed(() => {
  const dias = nuevaProgramacion.value.diasSemana
  const activos = []
  if (dias.lunes) activos.push('Lun')
  if (dias.martes) activos.push('Mar')
  if (dias.miercoles) activos.push('Mié')
  if (dias.jueves) activos.push('Jue')
  if (dias.viernes) activos.push('Vie')
  if (dias.sabados) activos.push('Sáb')
  if (dias.domingos) activos.push('Dom')
  return activos.join(', ')
})

// Obtener nombre de placa por ID
const obtenerNombrePlaca = (idPlaca: number) => {
  const placa = todasLasPlacas.value.find((p) => (p.idPlaca || p.IdPlaca) === idPlaca)
  return placa ? placa.placa || placa.Placa || 'Sin nombre' : 'Placa no encontrada'
}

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
                :optionLabel="(g) => g.grpNmb || g.GrpNmb"
                @change="seleccionarGrupo(grupoSeleccionado)"
                class="grupos-list"
                :filter="true"
                filterPlaceholder="Buscar grupo..."
              >
                <template #option="slotProps">
                  <div class="grupo-item">
                    <strong>{{ slotProps.option.grpNmb || slotProps.option.GrpNmb }}</strong>
                    <small>
                      {{ slotProps.option.form_Width || slotProps.option.Form_Width || 0 }}x{{
                        slotProps.option.form_Height || slotProps.option.Form_Height || 0
                      }}
                    </small>
                  </div>
                </template>
              </Listbox>
            </template>
          </Card>

          <!-- PLACAS DEL GRUPO -->
          <Card class="section-card">
            <template #title>
              <div class="card-title">
                <i class="pi pi-images"></i>
                <span>Placas Disponibles ({{ placasDelGrupo.length }})</span>
              </div>
            </template>
            <template #content>
              <div v-if="!grupoSeleccionado" class="empty-state">
                Selecciona un grupo para ver las placas disponibles
              </div>
              <div v-else-if="placasDelGrupo.length === 0" class="empty-state">
                No hay placas disponibles para este grupo
              </div>
              <div v-else class="placas-grid">
                <div
                  v-for="placa in placasDelGrupo.slice(0, 50)"
                  :key="placa.idPlaca || placa.IdPlaca"
                  class="placa-item"
                >
                  <i class="pi pi-file"></i>
                  <span class="placa-nombre">{{ placa.placa || placa.Placa || 'Sin nombre' }}</span>
                </div>
              </div>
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
                <span>Máquinas del Grupo ({{ maquinasDelGrupo.length }})</span>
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
                  :key="maq.maquinaNmb || maq.MaquinaNmb"
                  :label="maq.maquinaNmb || maq.MaquinaNmb"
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
                <span>Programaciones Activas ({{ programacionesDelGrupo.length }})</span>
              </div>
            </template>
            <template #content>
              <div v-if="!grupoSeleccionado" class="empty-state">
                Selecciona un grupo para ver sus programaciones
              </div>
              <div v-else-if="programacionesDelGrupo.length === 0" class="empty-state">
                No hay programaciones para este grupo
                <Button
                  label="Crear Primera Programación"
                  icon="pi pi-plus"
                  @click="abrirModalNuevaProgramacion"
                  severity="success"
                  style="margin-top: 1rem"
                />
              </div>
              <DataTable v-else :value="programacionesDelGrupo" size="small" stripedRows>
                <Column field="nombre" header="Nombre" sortable>
                  <template #body="slotProps">
                    {{ slotProps.data.nombre || slotProps.data.Nombre }}
                  </template>
                </Column>
                <Column header="Placa" sortable>
                  <template #body="slotProps">
                    {{ obtenerNombrePlaca(slotProps.data.idPlaca || slotProps.data.IdPlaca) }}
                  </template>
                </Column>
                <Column header="Horario" style="width: 150px">
                  <template #body="slotProps">
                    {{ slotProps.data.horaInicio || slotProps.data.HoraInicio }} -
                    {{ slotProps.data.horaFinal || slotProps.data.HoraFinal }}
                  </template>
                </Column>
                <Column header="Estado" style="width: 100px">
                  <template #body="slotProps">
                    <Chip
                      :label="
                        (slotProps.data.habilitada ?? slotProps.data.Habilitada)
                          ? 'Activa'
                          : 'Inactiva'
                      "
                      :class="
                        (slotProps.data.habilitada ?? slotProps.data.Habilitada)
                          ? 'chip-activa'
                          : 'chip-inactiva'
                      "
                    />
                  </template>
                </Column>
                <Column header="Acciones" style="width: 120px">
                  <template #body="slotProps">
                    <Button
                      icon="pi pi-pencil"
                      text
                      rounded
                      severity="info"
                      @click="editarProgramacion(slotProps.data)"
                      v-tooltip.top="'Editar'"
                    />
                    <Button
                      icon="pi pi-trash"
                      text
                      rounded
                      severity="danger"
                      @click="eliminarProgramacion(slotProps.data)"
                      v-tooltip.top="'Eliminar'"
                    />
                  </template>
                </Column>
              </DataTable>
            </template>
          </Card>
        </div>
      </div>
    </div>

    <!-- MODAL DE NUEVA/EDITAR PROGRAMACIÓN -->
    <Dialog
      v-model:visible="showModalProgramacion"
      modal
      :header="modoEdicion ? 'Editar Programación' : 'Nueva Programación'"
      :style="{ width: '700px' }"
      :closable="true"
    >
      <div class="modal-content">
        <!-- CONFIGURACIÓN BÁSICA -->
        <div class="form-section">
          <h3>General</h3>

          <div class="form-grid">
            <div class="field col-12">
              <label>Nombre de la Programación</label>
              <InputText v-model="nuevaProgramacion.nombre" style="width: 100%" />
            </div>

            <div class="field col-12">
              <label>Placa a Mostrar *</label>
              <Dropdown
                v-model="nuevaProgramacion.placaId"
                :options="placasOptions"
                optionLabel="label"
                optionValue="value"
                placeholder="Selecciona una placa"
                style="width: 100%"
                :filter="true"
              />
            </div>
          </div>
        </div>

        <!-- DURACIÓN -->
        <div class="form-section">
          <h3>Duración</h3>

          <div class="form-grid">
            <div class="field">
              <label>Fecha Inicio</label>
              <Calendar
                v-model="nuevaProgramacion.fechaInicio"
                dateFormat="dd/mm/yy"
                showIcon
                style="width: 100%"
              />
            </div>
            <div class="field">
              <label>Fecha Fin</label>
              <Calendar
                v-model="nuevaProgramacion.fechaFin"
                dateFormat="dd/mm/yy"
                showIcon
                style="width: 100%"
              />
            </div>
          </div>

          <div class="form-grid">
            <div class="field">
              <label>Hora Inicio</label>
              <InputMask v-model="nuevaProgramacion.horaInicio" mask="99:99" placeholder="00:00" />
            </div>
            <div class="field">
              <label>Hora Fin</label>
              <InputMask v-model="nuevaProgramacion.horaFin" mask="99:99" placeholder="23:59" />
            </div>
          </div>
        </div>

        <!-- PROGRAMACIÓN -->
        <div class="form-section">
          <h3>Programación</h3>

          <div class="radio-group">
            <div class="radio-item">
              <RadioButton
                v-model="nuevaProgramacion.tipoProgramacion"
                inputId="tipo-unica"
                value="Unica"
              />
              <label for="tipo-unica">Única</label>
            </div>
            <div class="radio-item">
              <RadioButton
                v-model="nuevaProgramacion.tipoProgramacion"
                inputId="tipo-semanal"
                value="Semanalmente"
              />
              <label for="tipo-semanal">Semanalmente</label>
            </div>
            <div class="radio-item">
              <RadioButton
                v-model="nuevaProgramacion.tipoProgramacion"
                inputId="tipo-mensual"
                value="Mensualmente"
              />
              <label for="tipo-mensual">Mensualmente</label>
            </div>
          </div>

          <!-- DÍAS DE LA SEMANA -->
          <div class="field" style="margin-top: 1rem">
            <label>Días de la Semana</label>
            <div class="dias-semana">
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.lunes"
                  :binary="true"
                  inputId="lun"
                />
                <label for="lun">Lun</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.martes"
                  :binary="true"
                  inputId="mar"
                />
                <label for="mar">Mar</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.miercoles"
                  :binary="true"
                  inputId="mie"
                />
                <label for="mie">Mié</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.jueves"
                  :binary="true"
                  inputId="jue"
                />
                <label for="jue">Jue</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.viernes"
                  :binary="true"
                  inputId="vie"
                />
                <label for="vie">Vie</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.sabados"
                  :binary="true"
                  inputId="sab"
                />
                <label for="sab">Sáb</label>
              </div>
              <div class="dia-check">
                <Checkbox
                  v-model="nuevaProgramacion.diasSemana.domingos"
                  :binary="true"
                  inputId="dom"
                />
                <label for="dom">Dom</label>
              </div>
            </div>
          </div>

          <!-- OPCIONES ADICIONALES -->
          <div class="field" style="margin-top: 1rem">
            <div class="checkbox-field">
              <Checkbox
                v-model="nuevaProgramacion.habilitada"
                :binary="true"
                inputId="habilitada"
              />
              <label for="habilitada">Habilitada</label>
            </div>
            <div class="checkbox-field">
              <Checkbox
                v-model="nuevaProgramacion.forzarHorario"
                :binary="true"
                inputId="forzarHorario"
              />
              <label for="forzarHorario">Forzar Horario</label>
            </div>
            <div class="checkbox-field">
              <Checkbox v-model="nuevaProgramacion.solo" :binary="true" inputId="solo" />
              <label for="solo">Ejecuta solo</label>
            </div>
          </div>

          <!-- PANTALLA -->
          <div class="field" style="margin-top: 1rem">
            <label>Número de Pantalla</label>
            <InputText
              v-model.number="nuevaProgramacion.pantallaNro"
              type="number"
              :min="1"
              style="width: 100px"
            />
          </div>
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" @click="showModalProgramacion = false" text />
        <Button
          :label="modoEdicion ? 'Actualizar' : 'Guardar'"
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
  transition: all 0.2s;
}

.placa-item:hover {
  background: #e9ecef;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.chip-activa {
  background: #d1fae5;
  color: #065f46;
}

.chip-inactiva {
  background: #fee2e2;
  color: #991b1b;
}

/* MODAL */
.modal-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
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
  font-size: 1rem;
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

.field.col-12 {
  grid-column: 1 / -1;
}

.radio-group {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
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
  margin-bottom: 0.5rem;
}
</style>
