// src/api/programaciones.ts
import { fetchApi } from './config'

export interface Programacion {
  idProgramacion?: number
  grpId: number
  idPlaca: number
  nombre?: string
  descripcion?: string
  tipoProgId?: number
  lunes_C?: boolean
  martes_C?: boolean
  miercoles_C?: boolean
  jueves_C?: boolean
  viernes_C?: boolean
  sabados_C?: boolean
  domingos_C?: boolean
  diaDelMes_D?: number
  minutos_E?: number
  fechaInicio?: Date | string
  fechaFinal?: Date | string
  horaInicio?: string
  horaFinal?: string
  ultimaEjecucion?: Date | string
  proximaEjecucion?: Date | string
  habilitada?: boolean
  forzarHorario?: boolean
  solo?: boolean
  pantallaNro?: number

  // Alias para compatibilidad
  prgId?: number
  prgNmb?: string
  prgDesc?: string
}

export const programacionesApi = {
  /**
   * Obtener todas las programaciones
   */
  async getAll(): Promise<Programacion[]> {
    return fetchApi<Programacion[]>('/programaciones')
  },

  /**
   * Obtener programación por ID
   */
  async getById(id: number): Promise<Programacion> {
    return fetchApi<Programacion>(`/programaciones/${id}`)
  },

  /**
   * Obtener programación completa (con detalles de grupo, placa, tipo)
   */
  async getCompleta(id: number): Promise<any> {
    return fetchApi<any>(`/programaciones/${id}/completa`)
  },

  /**
   * Obtener programaciones de un grupo
   */
  async getByGrupo(grupoId: number): Promise<Programacion[]> {
    return fetchApi<Programacion[]>(`/programaciones/grupo/${grupoId}`)
  },

  /**
   * Obtener programaciones de una placa
   */
  async getByPlaca(placaId: number): Promise<Programacion[]> {
    return fetchApi<Programacion[]>(`/programaciones/placa/${placaId}`)
  },

  /**
   * Obtener programaciones activas
   */
  async getActivas(): Promise<Programacion[]> {
    return fetchApi<Programacion[]>('/programaciones/activas')
  },

  /**
   * Crear nueva programación
   */
  async create(
    programacion: Omit<Programacion, 'idProgramacion' | 'prgId'>,
  ): Promise<Programacion> {
    return fetchApi<Programacion>('/programaciones', {
      method: 'POST',
      body: JSON.stringify(programacion),
    })
  },

  /**
   * Actualizar programación
   */
  async update(id: number, programacion: Partial<Programacion>): Promise<Programacion> {
    return fetchApi<Programacion>(`/programaciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(programacion),
    })
  },

  /**
   * Eliminar programación
   */
  async delete(id: number): Promise<void> {
    return fetchApi<void>(`/programaciones/${id}`, {
      method: 'DELETE',
    })
  },
}
