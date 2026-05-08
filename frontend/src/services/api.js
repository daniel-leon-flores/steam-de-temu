import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getVideojuegos = () => api.get('/videojuegos/')
export const createVideojuego = (data) => api.post('/videojuegos/', data)
export const updateVideojuego = (id, data) => api.put(`/videojuegos/${id}/`, data)
export const deleteVideojuego = (id) => api.delete(`/videojuegos/${id}/`)

export default api
