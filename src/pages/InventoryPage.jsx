import { useState, useEffect } from 'react'
import { getAllInventory } from '../api/inventoryApi'
import { getWarehouses } from '../api/warehouseApi'
import Table, { EmptyRow, TR, TD } from '../components/Table'
import LoadingSpinner from '../components/LoadingSpinner'

export default function InventoryPage() {
  const [inventory, setInventory]   = useState([])
  const [warehouses, setWarehouses] = useState([])
  const [loading, setLoading]       = useState(true)
  const [filterWh, setFilterWh]     = useState('')

  useEffect(() => {
    Promise.all([getAllInventory(), getWarehouses()])
      .then(([inv, wh]) => { setInventory(inv.data); setWarehouses(wh.data) })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filterWh ? inventory.filter(i => String(i.warehouseId) === filterWh) : inventory

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <select value={filterWh} onChange={e => setFilterWh(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Warehouses</option>
          {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {loading ? <LoadingSpinner /> : (
          <Table headers={['Warehouse', 'Product', 'Unit', 'Quantity', 'Last Updated']}>
            {!filtered.length ? <EmptyRow cols={5} /> : filtered.map(item => {
              const low = item.quantityAvailable < 50
              return (
                <tr key={item.id} className={`border-b border-gray-100 ${low ? 'bg-orange-50 hover:bg-orange-100' : 'hover:bg-gray-50'}`}>
                  <TD>{item.warehouseName}</TD>
                  <TD><span className="font-medium text-gray-900">{item.productName}</span></TD>
                  <TD>{item.productUnit}</TD>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${low ? 'text-orange-600' : 'text-gray-900'}`}>
                      {item.quantityAvailable?.toLocaleString()}
                      {low && <span className="ml-1 text-xs font-normal text-orange-500">⚠ Low</span>}
                    </span>
                  </td>
                  <TD>{item.lastUpdatedAt ? new Date(item.lastUpdatedAt).toLocaleString() : '—'}</TD>
                </tr>
              )
            })}
          </Table>
        )}
      </div>
    </div>
  )
}
