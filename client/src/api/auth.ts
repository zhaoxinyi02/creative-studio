import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const login = async (email: string, password: string) => {
  const { data } = await api.post('/auth/login', { email, password })
  return data.data
}

export const register = async (email: string, password: string, nickname: string) => {
  const { data } = await api.post('/auth/register', { email, password, nickname })
  return data.data
}

export const logout = async () => {
  await api.post('/auth/logout')
}

export const getProfile = async () => {
  const { data } = await api.get('/user/profile')
  return data.data
}

export const updateProfile = async (profileData: any) => {
  const { data } = await api.put('/user/profile', profileData)
  return data.data
}

export const getUsage = async () => {
  const { data } = await api.get('/user/usage')
  return data.data
}

export const changePassword = async (oldPassword: string, newPassword: string) => {
  const { data } = await api.put('/user/password', { oldPassword, newPassword })
  return data.data
}

export default api
