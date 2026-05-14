import { useState, useEffect } from 'react'
import { getSupplierOrders, createOrder, markDelivered, cancelOrder } from '../api/supplierOrderApi'
import { getSuppliers } from '../api/supplierApi'
import { getProducts } from '../api/productApi'
import { getWarehouses } from '../api/warehouseApi'
import { getUsers } from '../api/userApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function SupplierOrdersPage() {
  const { user } = useAuth()
  const isAdmin  = user?.role === 'ADMIN'

  const [orders, setOrders]         = useState([])
  const [suppliers, setSuppliers]   = useState([])
  const [products, setProducts]     = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [procUsers, setProcUsers]   = useState([])
  const [loading, setLoading]       = useState(true)

  const [showCreate, setShowCreate]   = useState(false)
  const [showDeliver, setShowDeliver] = useState(false)
  const [selectedOrder, setSelected]  = useState(null)
  const [deliverWh, setDeliverWh]     = useState('')
  const [saving, setSaving]           = useState(false)
  const [error, setError]             = useState('')

  const [form, setForm] = useState({
    supplierId: '', procurementOfficerId: '', procurementOfficerName: '',
    items: [{ productId: '', quantity: '' }],
  })

  const load = async () => {
    setLoading(true)
    try {
      // These three are always accessible by both ADMIN and PROCUREMENT
      const [ordersRes, suppliersRes, productsRes] = await Promise.all([
        getSupplierOrders(),
        getSuppliers(),
        getProducts(),
      ])
      setOrders(ordersRes.data)
      setSuppliers(suppliersRes.data)
      setProducts(productsRes.data)

      // Warehouses — PROCUREMENT gets 403, catch separately so it doesn't break the page
      try {
        const whRes = await getWarehouses()
        setWarehouses(whRes.data)
      } catch {
        setWarehouses([])
      }

      // Users — only ADMIN can call this
      if (isAdmin) {
        try {
          const usersRes = await getUsers()
          setProcUsers(usersRes.data.filter(u => u.role === 'PROCUREMENT'))
        } catch {
          setProcUsers([])
        }
      } else {
        // PROCUREMENT: use themselves as the officer
        setProcUsers([{ id: user.id, name: user.name }])
      }
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const setItem = (i, field, val) => {
    const items = [...form.items]
    items[i] = { ...items[i], [field]: val }
    setForm({ ...form, items })
  }
  const addItem    = () => setForm({ ...form, items: [...form.items, { productId: '', quantity: '' }] })
  const removeItem = i  => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) })

  const openCreate = () => {
    setForm({
      supplierId: '',
      procurementOfficerId: !isAdmin ? String(user.id) : '',
      procurementOfficerName: !isAdmin ? user.name : '',
      items: [{ productId: '', quantity: '' }],
    })
    setError('')
    setShowCreate(true)
  }

  const handleOfficer = id => {
    const u = procUsers.find(u => String(u.id) === String(id))
    setForm({ ...form, procurementOfficerId: id, procurementOfficerName: u?.name || '' })
  }

  const handleCreate = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await createOrder({
        supplierId: parseInt(form.supplierId),
        procurementOfficerId: parseInt(form.procurementOfficerId),
        procurementOfficerName: form.procurementOfficerName,
        items: form.items.map(i => ({ productId: parseInt(i.productId), quantity: parseFloat(i.quantity) })),
      })
      setShowCreate(false); load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create order')
    } finally { setSaving(false) }
  }

  const handleDeliver = async e => {
    e.preventDefault(); setSaving(true)
    try { await markDelivered(selectedOrder.id, parseInt(deliverWh)); setShowDeliver(false); load() }
    catch (err) { alert(err.response?.data?.message || 'Failed') }
    finally { setSaving(false) }
  }

  const handleCancel = async id => {
    if (!confirm('Cancel this order?')) return
    try { await cancelOrder(id); load() }
    catch (e) { alert(e.response?.data?.message || 'Failed') }
  }

  const cls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Supplier Orders</h1>
        <button onClick={openCreate}
          className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium">
          + New Order
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['ID', 'Supplier', 'Officer', 'Items', 'Status', 'Actions']}>
            {!orders.length ? <EmptyRow cols={6} /> : orders.map(o => (
              <TR key={o.id}>
                <TD mono>#{o.id}</TD>
                <TD><span className="font-medium text-gray-900">{o.supplierName}</span></TD>
                <TD>{o.procurementOfficerName}</TD>
                <TD>{o.items?.length || 0}</TD>
                <TD><StatusBadge status={o.status} /></TD>
                <td className="px-4 py-3 flex gap-2">
                  {o.status === 'PENDING' && (
                    <>
                      <button onClick={() => { setSelected(o); setDeliverWh(''); setShowDeliver(true) }}
                        className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                        Mark Delivered
                      </button>
                      <button onClick={() => handleCancel(o.id)}
                        className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-3 py-1.5 text-xs font-medium">
                        Cancel
                      </button>
                    </>
                  )}
                </td>
              </TR>
            ))}
          </Table>
        )}
      </div>

      {showCreate && (
        <Modal title="New Supplier Order" onClose={() => setShowCreate(false)} wide>
          {error && <div className="mb-3 px-3 py-2 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Supplier *</label>
                <select className={cls} value={form.supplierId}
                  onChange={e => setForm({ ...form, supplierId: e.target.value })} required>
                  <option value="">Select supplier</option>
                  {suppliers.filter(s => s.status === 'ACTIVE').map(s =>
                    <option key={s.id} value={s.id}>{s.name}</option>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Procurement Officer *</label>
                {isAdmin ? (
                  <select className={cls} value={form.procurementOfficerId}
                    onChange={e => handleOfficer(e.target.value)} required>
                    <option value="">Select officer</option>
                    {procUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                ) : (
                  <input className={cls} value={user.name} readOnly
                    style={{ background: '#f9fafb', cursor: 'not-allowed' }} />
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">Order Items *</label>
              {form.items.map((item, i) => (
                <div key={i} className="flex gap-2 mb-2 items-center">
                  <select
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={item.productId}
                    onChange={e => setItem(i, 'productId', e.target.value)} required>
                    <option value="">Select product</option>
                    {products.filter(p => p.status === 'ACTIVE').map(p =>
                      <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
                    )}
                  </select>
                  <input type="number" min="0.1" step="0.1" placeholder="Qty"
                    className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={item.quantity}
                    onChange={e => setItem(i, 'quantity', e.target.value)} required />
                  {form.items.length > 1 && (
                    <button type="button" onClick={() => removeItem(i)}
                      className="text-red-400 hover:text-red-600 text-xl leading-none px-1">×</button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addItem}
                className="text-blue-700 hover:text-blue-800 text-sm font-medium mt-1">+ Add Item</button>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreate(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Creating…' : 'Create Order'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showDeliver && (
        <Modal title={`Mark Order #${selectedOrder?.id} as Delivered`} onClose={() => setShowDeliver(false)}>
          <form onSubmit={handleDeliver} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Target Warehouse *</label>
              <select className={cls} value={deliverWh} onChange={e => setDeliverWh(e.target.value)} required>
                <option value="">Select warehouse</option>
                {warehouses.filter(w => w.status === 'ACTIVE').map(w =>
                  <option key={w.id} value={w.id}>{w.name}</option>
                )}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowDeliver(false)}
                className="border border-gray-300 hover:bg-gray-50 rounded-lg px-4 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-60">
                {saving ? 'Confirming…' : 'Confirm Delivery'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}