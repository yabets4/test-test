import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, LayoutList, Edit, Layers, Ruler, Weight,
  Tag, Factory, Settings, Image, Sparkles, ShieldCheck,
  Activity, Info, Box, Cpu, ChevronRight, Maximize2,
  Clock, Package, Boxes, Grid, Globe, ShoppingCart, MessageSquare
} from 'lucide-react';
import { useProduct } from '../hooks/useProducts';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const ProductCatalogDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);

  const { data: productQuery, isLoading, isError, error: queryError } = useProduct(id);

  // helpers to safely format numbers
  const toNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };
  const parseMaybeNumber = (v) => {
    if (v === null || typeof v === 'undefined' || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const formatCurrency = (v, fallback = 'Varies (Customizable)') => {
    const n = toNumber(v);
    return Number.isFinite(n) && n > 0 ? `$${n.toFixed(2)}` : fallback;
  };
  const formatCurrencyZero = (v) => {
    const n = toNumber(v);
    return Number.isFinite(n) ? n.toFixed(2) : '0.00';
  };

  const product = useMemo(() => {
    const res = productQuery;
    if (!res) return null;
    const raw = res.data ? res.data : res;

    const tags = Array.isArray(raw.tags)
      ? raw.tags
      : typeof raw.tags === 'string'
        ? raw.tags.split(',').map(t => t.trim()).filter(Boolean)
        : [];

    const media = Array.isArray(raw.media)
      ? raw.media
      : raw.media && typeof raw.media === 'string'
        ? [raw.media]
        : raw.image_url
          ? [raw.image_url]
          : [];

    const variants = (() => {
      const v = raw.variants ?? raw.variants_json ?? raw.variants_list;
      if (!v) return [];
      try {
        const arr = typeof v === 'string' ? JSON.parse(v) : v;
        if (!Array.isArray(arr)) return [];
        return arr.map(item => ({
          ...item,
          color: item.attributes?.color ?? item.color ?? '',
          material: item.attributes?.material ?? item.material ?? '',
          media: item.media ?? (item.media && typeof item.media === 'string' ? item.media : item.media)
        }));
      } catch (e) {
        return Array.isArray(v) ? v : [];
      }
    })();

    const configurableAttributes = (() => {
      const a = raw.configurableAttributes ?? raw.configurable_attributes;
      if (!a) return [];
      try {
        return typeof a === 'string' ? JSON.parse(a) : a;
      } catch (e) {
        return Array.isArray(a) ? a : [];
      }
    })();

    const sanitizeUnit = (u) => {
      if (u === null || typeof u === 'undefined') return '';
      const s = String(u).trim();
      if (s === '0') return '';
      return s;
    };

    return {
      id: raw.id ?? raw.product_id,
      sku: raw.sku ?? raw.SKU,
      name: raw.product_name ?? '',
      description: raw.description ?? raw.desc ?? '',
      category: raw.category ?? '',
      type: raw.product_type ?? raw.type ?? '',
      status: raw.status ?? '',
      price: raw.price ?? raw.list_price ?? null,
      costPrice: raw.cost_price ?? raw.costPrice ?? null,
      uom: raw.uom ?? '',
      tags,
      media,
      variants,
      configurableAttributes,
      dimensions: {
        length: parseMaybeNumber(raw.length ?? raw.dimensions?.length),
        width: parseMaybeNumber(raw.width ?? raw.dimensions?.width),
        height: parseMaybeNumber(raw.height ?? raw.dimensions?.height),
        unit: sanitizeUnit(raw.dimension_unit ?? raw.dimensions?.unit ?? '')
      },
      weight: {
        value: parseMaybeNumber(raw.weight_value ?? raw.weight?.value),
        unit: sanitizeUnit(raw.weight_unit ?? raw.weight?.unit ?? '')
      },
      is_sellable_online: !!raw.is_sellable_online,
      sales_mode: raw.sales_mode || 'Buy'
    };
  }, [productQuery]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <Grid className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-indigo-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Accessing Asset Registry...</p>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 p-8 text-center">
        <div className="p-8 bg-rose-500/10 rounded-[3rem] border border-rose-500/20 mb-8">
          <ShieldCheck size={48} className="text-rose-500" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Registry Breach Detected</h2>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic max-w-sm leading-relaxed mb-8">
          {queryError?.message || 'Access to requested asset parameters has been denied or the data link is corrupt.'}
        </p>
        <button
          onClick={() => navigate('/product/product-catalog')}
          className="px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl hover:scale-105 transition-all"
        >
          Return to Registry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <motion.button
            whileHover={{ x: -5 }}
            onClick={() => navigate('/product/product-catalog')}
            className="flex items-center gap-3 text-slate-400 hover:text-indigo-500 transition-colors group"
          >
            <div className="p-2 bg-white dark:bg-slate-800 rounded-lg shadow-md group-hover:shadow-lg transition-all border border-slate-200 dark:border-slate-700">
              <ArrowLeft size={18} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest italic">Return to Registry</span>
          </motion.button>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => navigate(`/product/${product.id}/edit`)}
              className="flex-1 md:flex-none px-8 py-4 bg-indigo-600 dark:bg-indigo-500 text-white font-black uppercase text-[10px] tracking-[0.2em] italic rounded-2xl shadow-xl shadow-indigo-500/20 hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              <Edit size={16} />
              Refine Parameters
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Media Section */}
          <div className="lg:col-span-5 space-y-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative aspect-square bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-hidden group"
            >
              <AnimatePresence mode="wait">
                {product.media && product.media.length > 0 ? (
                  <motion.img
                    key={activeImage}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    src={product.media[activeImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 dark:text-slate-700 p-12 text-center">
                    <Image size={80} className="mb-4 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No Visual Assets Registered</p>
                  </div>
                )}
              </AnimatePresence>

              <div className="absolute top-6 right-6">
                <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[8px] font-black text-white uppercase tracking-widest border border-white/20">
                  SIG: {product.sku}
                </div>
              </div>
            </motion.div>

            {product.media && product.media.length > 1 && (
              <div className="flex gap-4 p-2 overflow-x-auto custom-scrollbar">
                {product.media.map((src, idx) => (
                  <motion.button
                    key={idx}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveImage(idx)}
                    className={`relative w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 ${activeImage === idx ? 'border-indigo-500 shadow-lg scale-105' : 'border-transparent opacity-60'
                      }`}
                  >
                    <img src={src} className="w-full h-full object-cover" alt="" />
                  </motion.button>
                ))}
              </div>
            )}

            <div className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <Activity size={20} className="text-indigo-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Diagnostic Metrics</h3>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Registry Link</p>
                  <p className="text-xs font-black text-indigo-500 italic">SECURE/NOMINAL</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Signal Latency</p>
                  <p className="text-xs font-black text-emerald-500 italic">14ms</p>
                </div>
              </div>

              {product.is_sellable_online && (
                <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-slate-700/50">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl">
                      <Globe size={20} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-1">Storefront Active</p>
                      <div className="flex items-center gap-2">
                        {product.sales_mode === 'Buy' ? (
                          <span className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded text-[8px] font-black uppercase italic">
                            <ShoppingCart size={10} /> Direct Purchase
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-500/10 text-blue-500 rounded text-[8px] font-black uppercase italic">
                            <MessageSquare size={10} /> Quote Request
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Details Section */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <Sparkles className="text-indigo-500" size={18} />
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.3em] italic">Class: {product.category}</span>
              </div>
              <h1 className="text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-4">
                {product.name}
              </h1>
              <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest italic border w-fit ${product.status === 'Active'
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-500 border-rose-500/20'
                }`}>
                {product.status} Protocol
              </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl group">
                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-2xl">
                    <Package size={24} />
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">Asset Signature</p>
                    <p className="text-sm font-black text-slate-900 dark:text-white italic tracking-tighter">#{product.sku}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-slate-100 dark:border-slate-700/50 pb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase italic">UoM</span>
                    <span className="text-xs font-black text-slate-600 dark:text-slate-300 italic uppercase">{product.uom}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase italic">Type</span>
                    <span className="text-xs font-black text-indigo-500 italic uppercase">{product.type} Composition</span>
                  </div>
                </div>
              </Card>

              <Card className="p-8 bg-slate-900 dark:bg-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                      <Activity size={24} />
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-emerald-500/60 uppercase tracking-widest mb-1 italic">Market Valuation</p>
                      <p className="text-3xl font-black text-emerald-400 italic tracking-tighter">
                        {formatCurrency(product.price)}
                      </p>
                    </div>
                  </div>
                  <button className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-black text-white uppercase italic tracking-widest transition-all">
                    Analysis Report
                  </button>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500 rounded-full blur-[80px] opacity-10 pointer-events-none" />
              </Card>
            </div>

            <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <Info size={20} className="text-indigo-500" />
                <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Operational Briefing</h3>
              </div>
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400 italic leading-relaxed mb-8">
                {product.description || 'No descriptive tactical data provided for this asset signature.'}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag, idx) => (
                  <span key={idx} className="px-3 py-1 bg-white/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg text-[9px] font-black text-slate-400 uppercase italic tracking-widest">
                    {tag}
                  </span>
                ))}
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <Ruler size={18} className="text-indigo-500" />
                  <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-widest">Spatial Geometry</h3>
                </div>
                <div className="space-y-4">
                  {['length', 'width', 'height'].map((dim) => (
                    <div key={dim} className="flex justify-between items-center bg-slate-100/50 dark:bg-slate-950/50 p-3 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                      <span className="text-[9px] font-black text-slate-400 uppercase italic tracking-widest">{dim}</span>
                      <span className="text-xs font-black text-slate-700 dark:text-slate-200 font-mono">
                        {product.dimensions[dim]} {product.dimensions.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <Weight size={18} className="text-indigo-500" />
                  <h3 className="text-xs font-black text-slate-900 dark:text-white uppercase italic tracking-widest">Mass Displacement</h3>
                </div>
                <div className="h-full flex flex-col justify-center">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-800 text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 italic">Standardized Weight</p>
                    <p className="text-4xl font-black text-indigo-600 dark:text-indigo-400 italic tracking-tighter">
                      {product.weight.value} <span className="text-sm uppercase">{product.weight.unit}</span>
                    </p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>

        {/* Conditional Sections */}
        {product.type === 'fixed' && product.variants && product.variants.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-16"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-indigo-500 text-white rounded-xl shadow-lg">
                <Layers size={20} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Variant Matrix <span className="text-indigo-500 font-black">[{product.variants.length}]</span>
              </h2>
            </div>

            <Card className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-2xl rounded-[3rem] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 dark:bg-slate-900 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] border-b border-white/5">
                      <th className="py-6 px-8">Signature</th>
                      <th className="py-6 px-4 font-mono">Chroma</th>
                      <th className="py-6 px-4 font-mono">Composition</th>
                      <th className="py-6 px-8 text-right font-mono">Valuation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100/50 dark:divide-slate-700/50 text-xs">
                    {product.variants.map((v, idx) => (
                      <tr key={idx} className="hover:bg-white/40 dark:hover:bg-slate-800/40 transition-colors group">
                        <td className="py-6 px-8">
                          <div className="flex items-center gap-4">
                            {v.media ? (
                              <img src={v.media} alt="" className="w-10 h-10 rounded-lg object-cover shadow-md group-hover:scale-110 transition-transform" />
                            ) : (
                              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center">
                                <Box size={16} className="text-slate-400" />
                              </div>
                            )}
                            <div>
                              <p className="font-black text-slate-900 dark:text-white italic tracking-tighter group-hover:text-indigo-500 transition-colors uppercase">{v.sku}</p>
                              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">ID: VAR-{idx.toString().padStart(3, '0')}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-6 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full border border-slate-200 dark:border-slate-700" style={{ backgroundColor: v.color?.toLowerCase() }} />
                            <span className="font-bold text-slate-600 dark:text-slate-300 uppercase italic tracking-widest text-[9px]">{v.color || 'STANDARD'}</span>
                          </div>
                        </td>
                        <td className="py-6 px-4 font-bold text-slate-500 dark:text-slate-400 uppercase italic tracking-widest text-[9px]">{v.material || 'GENERIC'}</td>
                        <td className="py-6 px-8 text-right">
                          <span className="font-black text-indigo-600 dark:text-indigo-400 font-mono text-sm">${formatCurrencyZero(v.price)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.section>
        )}

        {product.type === 'customizable' && product.configurableAttributes && product.configurableAttributes.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-16"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2 bg-purple-500 text-white rounded-xl shadow-lg">
                <Settings size={20} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Template <span className="text-purple-500 font-black">Architecture</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {product.configurableAttributes.map((attr, idx) => (
                <Card key={idx} className="p-6 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white dark:border-slate-700/50 shadow-xl group hover:border-purple-500/50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter group-hover:text-purple-500 transition-all">{attr.name}</h4>
                    <span className="px-2 py-0.5 bg-purple-500/10 text-purple-500 rounded text-[8px] font-black uppercase tracking-widest italic">{attr.type}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 italic mb-6 min-h-[3rem]">
                    {attr.description || 'No attribute constraints defined.'}
                  </p>

                  <div className="p-4 bg-slate-950/5 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                    {attr.type === 'range' && (
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black text-slate-400 uppercase italic">Boundaries</span>
                        <span className="text-xs font-black text-indigo-500 font-mono tracking-tighter">{attr.min} — {attr.max} {attr.unit}</span>
                      </div>
                    )}
                    {attr.type === 'select' && (
                      <div className="space-y-2">
                        <span className="text-[8px] font-black text-slate-400 uppercase italic block mb-2">Options Matrix</span>
                        <div className="flex flex-wrap gap-1.5">
                          {attr.options?.map((opt, oIdx) => (
                            <span key={oIdx} className="px-2 py-0.5 bg-indigo-500/5 text-indigo-500 rounded-md text-[8px] font-black border border-indigo-500/10 italic">
                              {opt}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {attr.type === 'number' && (
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black text-slate-400 uppercase italic">Constraints</span>
                        <span className="text-xs font-black text-indigo-500 font-mono tracking-tighter">MIN:{attr.min} — MAX:{attr.max}</span>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <div className="mt-8 p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-3xl flex items-center gap-4 animate-pulse">
              <ShieldCheck className="text-indigo-500" size={24} />
              <p className="text-[10px] font-black text-indigo-500/80 uppercase tracking-widest italic leading-relaxed">
                <strong className="text-indigo-600">Archivist Intelligence:</strong> Pricing and Bill of Materials (BOM) for customizable products are dynamically generated via logic cores in the Production Module.
              </p>
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
};

export default ProductCatalogDetailsPage;