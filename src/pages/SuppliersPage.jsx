import { useState, useEffect } from 'react'
import { getSuppliers, createSupplier, updateStatus } from '../api/supplierApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function SuppliersPage() {
  const { user } = useAuth()
  const isAdmin  = user?.role === 'ADMIN'

  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm]           = useState({ name: '', contactInfo: '' })
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const load = () => {
    setLoading(true)
    getSuppliers().then(r => setSuppliers(r.data)).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleCreate = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try { await createSupplier(form); setShowModal(false); setForm({ name: '', contactInfo: '' }); load() }
    catch (err) { setError(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleToggle = async s => {
    const next = s.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try { await updateStatus(s.id, next); load() }
    catch (e) { alert(e.response?.data?.message || 'Failed') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
        {isAdmin && (
          <button onClick={() => setShowModal(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium">
            + Add Supplier
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['Name', 'Contact Info', 'Status', 'Action']}>
            {!suppliers.length ? <EmptyRow cols={4} /> : suppliers.map(s => (
              <TR key={s.id}>
                <TD><span className="font-medium text-gray-900">{s.name}</span></TD>
                <TD>{s.contactInfo || '—'}</TD>
                <TD><StatusBadge status={s.status} /></TD>
                <td className="px-4 py-3">
                  {isAdmin && (
                    <button onClick={() => handleToggle(s)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${s.status === 'ACTIVE' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-700 hover:bg-green-100'}`}>
                      {s.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </TR>
            ))}
          </Table>
        )}
      </div>

      {showModal && (
        <Modal title="Add Supplier" onClose={() => setShowModal(false)}>
          {error && <div className="mb-3 px-3 py-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Name *</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Contact Info *</label>
              <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.contactInfo} onChange={e => setForm({ ...form, contactInfo: e.target.value })} required />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Saving…' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
