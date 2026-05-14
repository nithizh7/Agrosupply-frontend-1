import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

const ROLE_BADGE = {
  ADMIN:       'bg-purple-100 text-purple-700',
  PROCUREMENT: 'bg-blue-100 text-blue-700',
  WAREHOUSE:   'bg-yellow-100 text-yellow-700',
  DELIVERY:    'bg-green-100 text-green-700',
  FARMER:      'bg-orange-100 text-orange-700',
}

export default function TopBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between shrink-0">
      <span className="font-semibold text-gray-800">🌾 AgroSupply</span>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700">{user?.name}</span>
        <span className={`rounded-full text-xs font-semibold px-2.5 py-1 ${ROLE_BADGE[user?.role] || 'bg-gray-100 text-gray-600'}`}>
          {user?.role}
        </span>

        {/* Notification bell — shown for all authenticated users */}
        <NotificationBell />

        <button onClick={handleLogout}
          className="border border-gray-300 hover:bg-gray-50 text-gray-600 rounded-lg px-3 py-1.5 text-sm">
          Logout
        </button>
      </div>
    </header>
  )
}
