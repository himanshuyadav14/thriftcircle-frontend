import api from './axios.config'

export const getUserByUsername = async (username) => {
  const { data } = await api.get(`/users/${username}`)
  return data
}

export const updateProfile = async (payload) => {
  const { data } = await api.put('/users/profile', payload)
  return data
}

export const updateProfileMultipart = async (formData) => {
  const { data } = await api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const getMyListings = async (params) => {
  const { data } = await api.get('/listings/my/listings', { params })
  return data
}
