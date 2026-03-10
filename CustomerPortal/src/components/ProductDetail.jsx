import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchProductById } from '../services/productService'
import ARModelViewer from './ARModelViewer'

const getFullImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url.startsWith('/') ? '' : '/'}${url}`;
};

export default function ProductDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [selectedImage, setSelectedImage] = useState(null)

    useEffect(() => {
        loadProduct()
    }, [id])

    async function loadProduct() {
        if (!id) return;
        try {
            const data = await fetchProductById(id)
            setProduct(data)
            setSelectedImage(getFullImageUrl(data.image_url))
        } catch (e) {
            setError(e.message)
        } finally {
            setLoading(false)
        }
    }

    if (loading) return <div className="min-h-screen flex justify-center items-center bg-gray-900 text-white"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div></div>
    if (error) return <div className="min-h-screen flex justify-center items-center bg-gray-900 text-red-500">Error: {error}</div>
    if (!product) return <div className="min-h-screen flex justify-center items-center bg-gray-900 text-white">Product not found</div>

    const media = product.media && Array.isArray(product.media) ? product.media : []
    const allImages = [getFullImageUrl(product.image_url), ...media.map(m => getFullImageUrl(m.url))].filter(Boolean)

    // Check for 3D models in media
    const models = media.filter(m => m.url?.toLowerCase().endsWith('.glb') || m.url?.toLowerCase().endsWith('.gltf'))
    const activeModel = models.length > 0 ? getFullImageUrl(models[0].url) : null

    // For testing/demo fallback if no model exists in DB but user wants to see it
    const demoModel = !activeModel && (product.product_name?.toLowerCase().includes('chair') || product.sku?.toLowerCase() === 'test') ? '/models/chair/chair.glb' : null
    const finalModel = activeModel || demoModel

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <button
                    onClick={() => navigate('/products')}
                    className="mb-8 text-gray-400 hover:text-white flex items-center gap-2 transition"
                >
                    ← Back to Products
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-gray-800 p-8 rounded-3xl shadow-2xl border border-gray-700">
                    {/* Image Section */}
                    <div className="flex flex-col gap-6">
                        <div className="aspect-square rounded-2xl overflow-hidden bg-gray-700 border border-gray-600 shadow-inner">
                            {selectedImage ? (
                                <img src={selectedImage} alt={product.product_name} className="w-full h-full object-contain" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500">No Image</div>
                            )}
                        </div>

                        {allImages.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                {allImages.map((img, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(img)}
                                        className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${selectedImage === img ? 'border-purple-500 ring-2 ring-purple-500/30' : 'border-gray-600 hover:border-gray-500'}`}
                                    >
                                        <img src={img} alt="Product view" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {finalModel && (
                            <div className="mt-4">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                                    3D & AR Experience
                                </h3>
                                <ARModelViewer
                                    src={finalModel}
                                    alt={product.product_name}
                                    poster={product.image_url}
                                />
                                <p className="mt-3 text-[10px] text-gray-500 text-center uppercase tracking-tighter">
                                    Use your mouse to rotate and scroll to zoom. Tap "View in AR" on mobile.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Info Section */}
                    <div className="flex flex-col">
                        <div className="mb-2">
                            <span className="bg-purple-900/50 text-purple-300 px-3 py-1 rounded-full text-sm font-medium border border-purple-500/30">
                                {product.category || 'Product'}
                            </span>
                        </div>
                        <h1 className="text-4xl font-bold mb-4">{product.product_name}</h1>
                        <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400 mb-6">
                            ${Number(product.price || 0).toFixed(2)}
                        </div>

                        <div className="prose prose-invert max-w-none text-gray-300 mb-8 space-y-4">
                            <p>{product.description}</p>
                            {product.long_description && <p>{product.long_description}</p>}
                        </div>

                        {/* Specs & Dimensions */}
                        <div className="bg-gray-700/30 rounded-xl p-6 mb-8 border border-gray-700">
                            <h3 className="text-lg font-semibold mb-4 text-white">Specifications & Dimension</h3>
                            <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-sm mb-4">
                                <div className="flex flex-col">
                                    <span className="text-gray-500">Dimensions (L x W x H)</span>
                                    <span className="font-medium text-gray-200">
                                        {product.length || '-'} x {product.width || '-'} x {product.height || '-'} {product.dimension_unit}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-gray-500">Weight</span>
                                    <span className="font-medium text-gray-200">
                                        {product.weight_value || '-'} {product.weight_unit}
                                    </span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-gray-500">SKU</span>
                                    <span className="font-medium text-gray-200">{product.sku}</span>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-gray-500">UOM</span>
                                    <span className="font-medium text-gray-200">{product.uom}</span>
                                </div>
                            </div>

                            {product.specifications && (
                                <div className="border-t border-gray-600 pt-4">
                                    {(() => {
                                        let specs = product.specifications;
                                        try {
                                            if (typeof specs === 'string') {
                                                specs = JSON.parse(specs);
                                            }
                                        } catch (e) {
                                            // ignore parse error, use as string
                                        }

                                        if (Array.isArray(specs)) {
                                            return (
                                                <div className="space-y-3">
                                                    {specs.map((item, i) => (
                                                        <div key={i} className="flex flex-col bg-gray-800 p-3 rounded-lg border border-gray-600">
                                                            <span className="text-gray-400 text-xs uppercase font-semibold">{item.name || 'Specification'}</span>
                                                            <div className="flex justify-between items-center mt-1">
                                                                <span className="text-white font-medium">{item.description || item.type}</span>
                                                                {(item.min !== undefined || item.max !== undefined) && (
                                                                    <span className="text-xs text-blue-300 bg-blue-900/40 px-2 py-0.5 rounded">
                                                                        {item.min} - {item.max} {item.unit}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            );
                                        } else if (typeof specs === 'object' && specs !== null) {
                                            return (
                                                <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                                                    {Object.entries(specs).map(([key, val]) => (
                                                        <div key={key} className="flex flex-col">
                                                            <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                                                            <span className="font-medium text-white">{String(val)}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            );
                                        }

                                        return <p className="text-gray-400">{String(product.specifications)}</p>;
                                    })()}
                                </div>
                            )}
                        </div>

                        {/* 3D Designs */}
                        {product.designs && product.designs.length > 0 && (
                            <div className="bg-gray-700/30 rounded-xl p-6 mb-8 border border-gray-700">
                                <h3 className="text-lg font-semibold mb-4 text-white">3D Designs & Models</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {product.designs.map((design, idx) => (
                                        <div key={idx} className="bg-gray-800 p-4 rounded-lg flex items-center gap-4">
                                            <div className="w-16 h-16 bg-gray-700 rounded-md overflow-hidden flex-shrink-0">
                                                {design.image_url ? (
                                                    <img src={getFullImageUrl(design.image_url)} alt={design.design_name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="flex items-center justify-center h-full text-xs text-center p-1 text-gray-500">No Preview</div>
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-200">{design.design_name}</h4>
                                                <span className="text-xs text-blue-400">Design Config</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="mt-auto pt-6 border-t border-gray-700">
                            <button className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl font-bold text-lg shadow-lg hover:shadow-purple-600/30 transition-all duration-300 transform hover:-translate-y-1">
                                Contact for Quote
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
