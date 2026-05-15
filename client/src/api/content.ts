import api from './auth'

export const generateContent = async (params: {
  type: string
  platform: string
  input: string
}) => {
  const { data } = await api.post('/content/generate', params)
  return data.data
}

export const getHistory = async (page = 1, pageSize = 10) => {
  const { data } = await api.get('/content/history', { params: { page, pageSize } })
  return data.data
}

export const getContentById = async (id: string) => {
  const { data } = await api.get(`/content/${id}`)
  return data.data
}

export const deleteContent = async (id: string) => {
  await api.delete(`/content/${id}`)
}
