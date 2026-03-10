import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, PlusCircle, Eye, Edit, ToggleLeft, ToggleRight,
  LayoutList, Filter, Sparkles, LayoutGrid, Cpu, Package,
  Layers, Tag, Info, AlertCircle, ChevronRight, Activity,
  Database, Boxes, Globe, ShoppingCart, MessageSquare
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import { useProductsList, useUpdateProduct, useUpdateProductStatus } from '../hooks/useProducts';

const productCategories = [
  { value: '', label: 'All Categories' },
  { value: 'Living Room Sofas', label: 'Living Room Sofas' },
  { value: 'Dining Tables', label: 'Dining Tables' },
  { value: 'Accent Chairs', label: 'Accent Chairs' },
  { value: 'Bedroom Furniture', label: 'Bedroom Furniture' },
  { value: 'Storage & Shelving', label: 'Storage & Shelving' },
  { value: 'Outdoor Furniture', label: 'Outdoor Furniture' },
];

const productStatuses = [
  { value: '', label: 'All Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
  { value: 'Discontinued', label: 'Discontinued' },
];

const ProductCatalogListPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // React Query hooks
  const { data: productsRes, isLoading, error: fetchError } = useProductsList();
  const updateProductMutation = useUpdateProduct();
  const updateProductStatusMutation = useUpdateProductStatus();

  useEffect(() => {
    const list = (productsRes && (productsRes.data || productsRes)) || [];
    const normalized = (Array.isArray(list) ? list : []).map(p => ({
      id: p.product_id || p.id || p.productId,
      sku: p.sku || p.SKU || '',
      name: p.product_name || p.name || '',
      description: p.description || (p.profile && p.profile.description) || '',
      price: (p.price != null ? Number(p.price) : 0),
      uom: p.uom || '',
      dimensions: { length: p.length || 0, width: p.width || 0, height: p.height || 0, unit: p.dimension_unit || 'cm' },
      weight: { value: p.weight_value || 0, unit: p.weight_unit || 'kg' },
      status: p.status || 'Active',
      costPrice: p.cost_price || 0,
      category: p.category || p.category_id || null,
      tags: p.tags || [],
      type: p.product_type || 'fixed',
      media: (p.profile && p.profile.media) || p.media || (p.image_url ? [p.image_url] : []),
      variants: p.variants || [],
      is_sellable_online: !!p.is_sellable_online,
      sales_mode: p.sales_mode || 'Buy'
    }));
    setProducts(normalized);
  }, [productsRes]);

  const filteredProducts = useMemo(() => {
    let currentProducts = [...products];

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      currentProducts = currentProducts.filter(product =>
        product.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        product.sku.toLowerCase().includes(lowerCaseSearchTerm) ||
        product.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        (product.category && String(product.category).toLowerCase().includes(lowerCaseSearchTerm)) ||
        (Array.isArray(product.tags) && product.tags.some(tag => tag.toLowerCase().includes(lowerCaseSearchTerm)))
      );
    }

    if (selectedCategory) {
      currentProducts = currentProducts.filter(product => product.category === selectedCategory);
    }

    if (selectedStatus) {
      currentProducts = currentProducts.filter(product => product.status === selectedStatus);
    }

    return currentProducts.sort((a, b) => a.sku.localeCompare(b.sku));
  }, [products, searchTerm, selectedCategory, selectedStatus]);

  const handleToggleStatus = async (productId, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId ? { ...p, status: newStatus } : p
      )
    );
    try {
      await updateProductStatusMutation.mutateAsync({ id: productId, status: newStatus });
    } catch (err) {
      setError('Failed to update product status. Please try again.');
      setProducts(prevProducts =>
        prevProducts.map(p =>
          p.id === productId ? { ...p, status: currentStatus } : p
        )
      );
      console.error('Toggle status error:', err);
    }
  };

  const columns = useMemo(() => [
    {
      header: 'Product Details',
      accessor: 'sku',
      render: (item) => (
        <div className="flex items-center gap-4 py-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-black italic shadow-lg group-hover:scale-110 transition-transform">
            {item.name?.charAt(0) || 'U'}
          </div>
          <div>
            <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-1 group-hover:text-purple-500 transition-colors">
              {item.name}
            </p>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic flex items-center gap-1">
              <span className="text-purple-500">#{item.sku}</span> / ID: {item.id}
              {item.is_sellable_online && (
                <span className="flex items-center gap-1 ml-2 text-indigo-500 bg-indigo-500/10 px-1.5 py-0.5 rounded-md">
                  <Globe size={10} />
                  {item.sales_mode === 'Buy' ? <ShoppingCart size={10} /> : <MessageSquare size={10} />}
                  ONLINE
                </span>
              )}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: 'category',
      render: (item) => (
        <div className="flex items-center gap-2">
          <Layers size={14} className="text-slate-400" />
          <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase italic tracking-widest">{item.category || 'No Category'}</span>
        </div>
      )
    },
    {
      header: 'Type',
      accessor: 'type',
      render: (item) => (
        <div className="flex items-center gap-2">
          <Cpu size={14} className="text-slate-400" />
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase italic tracking-tight capitalize">{item.type} Product</span>
        </div>
      ),
    },
    {
      header: 'Price',
      accessor: 'price',
      render: (item) => (
        <div className="bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 w-fit">
          <span className="text-xs font-black text-purple-600 dark:text-purple-400 font-mono">
            {item.price > 0 ? `$${item.price.toLocaleString()}` : '--'}
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (item) => (
        <span
          className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest italic rounded-full border shadow-sm ${item.status === 'Active'
            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            : item.status === 'Inactive'
              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
              : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
            }`}
        >
          {item.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessor: 'actions',
      render: (item) => (
        <div className="flex justify-end gap-2 pr-4">
          <motion.button
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(`/product/${item.id}/detail`)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-500 shadow-xl"
            title="View Details"
          >
            <Eye size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate(`/product/${item.id}/edit`)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-500 shadow-xl"
            title="Edit Product"
          >
            <Edit size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, y: -2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleToggleStatus(item.id, item.status)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-purple-500 transition-colors shadow-xl"
            title={item.status === 'Active' ? 'Deactivate' : 'Activate'}
          >
            {item.status === 'Active' ? (
              <ToggleLeft size={16} className="text-rose-500" />
            ) : (
              <ToggleRight size={16} className="text-emerald-500" />
            )}
          </motion.button>
        </div>
      ),
    },
  ], [navigate, handleToggleStatus]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
          <Boxes className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Loading Products...</p>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-8 text-center">
        <div className="p-8 bg-rose-500/10 rounded-[3rem] border border-rose-500/20 mb-8">
          <AlertCircle size={48} className="text-rose-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Failed to Load Products</h2>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic max-w-sm leading-relaxed mb-8">
          {fetchError.message || 'Something went wrong while loading the catalog.'}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl hover:scale-105 transition-all"
        >
          Retry Loading
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-purple-500/10 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-indigo-500/10 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <LayoutList className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Product <span className="text-purple-600 dark:text-purple-400">Catalog</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-purple-500" /> Main Product List
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-auto"
          >
            <button
              onClick={() => navigate('/product/new')}
              className="w-full lg:w-auto px-10 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group transition-all hover:scale-105 active:scale-95"
            >
              <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              Register New Product
            </button>
          </motion.div>
        </header>

        {/* Global Control Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 p-6 mb-12 shadow-2xl space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-6 relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-500 transition-colors" size={20} />
              <input
                type="text"
                placeholder="SEARCH PRODUCTS (SKU, NAME, DESCRIPTION)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-16 pl-14 pr-8 bg-white/50 dark:bg-slate-900/50 border-none rounded-[1.5rem] font-black italic text-[10px] uppercase tracking-widest focus:ring-2 focus:ring-purple-500/50 transition-all placeholder:text-slate-300"
              />
            </div>
            <div className="md:col-span-3">
              <div className="relative group h-16">
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  options={productCategories}
                  className="w-full h-full rounded-[1.5rem] bg-white/50 dark:bg-slate-900/50 border-none font-black italic text-[10px] uppercase tracking-widest focus:ring-2 focus:ring-purple-500/50 transition-all text-slate-600 dark:text-slate-300"
                />
                <div className="absolute left-4 -top-2 px-2 bg-white dark:bg-slate-800 rounded-md">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Category</p>
                </div>
              </div>
            </div>
            <div className="md:col-span-3">
              <div className="relative group h-16">
                <Select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  options={productStatuses}
                  className="w-full h-full rounded-[1.5rem] bg-white/50 dark:bg-slate-900/50 border-none font-black italic text-[10px] uppercase tracking-widest focus:ring-2 focus:ring-purple-500/50 transition-all text-slate-600 dark:text-slate-300"
                />
                <div className="absolute left-4 -top-2 px-2 bg-white dark:bg-slate-800 rounded-md">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">Status</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="p-8 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-4 mb-12 animate-shake">
            <AlertCircle size={24} />
            <p className="text-[10px] font-black uppercase tracking-widest italic">{error}</p>
          </div>
        )}

        <div className="relative">
          <Card className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-hidden">
            <Table columns={columns} data={filteredProducts} />
          </Card>

          {filteredProducts.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="p-8 bg-slate-900/5 dark:bg-white/5 rounded-[3rem] mb-6 border border-slate-200 dark:border-slate-800">
                <Boxes size={80} className="text-slate-300 dark:text-slate-700" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-2">Matrix Exhausted</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No products found for your search.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCatalogListPage;