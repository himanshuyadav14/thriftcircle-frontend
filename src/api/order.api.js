import api from './axios.config'

/** All orders where current user is buyer or seller (backend GET /orders). */
export const getMyOrders = async () => {
  const { data } = await api.get('/orders')
  return data
}

export const getOrderById = async (id) => {
  const { data } = await api.get(`/orders/${id}`)
  return data?.data?.order ?? data?.order ?? data
}

export const createOrder = async (payload) => {
  const { data } = await api.post('/orders', payload)
  return data
}

export const verifyPayment = async (payload) => {
  const { data } = await api.post('/orders/verify-payment', payload)
  return data
}

export const confirmDelivery = async (orderId) => {
  const { data } = await api.post(`/orders/${orderId}/confirm-delivery`)
  return data
}

export const requestReturn = async (orderId, body) => {
  const { data } = await api.post(`/orders/${orderId}/return`, body)
  return data
}

