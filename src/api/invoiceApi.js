import api from './axiosInstance'

export const getAllInvoices      = ()          => api.get('/invoices')
export const getInvoicesByFarmer = (farmerId)  => api.get(`/invoices/farmer/${farmerId}`)
export const payInvoice          = (id, data)  => api.patch(`/invoices/${id}/pay`, data)
