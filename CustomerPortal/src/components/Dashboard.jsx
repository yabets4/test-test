import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="p-4 sm:p-8 animate-in fade-in duration-700">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl sm:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 mb-4">
            Welcome Back
          </h1>
          <p className="text-gray-400 text-lg sm:text-xl">Your dashboard for product browsing and account management.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => navigate('/products')}
            className="group p-8 rounded-3xl bg-gray-800 border border-gray-700 hover:border-blue-500 transition-all cursor-pointer shadow-xl hover:shadow-blue-500/10 active:scale-95"
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">Browse Marketplace</h3>
            <p className="text-gray-400">Explore our latest products and custom configurations.</p>
            <div className="mt-8 flex items-center gap-2 text-blue-400 font-semibold uppercase tracking-wider text-xs">
              Get Started <span>→</span>
            </div>
          </div>

          <div className="group p-8 rounded-3xl bg-gray-800/50 border border-gray-700/50 opacity-60">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">My Orders</h3>
            <p className="text-gray-400 text-sm italic">Tracking and history coming soon.</p>
          </div>

          <div className="group p-8 rounded-3xl bg-gray-800/50 border border-gray-700/50 opacity-60">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">Profile</h3>
            <p className="text-gray-400 text-sm italic">Account settings coming soon.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
