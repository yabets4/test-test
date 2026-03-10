import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, ArrowRight, Zap, Star, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchProducts } from '../services/productService';

const StorefrontHome = () => {
    const navigate = useNavigate();
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchProducts({ limit: 4 })
            .then(data => setFeaturedProducts(data))
            .catch(err => console.error('Error fetching featured products:', err))
            .finally(() => setIsLoading(false));
    }, []);

    return (
        <div className="space-y-12 pb-12">
            {/* Hero Section */}
            <section className="relative h-[500px] flex items-center justify-center overflow-hidden bg-gray-900">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/40 to-transparent z-10" />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-900/20 to-gray-900 z-10" />
                    <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2070')] bg-cover bg-center opacity-50" />
                </div>

                <div className="container mx-auto px-6 relative z-20 text-center sm:text-left">
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-2xl"
                    >
                        <h1 className="text-5xl md:text-7xl font-black text-white uppercase italic tracking-tighter leading-none mb-6">
                            Modern <span className="text-blue-500">Retail</span> Experience
                        </h1>
                        <p className="text-lg text-gray-300 font-medium mb-8 max-w-lg leading-relaxed">
                            Discover curated collections and premium essentials designed for your lifestyle. Engineered for performance, styled for you.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center sm:justify-start">
                            <button
                                onClick={() => navigate('/products')}
                                className="px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black uppercase italic tracking-widest text-xs rounded-xl transition-all flex items-center justify-center gap-3 group"
                            >
                                Explore Catalog
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button className="px-10 py-4 bg-gray-800 hover:bg-gray-700 text-white font-black uppercase italic tracking-widest text-xs rounded-xl transition-all border border-gray-700">
                                Seasonal Picks
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Trust Badges */}
            <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 mt-[-40px] relative z-30">
                {[
                    { icon: Zap, title: 'Rapid Delivery', desc: 'Secure shipping on all orders worldwide' },
                    { icon: Star, title: 'Premium Quality', desc: 'Crafted with elite materials and care' },
                    { icon: ShieldCheck, title: 'Secure Checkout', desc: 'Encrypted transactions for your peace of mind' }
                ].map((item, i) => (
                    <div key={i} className="p-8 bg-gray-800/80 backdrop-blur-xl rounded-[2rem] border border-gray-700 shadow-2xl flex items-center gap-6">
                        <div className="p-4 bg-blue-500/10 text-blue-500 rounded-2xl">
                            <item.icon size={28} />
                        </div>
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-wider text-white mb-1 italic">{item.title}</h3>
                            <p className="text-xs text-gray-400 font-medium">{item.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Featured Products */}
            <section className="container mx-auto px-6">
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Trending <span className="text-blue-500">Items</span></h2>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest italic mt-2">The most sought-after pieces this week</p>
                    </div>
                    <button
                        onClick={() => navigate('/products')}
                        className="hidden sm:flex items-center gap-2 text-blue-500 font-black uppercase italic tracking-widest text-[10px] hover:underline"
                    >
                        View All <ArrowRight size={14} />
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {isLoading ? (
                        Array(4).fill(0).map((_, i) => (
                            <div key={i} className="aspect-[4/5] bg-gray-800 rounded-[2rem] animate-pulse" />
                        ))
                    ) : (
                        featuredProducts.map((product) => (
                            <div
                                key={product.product_id}
                                onClick={() => navigate(`/products/${product.product_id}`)}
                                className="group cursor-pointer"
                            >
                                <div className="aspect-[4/5] bg-gray-800 rounded-[2rem] overflow-hidden relative border border-gray-700 p-2">
                                    <div className="w-full h-full rounded-[1.5rem] bg-gray-750 overflow-hidden relative">
                                        {product.image_url ? (
                                            <img
                                                src={`http://localhost:5001${product.image_url}`}
                                                alt={product.product_name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                                                <ShoppingBag size={48} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="absolute top-6 right-6 p-3 bg-white/10 backdrop-blur-md rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                        <ShoppingBag size={20} />
                                    </div>
                                </div>
                                <div className="mt-4 px-2">
                                    <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest italic mb-1">{product.category || 'Collection'}</p>
                                    <h3 className="text-lg font-black text-white uppercase italic tracking-tighter leading-tight">{product.product_name}</h3>
                                    <p className="text-sm font-bold text-gray-400 mt-1">${product.sales_price || 'Price on request'}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
};

export default StorefrontHome;
