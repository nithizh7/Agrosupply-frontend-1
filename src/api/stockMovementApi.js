import api from './axiosInstance'

export const getMovements    = ()     => api.get('/stock-movements')
export const requestTransfer = (data) => api.post('/stock-movements/transfer', data)
export const approveTransfer = (id)   => api.patch(`/stock-movements/${id}/approve`)
export const rejectTransfer  = (id)   => api.patch(`/stock-movements/${id}/reject`)
