import api from './axiosInstance'

export const getSupplierOrders = ()                    => api.get('/supplier-orders')
export const createOrder       = (data)                => api.post('/supplier-orders', data)
export const markDelivered     = (id, warehouseId)     => api.patch(`/supplier-orders/${id}/deliver?warehouseId=${warehouseId}`)
export const cancelOrder       = (id)                  => api.patch(`/supplier-orders/${id}/cancel`)
