import api from './auth'

export const getPlans = async () => {
  const { data } = await api.get('/subscription/plans')
  return data.data
}

export const getCurrent = async () => {
  const { data } = await api.get('/subscription/current')
  return data.data
}

export const createSubscription = async (planId: string, paymentMethod: string) => {
  const { data } = await api.post('/subscription/create', { planId, paymentMethod })
  return data.data
}

export const cancelSubscription = async () => {
  const { data } = await api.post('/subscription/cancel')
  return data.data
}
