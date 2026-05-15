import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister, logout as apiLogout, getProfile, updateProfile, getUsage, changePassword } from '../api/auth'
import { getPlans, getCurrent as getCurrentPlan } from '../api/subscription'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref<any>(null)
  const usage = ref<any>(null)
  const plans = ref<any[]>([])
  const currentPlan = ref<any>(null)

  const isLoggedIn = computed(() => !!token.value)

  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const clearToken = () => {
    token.value = ''
    localStorage.removeItem('token')
    user.value = null
    usage.value = null
  }

  const login = async (email: string, password: string) => {
    const res = await apiLogin(email, password)
    setToken(res.token)
    user.value = res.user
    return res
  }

  const register = async (email: string, password: string, nickname: string) => {
    const res = await apiRegister(email, password, nickname)
    setToken(res.token)
    user.value = res.user
    return res
  }

  const logout = async () => {
    await apiLogout()
    clearToken()
  }

  const fetchProfile = async () => {
    const res = await getProfile()
    user.value = res.user
    usage.value = res.usage
  }

  const updateUserProfile = async (data: any) => {
    const res = await updateProfile(data)
    user.value = res.user
    return res
  }

  const fetchUsage = async () => {
    usage.value = await getUsage()
    return usage.value
  }

  const fetchPlans = async () => {
    plans.value = await getPlans()
    return plans.value
  }

  const fetchCurrentPlan = async () => {
    currentPlan.value = await getCurrentPlan()
    return currentPlan.value
  }

  const updatePassword = async (oldPassword: string, newPassword: string) => {
    return await changePassword(oldPassword, newPassword)
  }

  return {
    token,
    user,
    usage,
    plans,
    currentPlan,
    isLoggedIn,
    setToken,
    clearToken,
    login,
    register,
    logout,
    fetchProfile,
    updateUserProfile,
    fetchUsage,
    fetchPlans,
    fetchCurrentPlan,
    updatePassword
  }
})
