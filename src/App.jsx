import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import Sidebar from './components/Sidebar'
import TopBar  from './components/TopBar'

import LoginPage          from './pages/LoginPage'
import RegisterPage       from './pages/RegisterPage'
import DashboardPage      from './pages/DashboardPage'
import UsersPage          from './pages/UsersPage'
import SuppliersPage      from './pages/SuppliersPage'
import ProductsPage       from './pages/ProductsPage'
import SupplierOrdersPage from './pages/SupplierOrdersPage'
import WarehousesPage     from './pages/WarehousesPage'
import InventoryPage      from './pages/InventoryPage'
import StockMovementsPage from './pages/StockMovementsPage'
import RequestsPage       from './pages/RequestsPage'
import PlaceRequestPage   from './pages/PlaceRequestPage'
import DeliveriesPage     from './pages/DeliveriesPage'
import InvoicesPage       from './pages/InvoicesPage'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

function AuthLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-8 bg-[#F8FAFC]">
          {children}
        </main>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-blue-700 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/"         element={<Navigate to="/login" replace />} />
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/dashboard"       element={<ProtectedRoute><AuthLayout><DashboardPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/users"           element={<ProtectedRoute><AuthLayout><UsersPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/suppliers"       element={<ProtectedRoute><AuthLayout><SuppliersPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/products"        element={<ProtectedRoute><AuthLayout><ProductsPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/supplier-orders" element={<ProtectedRoute><AuthLayout><SupplierOrdersPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/warehouses"      element={<ProtectedRoute><AuthLayout><WarehousesPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/inventory"       element={<ProtectedRoute><AuthLayout><InventoryPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/stock-movements" element={<ProtectedRoute><AuthLayout><StockMovementsPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/requests"        element={<ProtectedRoute><AuthLayout><RequestsPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/place-request"   element={<ProtectedRoute><AuthLayout><PlaceRequestPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/deliveries"      element={<ProtectedRoute><AuthLayout><DeliveriesPage /></AuthLayout></ProtectedRoute>} />
      <Route path="/invoices"        element={<ProtectedRoute><AuthLayout><InvoicesPage /></AuthLayout></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppRoutes />
      </NotificationProvider>
    </AuthProvider>
  )
}
