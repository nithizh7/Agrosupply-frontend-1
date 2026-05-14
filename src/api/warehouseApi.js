import api from './axiosInstance'

export const getWarehouses   = ()                                 => api.get('/warehouses')
export const createWarehouse = (data)                             => api.post('/warehouses', data)
export const assignOperator  = (id, operatorId, operatorName)     => api.patch(`/warehouses/${id}/assign-operator?operatorId=${operatorId}&operatorName=${encodeURIComponent(operatorName)}`)
export const updateStatus    = (id, status)                       => api.patch(`/warehouses/${id}/status?status=${status}`)
