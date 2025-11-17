// src/api/placas.ts
import { fetchApi } from './config'

export interface Placa {
  idPlaca?: number
  placa?: string
  tipo?: string
  desde?: Date | string
  hasta?: Date | string
  ruta?: string
  esPlaca?: boolean
  intervalo?: number
  activo?: boolean

  // Alias para compatibilidad
  plcId?: number
  plcNmb?: string
  plcTp?: string
  plcFcDsd?: Date | string
  plcFcHst?: Date | string
  plcPath?: string
  plcEsPlc?: boolean
  plcIntvl?: number
  plcActv?: boolean
}

export const placasApi = {
  /**
   * Obtener todas las placas
   */
  async getAll(): Promise<Placa[]> {
    return fetchApi<Placa[]>('/placas')
  },

  /**
   * Obtener placa por ID
   */
  async getById(id: number): Promise<Placa> {
    return fetchApi<Placa>(`/placas/${id}`)
  },

  /**
   * Crear nueva placa
   */
  async create(placa: Omit<Placa, 'idPlaca' | 'plcId'>): Promise<Placa> {
    return fetchApi<Placa>('/placas', {
      method: 'POST',
      body: JSON.stringify(placa),
    })
  },

  /**
   * Actualizar placa
   */
  async update(id: number, placa: Partial<Placa>): Promise<Placa> {
    return fetchApi<Placa>(`/placas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(placa),
    })
  },

  /**
   * Eliminar placa
   */
  async delete(id: number): Promise<void> {
    return fetchApi<void>(`/placas/${id}`, {
      method: 'DELETE',
    })
  },

  /**
   * Obtener placas activas
   */
  async getActivas(): Promise<Placa[]> {
    return fetchApi<Placa[]>('/placas/activas')
  },

  /**
   * Obtener placas vigentes para una fecha
   */
  async getVigentes(fecha?: Date): Promise<Placa[]> {
    const params = fecha ? `?fecha=${fecha.toISOString()}` : ''
    return fetchApi<Placa[]>(`/placas/vigentes${params}`)
  },
}
