import api from './axiosInstance'

export const getUsers     = ()            => api.get('/users')
export const getUserById  = (id)          => api.get(`/users/${id}`)
export const updateStatus = (id, status)  => api.patch(`/users/${id}/status?status=${status}`)
