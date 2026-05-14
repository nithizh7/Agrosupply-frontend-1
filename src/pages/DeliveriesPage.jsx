import { useState, useEffect } from 'react'
import { getAllDeliveries, getDeliveriesByAgent, completeDelivery } from '../api/deliveryApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function DeliveriesPage() {
  const { user }    = useAuth()
  const isDelivery  = user?.role === 'DELIVERY'

  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading]       = useState(true)

  const load = () => {
    setLoading(true)
    const fn = isDelivery ? () => getDeliveriesByAgent(user.id) : getAllDeliveries
    fn().then(r => setDeliveries(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleComplete = async id => {
    if (!confirm('Mark this delivery as completed?')) return
    try { await completeDelivery(id); load() }
    catch (e) { alert(e.response?.data?.message || 'Failed') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isDelivery ? 'My Deliveries' : 'Deliveries'}</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['ID', 'Farmer', 'Warehouse', 'Agent', 'Status', 'Delivered At', 'Action']}>
            {!deliveries.length ? <EmptyRow cols={7} /> : deliveries.map(d => (
              <TR key={d.id}>
                <TD mono>#{d.id}</TD>
                <TD><span className="font-medium text-gray-900">{d.farmerName}</span></TD>
                <TD>{d.warehouseName}</TD>
                <TD>{d.deliveryAgentName}</TD>
                <TD><StatusBadge status={d.status} /></TD>
                <TD>{d.deliveredAt ? new Date(d.deliveredAt).toLocaleString() : '—'}</TD>
                <td className="px-4 py-3">
                  {d.status === 'IN_PROGRESS' && (
                    <button onClick={() => handleComplete(d.id)}
                      className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                      ✓ Mark Complete
                    </button>
                  )}
                </td>
              </TR>
            ))}
          </Table>
        )}
      </div>
    </div>
  )
}
