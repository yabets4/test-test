import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE, saveToken } from '../utils/auth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [companies, setCompanies] = useState([])
  const [companyId, setCompanyId] = useState('')
  const [companyFallback, setCompanyFallback] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
      ; (async () => {
        try {
          const res = await fetch(`http://localhost:5001/api/public/ecommerce/config/list`)
          if (!res.ok) return
          const json = await res.json()
          if (!mounted) return

          const data = json.data || json
          setCompanies(Array.isArray(data) ? data : [])
          if (Array.isArray(data) && data.length > 0) {
            const firstShop = data[0].company_id;
            setCompanyId(firstShop);
            localStorage.setItem('company_id', firstShop);
          }
        } catch (err) {
          console.error('Failed to load shops:', err)
        }
      })()
    return () => {
      mounted = false
    }
  }, [])

  const handleShopChange = (e) => {
    const cid = e.target.value;
    setCompanyId(cid);
    localStorage.setItem('company_id', cid);
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const finalCompanyId = companyId || companyFallback
    if (!finalCompanyId) {
      setError('Please select your shop')
      setLoading(false)
      return
    }

    try {
      const res = await fetch(`http://localhost:5001/api/public/ecommerce/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, company_id: finalCompanyId }),
      })

      const body = await res.json()

      if (!res.ok) {
        setError(body?.message || body || 'Login failed')
        setLoading(false)
        return
      }

      // store token and redirect
      const token = body?.data?.token || body?.token
      if (token) saveToken(token)

      navigate('/home')
    } catch (err) {
      setError(err.message || 'Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow">
        <h1 className="text-2xl font-semibold mb-6 text-center">Storefront Login</h1>

        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Shop</label>
            <select
              value={companyId}
              onChange={handleShopChange}
              className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              disabled={!(companies && companies.length > 0)}
            >
              {companies && companies.length > 0 ? (
                companies.map((c) => (
                  <option key={c.company_id} value={c.company_id}>
                    {c.company_name || c.company_id}
                  </option>
                ))
              ) : (
                <option value="">No shops available</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <button
              type="submit"
              className="w-full py-2 px-4 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
