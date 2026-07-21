import axios from 'axios'

const API_URL = 'http://localhost:5500/api' // Let's use 5050 as fallback or let it match our config
// We can use window.location.hostname to dynamically resolve to localhost if needed, or stick to port 5050
const baseURL = 'http://localhost:5050/api'

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Attach Authorization Bearer token if it exists in local storage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
