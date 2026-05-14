import api from './axiosInstance'

export const getSuppliers   = ()            => api.get('/suppliers')
export const createSupplier = (data)        => api.post('/suppliers', data)
export const updateStatus   = (id, status)  => api.patch(`/suppliers/${id}/status?status=${status}`)
