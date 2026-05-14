import api from './axiosInstance'

export const getAllRequests      = ()          => api.get('/requests')
export const getRequestsByFarmer = (farmerId)  => api.get(`/requests/farmer/${farmerId}`)
export const createRequest       = (data)      => api.post('/requests', data)
export const cancelRequest       = (id)        => api.post(`/requests/${id}/cancel`)
