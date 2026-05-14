import { useState, useEffect } from 'react'
import { getAllRequests, getRequestsByFarmer, cancelRequest } from '../api/requestApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function RequestsPage() {
  const { user }  = useAuth()
  const isFarmer  = user?.role === 'FARMER'

  const [requests, setRequests] = useState([])
  const [loading, setLoading]   = useState(true)

  const load = () => {
    setLoading(true)
    const fn = isFarmer ? () => getRequestsByFarmer(user.id) : getAllRequests
    fn().then(r => setRequests(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleCancel = async id => {
    if (!confirm('Cancel this request?')) return
    try { await cancelRequest(id); load() }
    catch (e) { alert(e.response?.data?.message || 'Failed') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">{isFarmer ? 'My Requests' : 'Farmer Requests'}</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['ID', 'Farmer', 'Warehouse', 'Agent', 'Status', 'Date', 'Actions']}>
            {!requests.length ? <EmptyRow cols={7} /> : requests.map(r => (
              <TR key={r.id}>
                <TD mono>#{r.id}</TD>
                <TD><span className="font-medium text-gray-900">{r.farmerName}</span></TD>
                <TD>{r.warehouseName || '—'}</TD>
                <TD>{r.deliveryAgentName || '—'}</TD>
                <TD><StatusBadge status={r.status} /></TD>
                <TD>{r.requestedAt ? new Date(r.requestedAt).toLocaleDateString() : '—'}</TD>
                <td className="px-4 py-3">
                  {r.status === 'SCHEDULED' && (
                    <button onClick={() => handleCancel(r.id)}
                      className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                      Cancel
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
