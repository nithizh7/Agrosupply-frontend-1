import api from './axiosInstance'

export const getAllDeliveries     = ()         => api.get('/deliveries')
export const getDeliveriesByAgent = (agentId)  => api.get(`/deliveries/agent/${agentId}`)
export const completeDelivery     = (id)       => api.patch(`/deliveries/${id}/complete`)
