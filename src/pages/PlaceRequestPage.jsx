import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getProducts } from '../api/productApi'
import { createRequest } from '../api/requestApi'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export default function PlaceRequestPage() {
  const { user }   = useAuth()
  const location   = useLocation()
  const navigate   = useNavigate()

  const [products, setProducts]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]       = useState('')
  const [error, setError]           = useState('')

  // Cart: { productId: { product, quantity } }
  const [cart, setCart] = useState(() => {
    const fromNav = location.state?.cart
    if (fromNav) {
      const converted = {}
      Object.entries(fromNav).forEach(([id, v]) => {
        converted[id] = { product: v.product, quantity: String(v.qty || 1) }
      })
      return converted
    }
    return {}
  })

  useEffect(() => {
    getProducts()
      .then(r => setProducts(r.data.filter(p => p.status === 'ACTIVE')))
      .finally(() => setLoading(false))
  }, [])

  const setQty = (product, qty) => {
    if (!qty || parseFloat(qty) <= 0) {
      const next = { ...cart }; delete next[product.id]; setCart(next)
    } else {
      setCart(prev => ({ ...prev, [product.id]: { product, quantity: qty } }))
    }
  }

  const handleSubmit = async () => {
    const items = Object.values(cart)
    if (!items.length) { setError('Add at least one product.'); return }

    // user.id must exist — it comes from login response after adding id to AuthResponse
    if (!user?.id) {
      setError('User ID not found. Please log out and log in again.')
      return
    }

    setSubmitting(true); setError('')
    try {
      await createRequest({
        farmerId: user.id,
        items: items.map(i => ({ productId: i.product.id, quantity: parseFloat(i.quantity) })),
      })
      setSuccess('Request placed! Warehouse and delivery agent will be assigned automatically.')
      setCart({})
      setTimeout(() => navigate('/requests'), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const cartItems = Object.values(cart)

  // Calculate total amount for summary
  const totalAmount = cartItems.reduce((sum, { product, quantity }) => {
    return sum + (Number(product.price) * parseFloat(quantity || 0))
  }, 0)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Place a Request</h1>

      {success && <div className="mb-5 px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">✅ {success}</div>}
      {error   && <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product list */}
        <div className="lg:col-span-2 space-y-2">
          <h2 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">Select Products & Quantities</h2>
          {products.map(p => (
            <div key={p.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{p.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.category} · {p.unit} · ₹{Number(p.price).toLocaleString()}</p>
              </div>
              <input type="number" min="0.1" step="0.1" placeholder="Qty"
                className="w-24 border border-gray-300 rounded-lg px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={cart[p.id]?.quantity || ''}
                onChange={e => setQty(p, e.target.value)} />
            </div>
          ))}
        </div>

        {/* Summary sidebar */}
        <div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-6">
            <h2 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wide">Summary</h2>

            {!cartItems.length ? (
              <p className="text-sm text-gray-400 text-center py-4">No items added</p>
            ) : (
              <div className="space-y-2 mb-4">
                {cartItems.map(({ product, quantity }) => {
                  const lineTotal = Number(product.price) * parseFloat(quantity || 0)
                  return (
                    <div key={product.id} className="flex justify-between text-sm">
                      <div className="flex-1 pr-2">
                        <span className="text-gray-700">{product.name}</span>
                        <span className="text-gray-400 ml-1">× {quantity} {product.unit}</span>
                      </div>
                      <span className="font-medium text-gray-900 whitespace-nowrap">
                        ₹{lineTotal.toLocaleString()}
                      </span>
                    </div>
                  )
                })}

                {/* Divider + Total */}
                <div className="border-t border-gray-100 pt-3 mt-3 flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-700">Total</span>
                  <span className="text-lg font-bold text-gray-900">₹{totalAmount.toLocaleString()}</span>
                </div>
                <p className="text-xs text-gray-400">{cartItems.length} product(s)</p>
              </div>
            )}

            <button onClick={handleSubmit} disabled={submitting || !cartItems.length}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-50">
              {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
