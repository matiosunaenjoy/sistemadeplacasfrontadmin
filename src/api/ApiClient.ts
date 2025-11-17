import axios from 'axios'

// Configuración base de Axios
const apiClient = axios.create({
  baseURL: 'https://localhost:7165', // Tu servidor backend
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos
})

// Interceptor para requests (opcional, para agregar tokens, etc.)
apiClient.interceptors.request.use(
  (config) => {
    // Aquí podrías agregar un token de autenticación si lo necesitas
    // config.headers.Authorization = `Bearer ${token}`
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`)
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Interceptor para responses (manejo global de errores)
apiClient.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.config.url} - Status: ${response.status}`)
    return response
  },
  (error) => {
    console.error(`❌ Error en API:`, error.response?.data || error.message)

    // Manejo global de errores
    if (error.response) {
      // El servidor respondió con un código de error
      switch (error.response.status) {
        case 401:
          console.error('No autorizado')
          // Redirigir al login si tienes autenticación
          break
        case 404:
          console.error('Recurso no encontrado')
          break
        case 500:
          console.error('Error interno del servidor')
          break
      }
    } else if (error.request) {
      // La petición se hizo pero no hubo respuesta
      console.error('No hay respuesta del servidor')
    } else {
      // Algo pasó al configurar la petición
      console.error('Error al configurar la petición')
    }

    return Promise.reject(error)
  },
)

export default apiClient
