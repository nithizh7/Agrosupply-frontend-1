import api from './axiosInstance'

export const getAllInventory        = ()    => api.get('/inventory')
export const getInventoryByWarehouse = (id) => api.get(`/inventory/warehouse/${id}`)
