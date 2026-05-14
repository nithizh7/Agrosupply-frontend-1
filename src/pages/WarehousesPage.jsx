import { useState, useEffect } from 'react'
import { getWarehouses, createWarehouse, assignOperator } from '../api/warehouseApi'
import { getUsers } from '../api/userApi'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function WarehousesPage() {
  const { user } = useAuth()
  const isAdmin  = user?.role === 'ADMIN'

  const [warehouses, setWarehouses] = useState([])
  const [users, setUsers]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showAssign, setShowAssign] = useState(false)
  const [selected, setSelected]     = useState(null)
  const [operatorId, setOperatorId] = useState('')
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')
  const [form, setForm]             = useState({ name: '', location: '', maxCapacityKg: '', maxCapacityLitre: '', maxCapacityPiece: '' })

  const load = () => {
    setLoading(true)
    Promise.all([getWarehouses(), getUsers()])
      .then(([w, u]) => { setWarehouses(w.data); setUsers(u.data) })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const whOps = users.filter(u => u.role === 'WAREHOUSE' && u.status === 'ACTIVE')

  const handleCreate = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await createWarehouse({ ...form, maxCapacityKg: parseFloat(form.maxCapacityKg), maxCapacityLitre: parseFloat(form.maxCapacityLitre), maxCapacityPiece: parseFloat(form.maxCapacityPiece) })
      setShowCreate(false); load()
    } catch (err) { setError(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleAssign = async e => {
    e.preventDefault(); setSaving(true)
    const op = whOps.find(u => String(u.id) === String(operatorId))
    try { await assignOperator(selected.id, op.id, op.name); setShowAssign(false); load() }
    catch (err) { alert(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Warehouses</h1>
        {isAdmin && (
          <button onClick={() => { setForm({ name: '', location: '', maxCapacityKg: '', maxCapacityLitre: '', maxCapacityPiece: '' }); setError(''); setShowCreate(true) }}
            className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium">
            + Add Warehouse
          </button>
        )}
      </div>

      {!warehouses.length ? (
        <p className="text-center text-gray-400 py-12">No warehouses found</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {warehouses.map(w => (
            <div key={w.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{w.name}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">📍 {w.location}</p>
                </div>
                <StatusBadge status={w.status} />
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4 text-center text-xs">
                {[['kg', w.maxCapacityKg], ['Litre', w.maxCapacityLitre], ['Pcs', w.maxCapacityPiece]].map(([lbl, val]) => (
                  <div key={lbl} className="bg-gray-50 rounded-lg py-2">
                    <p className="font-semibold text-gray-800">{Number(val)?.toLocaleString()}</p>
                    <p className="text-gray-500">{lbl}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">{w.operatorName ? `👤 ${w.operatorName}` : 'No operator'}</p>
                {isAdmin && (
                  <button onClick={() => { setSelected(w); setOperatorId(''); setShowAssign(true) }}
                    className="border border-gray-300 hover:bg-gray-50 rounded-lg px-3 py-1.5 text-xs font-medium">
                    Assign Operator
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <Modal title="Add Warehouse" onClose={() => setShowCreate(false)}>
          {error && <div className="mb-3 px-3 py-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            {[['Name', 'name', 'text'], ['Location', 'location', 'text']].map(([lbl, key, type]) => (
              <div key={key}>
                <label className="block text-sm text-gray-600 mb-1">{lbl} *</label>
                <input type={type} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required />
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3">
              {[['Max kg', 'maxCapacityKg'], ['Max L', 'maxCapacityLitre'], ['Max pcs', 'maxCapacityPiece']].map(([lbl, key]) => (
                <div key={key}>
                  <label className="block text-sm text-gray-600 mb-1">{lbl} *</label>
                  <input type="number" min="0.1" step="0.1" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Creating…' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showAssign && (
        <Modal title={`Assign Operator — ${selected?.name}`} onClose={() => setShowAssign(false)}>
          <form onSubmit={handleAssign} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Select Operator *</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={operatorId} onChange={e => setOperatorId(e.target.value)} required>
                <option value="">Choose…</option>
                {whOps.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAssign(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Assigning…' : 'Assign'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
