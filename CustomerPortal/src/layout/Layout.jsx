import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { fetchCompanyInfo } from '../services/productService'
import { getToken } from '../utils/auth'

const getFullImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function Layout({ config }) {
    const [companyInfo, setCompanyInfo] = useState(null)
    const navigate = useNavigate()
    const isAuthenticated = !!getToken()

    useEffect(() => {
        fetchCompanyInfo()
            .then(data => setCompanyInfo(data))
            .catch(err => console.error('Error fetching company info:', err))
    }, [])

    const storeLogo = config?.company_logo || companyInfo?.company_logo
    const storeName = config?.store_name || companyInfo?.company_name || 'Storefront'

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur-lg border-b border-gray-800 px-4 h-16 flex items-center justify-between">
                <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => navigate('/home')}
                >
                    <div className="w-10 h-10 rounded-lg bg-gray-800 overflow-hidden flex items-center justify-center border border-gray-700">
                        {storeLogo ? (
                            <img src={getFullImageUrl(storeLogo)} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-xl font-bold bg-gradient-to-br from-blue-400 to-purple-500 bg-clip-text text-transparent">
                                {storeName.charAt(0)}
                            </span>
                        )}
                    </div>
                    <span className="font-bold text-lg tracking-tight hidden sm:block">
                        {storeName}
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    {!isAuthenticated ? (
                        <>
                            <button
                                onClick={() => navigate('/login')}
                                className="text-sm font-black uppercase italic tracking-widest text-gray-400 hover:text-white transition-colors"
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate('/register')}
                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase italic tracking-widest rounded-lg transition-all"
                            >
                                Join
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="p-2 hover:bg-gray-800 rounded-full transition-colors"
                                title="Profile"
                            >
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('token');
                                    window.location.href = '/login'; // Force reload to clear state
                                }}
                                className="p-2 hover:bg-red-900/20 rounded-full transition-colors text-gray-400 hover:text-red-400"
                                title="Logout"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 pb-20">
                <Outlet />
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/90 backdrop-blur-xl border-t border-gray-800 px-6 h-18 flex items-center justify-around pb-safe">
                <NavLink
                    to="/home"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span className="text-[10px] font-medium uppercase tracking-widest">Store</span>
                </NavLink>

                <NavLink
                    to="/products"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                    </svg>
                    <span className="text-[10px] font-medium uppercase tracking-widest">Products</span>
                </NavLink>

                <NavLink
                    to="/orders"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <span className="text-[10px] font-medium uppercase tracking-widest">Orders</span>
                </NavLink>

                <NavLink
                    to="/request-quote"
                    className={({ isActive }) => `flex flex-col items-center gap-1 transition-all ${isActive ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                    <span className="text-[10px] font-medium uppercase tracking-widest">Quote</span>
                </NavLink>
            </nav>
        </div>
    )
}
