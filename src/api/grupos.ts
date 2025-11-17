// src/api/grupos.ts
import { fetchApi } from './config'

export interface Grupo {
  grpId: number
  grpNmb: string
  actualizaCada?: number
  form_Width?: number
  form_Height?: number
  servicio?: string
  dirOrigen?: string
  agrupacionId?: number
}

export const gruposApi = {
  /**
   * Obtener todos los grupos
   */
  async getAll(): Promise<Grupo[]> {
    return fetchApi<Grupo[]>('/grupos')
  },

  /**
   * Obtener grupo por ID
   */
  async getById(id: number): Promise<Grupo> {
    return fetchApi<Grupo>(`/grupos/${id}`)
  },

  /**
   * Crear nuevo grupo
   */
  async create(grupo: Omit<Grupo, 'grpId'>): Promise<Grupo> {
    return fetchApi<Grupo>('/grupos', {
      method: 'POST',
      body: JSON.stringify(grupo),
    })
  },

  /**
   * Actualizar grupo
   */
  async update(id: number, grupo: Partial<Grupo>): Promise<Grupo> {
    return fetchApi<Grupo>(`/grupos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(grupo),
    })
  },

  /**
   * Eliminar grupo
   */
  async delete(id: number): Promise<void> {
    return fetchApi<void>(`/grupos/${id}`, {
      method: 'DELETE',
    })
  },

  /**
   * Obtener máquinas de un grupo
   */
  async getMaquinas(id: number): Promise<any[]> {
    return fetchApi<any[]>(`/grupos/${id}/maquinas`)
  },

  /**
   * Obtener placas de un grupo
   */
  async getPlacas(id: number): Promise<any[]> {
    return fetchApi<any[]>(`/grupos/${id}/placas`)
  },

  /**
   * Asignar máquina a grupo
   */
  async addMaquina(grupoId: number, maquinaId: string): Promise<void> {
    return fetchApi<void>(`/grupos/${grupoId}/maquinas/${maquinaId}`, {
      method: 'POST',
    })
  },

  /**
   * Remover máquina de grupo
   */
  async removeMaquina(grupoId: number, maquinaId: string): Promise<void> {
    return fetchApi<void>(`/grupos/${grupoId}/maquinas/${maquinaId}`, {
      method: 'DELETE',
    })
  },

  async addPlaca(grupoId: number, placaId: number): Promise<void> {
    return fetchApi<void>(`/grupos/${grupoId}/placas/${placaId}`, {
      method: 'POST',
    })
  },

  async removePlaca(grupoId: number, placaId: number): Promise<void> {
    return fetchApi<void>(`/grupos/${grupoId}/placas/${placaId}`, {
      method: 'DELETE',
    })
  },
}
