import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const NAV = {
  ADMIN: [
    { to: '/dashboard',       label: '📊 Dashboard' },
    { to: '/users',           label: '👥 Users' },
    { to: '/suppliers',       label: '🏭 Suppliers' },
    { to: '/products',        label: '📦 Products' },
    { to: '/warehouses',      label: '🏢 Warehouses' },
    { to: '/inventory',       label: '📋 Inventory' },
    { to: '/supplier-orders', label: '🛒 Supplier Orders' },
    { to: '/stock-movements', label: '🔄 Stock Movements' },
    { to: '/requests',        label: '📝 Farmer Requests' },
    { to: '/deliveries',      label: '🚚 Deliveries' },
    { to: '/invoices',        label: '💰 Invoices' },
  ],
  PROCUREMENT: [
    { to: '/suppliers',       label: '🏭 Suppliers' },
    { to: '/products',        label: '📦 Products' },
    { to: '/supplier-orders', label: '🛒 Supplier Orders' },
    { to: '/invoices',        label: '💰 Invoices' },
  ],
  WAREHOUSE: [
    { to: '/warehouses',      label: '🏢 Warehouses' },
    { to: '/inventory',       label: '📋 Inventory' },
    { to: '/stock-movements', label: '🔄 Stock Movements' },
  ],
  DELIVERY: [
    { to: '/deliveries',      label: '🚚 My Deliveries' },
  ],
  FARMER: [
    { to: '/products',        label: '📦 Products' },
    { to: '/place-request',   label: '➕ Place Request' },
    { to: '/requests',        label: '📝 My Requests' },
    { to: '/invoices',        label: '💰 My Invoices' },
  ],
}

export default function Sidebar() {
  const { user } = useAuth()
  const links = NAV[user?.role] || []

  return (
    <aside className="w-56 min-h-screen bg-[#1B4F72] text-white flex flex-col shrink-0">
      <div className="px-5 py-5 border-b border-blue-800">
        <span className="text-lg font-semibold tracking-tight">🌾 AgroSupply</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-[#2E86C1] text-white font-medium'
                  : 'text-blue-200 hover:bg-blue-800 hover:text-white'
              }`
            }>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
