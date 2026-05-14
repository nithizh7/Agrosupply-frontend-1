import { useState, useEffect } from 'react'
import { getMovements, requestTransfer, approveTransfer, rejectTransfer } from '../api/stockMovementApi'
import { getWarehouses } from '../api/warehouseApi'
import { getAllInventory } from '../api/inventoryApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'

export default function StockMovementsPage() {
  const [movements, setMovements]   = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [inventory, setInventory]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')
  const [form, setForm]             = useState({ fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '' })

  const load = () => {
    setLoading(true)
    Promise.all([getMovements(), getWarehouses(), getAllInventory()])
      .then(([m, w, inv]) => { setMovements(m.data); setWarehouses(w.data); setInventory(inv.data) })
      .finally(() => setLoading(false))
  }
  useEffect(load, [])

  const products = [...new Map(inventory.map(i => [i.productId, { id: i.productId, name: i.productName }])).values()]

  const handleTransfer = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await requestTransfer({ fromWarehouseId: parseInt(form.fromWarehouseId), toWarehouseId: parseInt(form.toWarehouseId), productId: parseInt(form.productId), quantity: parseFloat(form.quantity) })
      setShowModal(false); load()
    } catch (err) { setError(err.response?.data?.message || 'Transfer failed') }
    finally { setSaving(false) }
  }

  const handleAction = async (id, action) => {
    try { if (action === 'approve') await approveTransfer(id); else await rejectTransfer(id); load() }
    catch (e) { alert(e.response?.data?.message || 'Failed') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Stock Movements</h1>
        <button onClick={() => { setForm({ fromWarehouseId: '', toWarehouseId: '', productId: '', quantity: '' }); setError(''); setShowModal(true) }}
          className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium">
          + Request Transfer
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['From', 'To', 'Product', 'Qty', 'Status', 'Date', 'Actions']}>
            {!movements.length ? <EmptyRow cols={7} /> : movements.map(m => (
              <TR key={m.id}>
                <TD>{m.fromWarehouseName}</TD>
                <TD>{m.toWarehouseName}</TD>
                <TD><span className="font-medium text-gray-900">{m.productName}</span></TD>
                <TD>{m.quantity}</TD>
                <TD><StatusBadge status={m.status} /></TD>
                <TD>{m.requestedAt ? new Date(m.requestedAt).toLocaleDateString() : '—'}</TD>
                <td className="px-4 py-3 flex gap-2">
                  {m.status === 'PENDING' && (
                    <>
                      <button onClick={() => handleAction(m.id, 'approve')}
                        className="bg-green-600 hover:bg-green-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium">Approve</button>
                      <button onClick={() => handleAction(m.id, 'reject')}
                        className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-3 py-1.5 text-xs font-medium">Reject</button>
                    </>
                  )}
                </td>
              </TR>
            ))}
          </Table>
        )}
      </div>

      {showModal && (
        <Modal title="Request Stock Transfer" onClose={() => setShowModal(false)}>
          {error && <div className="mb-3 px-3 py-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleTransfer} className="space-y-4">
            {[['From Warehouse', 'fromWarehouseId'], ['To Warehouse', 'toWarehouseId']].map(([lbl, key]) => (
              <div key={key}>
                <label className="block text-sm text-gray-600 mb-1">{lbl} *</label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required>
                  <option value="">Select warehouse</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            ))}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Product *</label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.productId} onChange={e => setForm({ ...form, productId: e.target.value })} required>
                <option value="">Select product</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Quantity *</label>
              <input type="number" min="0.1" step="0.1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Submitting…' : 'Request Transfer'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
