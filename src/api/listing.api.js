import api from './axios.config'

/** Public category list — `id`, `name`, `slug` for creates / filters */
export const getCategories = async () => {
  const { data } = await api.get('/categories')
  return data
}

export const getListings = async (params) => {
  const { data } = await api.get('/listings', { params })
  return data
}

export const getFeaturedListings = async (params = {}) => {
  // Backend doesn't expose /listings/featured; feed is already boosted-first.
  const { data } = await api.get('/listings', {
    params: { page: 1, limit: 8, ...params },
  })
  return data
}

export const getListingById = async (id) => {
  const { data } = await api.get(`/listings/${id}`)
  return data
}

export const getSimilarListings = async (id) => {
  const { data } = await api.get(`/listings/${id}/similar`)
  return data
}

export const createListing = async (payload) => {
  const { data } = await api.post('/listings', payload)
  return data
}

export const createListingMultipart = async (formData) => {
  const { data } = await api.post('/listings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const updateListing = async (id, payload) => {
  const { data } = await api.put(`/listings/${id}`, payload)
  return data
}

export const updateListingMultipart = async (id, formData) => {
  const { data } = await api.put(`/listings/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export const deleteListing = async (id) => {
  const { data } = await api.delete(`/listings/${id}`)
  return data
}

export const boostListing = async (id, payload) => {
  const { data } = await api.post(`/listings/${id}/boost`, payload)
  return data
}

