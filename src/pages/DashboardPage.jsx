import { useState, useEffect } from 'react'
import { getUsers } from '../api/userApi'
import { getWarehouses } from '../api/warehouseApi'
import { getAllRequests } from '../api/requestApi'
import { getAllInvoices } from '../api/invoiceApi'
import LoadingSpinner from '../components/LoadingSpinner'

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
      <div>
        <p className="text-3xl font-bold text-gray-900">{value ?? '—'}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [stats, setStats]   = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([getUsers(), getWarehouses(), getAllRequests(), getAllInvoices()])
      .then(([u, w, r, i]) => setStats({
        totalUsers:       u.value?.data?.length,
        activeWarehouses: w.value?.data?.filter(x => x.status === 'ACTIVE').length,
        pendingRequests:  r.value?.data?.filter(x => x.status === 'SCHEDULED').length,
        unpaidInvoices:   i.value?.data?.filter(x => x.status === 'UNPAID').length,
      }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard icon="👥" label="Total Users"       value={stats.totalUsers}       color="bg-blue-50" />
        <StatCard icon="🏢" label="Active Warehouses" value={stats.activeWarehouses} color="bg-green-50" />
        <StatCard icon="📝" label="Pending Requests"  value={stats.pendingRequests}  color="bg-orange-50" />
        <StatCard icon="💰" label="Unpaid Invoices"   value={stats.unpaidInvoices}   color="bg-red-50" />
      </div>
    </div>
  )
}
