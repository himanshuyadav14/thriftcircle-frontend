import api from './axios.config'

export const getAdminOrders = async (params) => {
  const { data } = await api.get('/admin/orders', { params })
  return data
}

export const getAdminStats = async () => {
  const { data } = await api.get('/admin/stats')
  return data.data ?? data
}
