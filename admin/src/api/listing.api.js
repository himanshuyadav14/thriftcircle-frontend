import api from './axios.config'

export const getModerationQueue = async (params = {}) => {
  const { data } = await api.get('/moderation/queue', { params })
  return data
}

export const getListingById = async (id) => {
  const { data } = await api.get(`/listings/${id}`)
  const body = data?.data !== undefined ? data.data : data
  return body?.listing ?? body
}

export const approveListingAdmin = async (id) => {
  const { data } = await api.post(`/moderation/${id}/approve`)
  return data
}

export const rejectListingAdmin = async (id, body) => {
  const { data } = await api.post(`/moderation/${id}/reject`, body)
  return data
}
