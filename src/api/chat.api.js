import api from './axios.config'

export const getChatRooms = async () => {
  const { data } = await api.get('/chat/rooms')
  return data
}

export const getRoomMessages = async (roomId, params) => {
  const { data } = await api.get(`/chat/rooms/${roomId}/messages`, { params })
  return data
}

export const sendMessage = async (payload) => {
  const { data } = await api.post('/chat/messages', payload)
  return data
}
