import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchProducts } from '../services/productService'

export default function ProductList() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const navigate = useNavigate()

    function handleLogout() {
        localStorage.removeItem('token')
        navigate('/login')
    }

    const getFullImageUrl = (url) => {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `http://localhost:5001${url.startsWith('/') ? '' : '/'}${url}`;
    };

    useEffect(() => {
        loadProducts()
    }, [])

    async function loadProducts() {
        try {
            const data = await fetchProducts()
            // Ensure data is an array. If backend returns object with data property, use that.
            if (Array.isArray(data)) {
                setProducts(data)
            } else if (data.data && Array.isArray(data.data)) {
                setProducts(data.data)
            } else {
                setProducts([])
            }
        } catch (e) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="min-h-screen flex justify-center items-center bg-gray-900 text-white"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div></div>
    if (error) return <div className="min-h-screen flex justify-center items-center bg-gray-900 text-red-500">Error: {error}</div>

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="mb-12">
                    <h1 className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500">
                        Marketplace
                    </h1>
                    <p className="text-gray-400 mt-2 text-lg">Premium products curated for you.</p>
                </div>
                {products.length === 0 ? (
                    <div className="text-center py-20 bg-gray-800 rounded-3xl border border-gray-700">
                        <p className="text-2xl text-gray-500">No products found.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {products.map(product => (
                            <Link
                                to={`/products/${product.product_id}`}
                                key={product.product_id}
                                className="bg-gray-800 rounded-2xl overflow-hidden hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 border border-gray-700 group flex flex-col h-full"
                            >
                                <div className="h-56 overflow-hidden bg-gray-700 relative">
                                    {product.image_url ? (
                                        <img src={getFullImageUrl(product.image_url)} alt={product.product_name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-gray-500 bg-gray-800">
                                            <span className="text-4xl text-gray-600">📦</span>
                                        </div>
                                    )}
                                    {product.category && (
                                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/10 shadow-sm">
                                            {product.category}
                                        </div>
                                    )}
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <h3 className="text-2xl font-bold mb-2 text-gray-100 group-hover:text-blue-400 transition-colors">{product.product_name}</h3>
                                    <p className="text-gray-400 text-sm mb-6 line-clamp-3 leading-relaxed flex-1">{product.description}</p>
                                    <div className="flex justify-between items-end mt-auto pt-4 border-t border-gray-700">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Price</span>
                                            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">
                                                ${Number(product.price || 0).toFixed(2)}
                                            </span>
                                        </div>
                                        {/* <span className={`text-sm font-medium px-2 py-1 rounded ${product.stock > 0 ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                        {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                    </span> */
                                            /* hiding stock for now as it might be internal info, or can show "Available" */
                                        }
                                        <button className="bg-blue-600 hover:bg-blue-500 text-white rounded-full p-2 transition-colors">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
