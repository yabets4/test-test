import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { saveToken } from '../utils/auth'

export default function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        type: 'Individual'
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [companies, setCompanies] = useState([])
    const [companyId, setCompanyId] = useState('')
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

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setLoading(true)
        setError(null)

        if (!companyId) {
            setError('Please select a shop to register with')
            setLoading(false)
            return
        }

        try {
            const res = await fetch(`http://localhost:5001/api/public/ecommerce/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, company_id: companyId }),
            })

            const body = await res.json()

            if (!res.ok) {
                setError(body?.message || body || 'Registration failed')
                setLoading(false)
                return
            }

            // store token (auto-login) and redirect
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
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-black text-gray-900 uppercase italic tracking-tighter">
                        Join the <span className="text-blue-600">Storefront</span>
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600 font-medium">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-blue-600 hover:text-blue-500 underline decoration-2 underline-offset-4">
                            Sign in here
                        </Link>
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <div className="ml-3">
                                <p className="text-sm text-red-700 font-bold">{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="rounded-md shadow-sm space-y-4">
                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Select Shop</label>
                            <select
                                value={companyId}
                                onChange={handleShopChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm font-medium"
                                required
                            >
                                {companies.map((c) => (
                                    <option key={c.company_id} value={c.company_id}>
                                        {c.company_name || c.store_name || c.company_id}
                                    </option>
                                ))}
                                {companies.length === 0 && <option value="">No shops available</option>}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Full Name</label>
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={handleChange}
                                    className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-medium"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Account Type</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="appearance-none relative block w-full px-4 py-3 border border-gray-300 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-medium"
                                >
                                    <option value="Individual">Individual</option>
                                    <option value="Corporate">Corporate</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Email address</label>
                            <input
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-medium"
                                placeholder="email@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Password</label>
                            <input
                                name="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-medium"
                                placeholder="••••••••"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-1 ml-1">Phone Number</label>
                            <input
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                className="appearance-none relative block w-full px-4 py-3 border border-gray-300 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm font-medium"
                                placeholder="+251..."
                            />
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-xs font-black uppercase italic tracking-widest rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/30"
                        >
                            {loading ? 'Processing...' : 'Create Account'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
