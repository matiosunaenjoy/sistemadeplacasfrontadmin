import axios from 'axios'

const apiClient = axios.create({
  baseURL: 'https://localhost:7165', // ⬅️ URL de tu API
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para manejar errores globalmente
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  },
)

export default apiClient
