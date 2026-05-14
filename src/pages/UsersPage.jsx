import { useState, useEffect } from 'react'
import { getUsers, updateStatus } from '../api/userApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'

export default function UsersPage() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  const load = () => {
    setLoading(true)
    getUsers().then(r => setUsers(r.data)).catch(() => setError('Failed to load users')).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleStatus = async (user, status) => {
    try { await updateStatus(user.id, status); load() }
    catch (e) { alert(e.response?.data?.message || 'Action failed') }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Users</h1>
      {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['Name', 'Email', 'Role', 'Status', 'Action']}>
            {!users.length ? <EmptyRow cols={5} /> : users.map(u => (
              <TR key={u.id}>
                <TD><span className="font-medium text-gray-900">{u.name}</span></TD>
                <TD>{u.email}</TD>
                <TD><span className="text-xs bg-gray-100 text-gray-600 rounded-full px-2.5 py-0.5 font-medium">{u.role}</span></TD>
                <TD><StatusBadge status={u.status} /></TD>
                <td className="px-4 py-3 flex gap-2">
                  {u.status === 'PENDING' && (
                    <button onClick={() => handleStatus(u, 'ACTIVE')}
                      className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                      Approve
                    </button>
                  )}
                  {u.status === 'ACTIVE' && u.role !== 'ADMIN' && (
                    <button onClick={() => handleStatus(u, 'INACTIVE')}
                      className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                      Deactivate
                    </button>
                  )}
                  {u.status === 'INACTIVE' && (
                    <button onClick={() => handleStatus(u, 'ACTIVE')}
                      className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                      Activate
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
