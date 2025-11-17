// src/api/maquinas.ts
import { fetchApi } from './config'

export interface Maquina {
  maquinaNmb: string
  esKiosco?: boolean
  volumen?: number
  grpId?: number
}

export const maquinasApi = {
  /**
   * Obtener todas las máquinas
   */
  async getAll(): Promise<Maquina[]> {
    return fetchApi<Maquina[]>('/maquinas')
  },

  /**
   * Obtener máquina por ID
   */
  async getById(id: string): Promise<Maquina> {
    return fetchApi<Maquina>(`/maquinas/${id}`)
  },

  /**
   * Crear nueva máquina
   */
  async create(maquina: Maquina): Promise<Maquina> {
    return fetchApi<Maquina>('/maquinas', {
      method: 'POST',
      body: JSON.stringify(maquina),
    })
  },

  /**
   * Actualizar máquina
   */
  async update(id: string, maquina: Partial<Maquina>): Promise<Maquina> {
    return fetchApi<Maquina>(`/maquinas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(maquina),
    })
  },

  /**
   * Eliminar máquina
   */
  async delete(id: string): Promise<void> {
    return fetchApi<void>(`/maquinas/${id}`, {
      method: 'DELETE',
    })
  },
}
