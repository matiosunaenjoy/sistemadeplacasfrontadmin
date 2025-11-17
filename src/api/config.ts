// src/api/config.ts
// ⚠️ IMPORTANTE: Ajusta el puerto según donde corra tu backend
export const API_BASE_URL = 'http://localhost:5229/api'

// Si tu backend corre en otro puerto o IP, cámbialo aquí:
// export const API_BASE_URL = 'http://localhost:5000/api'
// export const API_BASE_URL = 'http://10.190.20.230:5229/api'

export interface ApiResponse<T> {
  success: boolean
  data: T
  count?: number
  message?: string
}

/**
 * Helper para hacer peticiones HTTP con manejo de errores
 */
export async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  console.log(`🔍 Llamando a: ${url}`)

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`❌ Error HTTP ${response.status}:`, errorText)
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result = await response.json()

    console.log(`✅ Respuesta recibida:`, result)

    // Tu API devuelve: { success: true, data: [...], count: X }
    // Extraemos solo el data
    if (result.data !== undefined) {
      return result.data as T
    }

    return result as T
  } catch (error) {
    console.error('❌ Error en fetchApi:', error)
    throw error
  }
}
