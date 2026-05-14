import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/authApi'

const ROLES = ['FARMER', 'PROCUREMENT', 'WAREHOUSE', 'DELIVERY', 'ADMIN']

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm]       = useState({ name: '', email: '', password: '', phone: '', location: '', role: 'FARMER' })
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await register(form)
      if (form.role === 'FARMER') {
        setSuccess('Registration successful! Redirecting to login…')
        setTimeout(() => navigate('/login'), 2000)
      } else {
        setSuccess('Registration successful! Your account is awaiting admin approval.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 w-full max-w-sm p-8">
        <div className="text-center mb-7">
          <div className="text-5xl mb-3">🌾</div>
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
        </div>

        {error   && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
        {success && <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: 'Full Name *',  key: 'name',     type: 'text',     req: true },
            { label: 'Email *',      key: 'email',    type: 'email',    req: true },
            { label: 'Password *',   key: 'password', type: 'password', req: true },
            { label: 'Phone',        key: 'phone',    type: 'tel',      req: false },
            { label: 'Location',     key: 'location', type: 'text',     req: false },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm text-gray-600 mb-1">{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)} required={f.req}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          ))}
          <div>
            <label className="block text-sm text-gray-600 mb-1">Role *</label>
            <select value={form.role} onChange={e => set('role', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading || !!success}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-60">
            {loading ? 'Registering…' : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-700 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
