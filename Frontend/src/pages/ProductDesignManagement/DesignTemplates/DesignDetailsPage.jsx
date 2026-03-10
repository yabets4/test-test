import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  ArrowLeft, Edit, LayoutGrid, Image as ImageIcon, Layers, Calendar,
  Sparkles, Activity, Info, Eye, Boxes, Ruler, Box, Package,
  Maximize2, Share2, Download, CheckCircle, Clock, Trash2,ChevronRight 
} from 'lucide-react';
import ThreeModelViewer from '../../../components/ui/ThreeModelViewer';
import PhysicsSandbox from '../../../components/ui/PhysicsSandbox.jsx';
import { useDesign } from '../hooks/useDesigns';

const DesignDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [designTemplate, setDesignTemplate] = useState(null);
  const { data: design, isLoading, isError, error: fetchError } = useDesign(id);

  const resolveMediaSrc = (src) => {
    if (!src) return null;
    if (typeof src === "object") {
      src = src.url || src.path || src.src || "";
    }
    if (!src) return null;
    const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (!isLocal) {
      src = src.replace(/^http:\/\//i, "https://");
    }
    if (/^https?:\/\//i.test(src) || /^\/\//.test(src)) return src;
    if (src.startsWith("/")) return `${window.location.origin}${src}`;
    try {
      return new URL(src).toString();
    } catch (e) {
      return src;
    }
  };

  const isImageFile = (u) => !!u && /\.(jpe?g|png|gif|svg|webp|bmp|tiff?)$/i.test(u);
  const is3DModelFile = (u) => !!u && /\.(glb|gltf|obj|fbx|usdz|vrm)$/i.test(u);

  useEffect(() => {
    if (!design) return;
    const raw = design && design.data ? design.data : design;
    const idVal = raw.id || raw.design_id || raw.designId || raw._id || '';
    const nameVal = raw.name || raw.design_name || raw.designName || raw.title || '';

    let mediaSrcs = [];
    if (Array.isArray(raw.media) && raw.media.length) {
      mediaSrcs = raw.media;
    } else if (Array.isArray(raw.image_urls) && raw.image_urls.length) {
      mediaSrcs = raw.image_urls;
    } else if (raw.image_url) {
      mediaSrcs = [raw.image_url];
    } else if (raw.photo) {
      mediaSrcs = [raw.photo];
    }

    const media = (mediaSrcs || []).map(m => resolveMediaSrc(m)).filter(Boolean);

    const normalized = {
      ...raw,
      id: idVal,
      name: nameVal,
      description: raw.description || raw.design_description || raw.notes || '',
      media,
      status: raw.status || raw.design_status || 'Pending',
      tags: raw.tags || raw.labels || [],
      applicableProducts: raw.applicableProducts || raw.applicable_products || [],
      lastUpdated: raw.updated_at || raw.updatedAt || raw.lastUpdated || raw.updated || null,
      version: raw.version || '1.0.0'
    };

    setDesignTemplate(normalized);
  }, [design]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError || !designTemplate) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 font-outfit">
        <div className="text-center max-w-md">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="w-20 h-20 rounded-3xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-6">
              <Info className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-4 italic-none">Entry Unreachable</h1>
            <p className="text-slate-500 font-medium mb-8">
              {fetchError?.message || 'The architectural record could not be retrieved from the central vault.'}
            </p>
            <Button onClick={() => navigate('/product/design-library')} className="w-full h-12 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-black uppercase tracking-widest text-xs">
              <ArrowLeft className="w-4 h-4 mr-2" /> Return to Library
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  const model3D = designTemplate.media.find(src => is3DModelFile(src));

  return (
    <div className="min-h-screen p-8 transition-all duration-500 max-w-7xl mx-auto font-outfit italic-none">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="relative"
        >
          <div className="absolute -left-4 top-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-600 rounded-full" />
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => navigate('/product/design-library')}
              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-indigo-500"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ring-1 ring-slate-200 dark:ring-slate-800 px-2.5 py-1 rounded-full bg-white dark:bg-slate-950">
              <Layers className="w-3 h-3 text-indigo-500" />
              Blueprint Detail
            </span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            {designTemplate.name}
            <Sparkles className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium italic">Record ID: <span className="font-black text-indigo-500 not-italic">{designTemplate.id}</span></p>
        </motion.div>

        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate(`/product/design-library/${designTemplate.id}/edit`)}
            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-2 border-slate-100 dark:border-slate-800 shadow-xl px-8 h-12 rounded-xl group transition-all duration-300 font-black uppercase tracking-widest text-xs"
          >
            <Edit className="w-4 h-4 mr-2 text-indigo-500" />
            Refine Blueprint
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Visual Manifestations */}
        <div className="lg:col-span-12 xl:col-span-8 space-y-8">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden min-h-[500px] flex flex-col italic-none">
            <div className="absolute top-0 right-0 w-full h-full bg-slate-500/5 pointer-events-none" />

            <div className="flex items-center justify-between mb-8 relative z-10 px-2">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Virtual Manifestations</h2>
                  <p className="text-slate-400 text-sm font-medium">Interactive renders and baseline captures</p>
                </div>
              </div>
              {model3D && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/10 text-indigo-600 text-[10px] font-black uppercase tracking-widest">
                  <Activity className="w-3.5 h-3.5" /> Simulation-Ready
                </div>
              )}
            </div>

            <div className="flex-1 rounded-[2rem] overflow-hidden bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800 relative group/viewer flex items-center justify-center">
              {designTemplate.media && designTemplate.media.length > 0 ? (
                <div className="w-full h-full">
                  {model3D ? (
                    <div className="w-full h-full min-h-[400px]">
                      <ThreeModelViewer src={model3D} style={{ height: '100%', minHeight: 400 }} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-full overflow-y-auto custom-scrollbar">
                      {designTemplate.media.map((src, index) => {
                        const resolved = resolveMediaSrc(src);
                        if (isImageFile(resolved)) {
                          return (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.1 }}
                              className="relative group/img rounded-2xl overflow-hidden shadow-lg border-2 border-white dark:border-slate-700 aspect-video flex-shrink-0"
                            >
                              <img src={resolved} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                                <Button variant="secondary" size="sm" className="bg-white/20 backdrop-blur-md border-0 text-white rounded-xl">
                                  <Maximize2 className="w-4 h-4 mr-2" /> Expand
                                </Button>
                              </div>
                            </motion.div>
                          );
                        }
                        return (
                          <div key={index} className="p-8 rounded-3xl bg-white dark:bg-slate-900 flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200 dark:border-slate-800 shadow-sm">
                            <Package className="w-12 h-12 text-slate-200 mb-4" />
                            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Metadata Asset</p>
                            <a href={resolved} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-500 font-bold hover:underline mb-2">
                              Access Resource <ArrowUpRight className="w-4 h-4" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-300">
                  <ImageIcon className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-sm font-black uppercase tracking-widest opacity-40 italic">Awaiting Media Payload</p>
                </div>
              )}
            </div>

            {model3D && (
              <div className="absolute bottom-12 right-12 z-20">
                <div className="flex items-center gap-2 p-2 bg-black/20 backdrop-blur-md rounded-2xl ring-1 ring-white/10">
                  <Button size="icon" variant="ghost" className="w-10 h-10 text-white hover:bg-white/10"><Maximize2 className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="w-10 h-10 text-white hover:bg-white/10"><Share2 className="w-4 h-4" /></Button>
                  <Button size="icon" variant="ghost" className="w-10 h-10 text-white hover:bg-white/10"><Download className="w-4 h-4" /></Button>
                </div>
              </div>
            )}
          </Card>

          {model3D && (
            <Card className="p-8 rounded-[3rem] bg-slate-900 text-white border-0 shadow-2xl relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full -mr-32 -mb-32 blur-3xl group-hover:scale-110 transition-transform duration-700" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 text-white flex items-center justify-center">
                    <Activity className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black tracking-tight">Physics Sandbox</h3>
                    <p className="text-white/40 text-sm font-medium">Kinetic interaction via Ammo.js simulation engine</p>
                  </div>
                </div>
                <div className="rounded-[2rem] overflow-hidden border border-white/10 shadow-inner h-[500px]">
                  <PhysicsSandbox modelUrl={model3D} />
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Metadata & Logistics */}
        <div className="lg:col-span-12 xl:col-span-4 space-y-8 italic-none">
          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl">
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-8 flex items-center gap-3">
              <Info className="w-5 h-5 text-indigo-500" />
              Core Architecture
            </h2>

            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Classification</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span className="text-sm font-black text-slate-700 dark:text-slate-300">{designTemplate.type}</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Lifecycle Status</p>
                  <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ring-1 inline-block ${designTemplate.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' :
                      designTemplate.status === 'Archived' ? 'bg-slate-500/10 text-slate-600 ring-slate-500/20' :
                        'bg-amber-500/10 text-amber-600 ring-amber-500/20'
                    }`}>
                    {designTemplate.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Vision Statement</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed italic border-l-4 border-slate-100 dark:border-slate-800 pl-4 py-1">
                  {designTemplate.description || "No architectural notes recorded for this vision."}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Metadata Tags</p>
                <div className="flex flex-wrap gap-2">
                  {designTemplate.tags.length > 0 ? designTemplate.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg">
                      {tag}
                    </span>
                  )) : (
                    <span className="text-[10px] text-slate-300 italic">No semantic tags assigned.</span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-8 rounded-[3rem] bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 shadow-2xl relative overflow-hidden italic-none">
            <div className="absolute top-0 right-0 w-full h-full bg-indigo-500/5 pointer-events-none" />
            <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight mb-8 flex items-center gap-3">
              <Boxes className="w-5 h-5 text-indigo-500" />
              Structural Scope
            </h2>

            <div className="space-y-8 relative z-10">
              <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800">
                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Applicable Architectures</p>
                <div className="flex flex-wrap gap-2">
                  {designTemplate.applicableProducts && designTemplate.applicableProducts.length > 0 ? (
                    designTemplate.applicableProducts.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-700 dark:text-slate-300">
                        <Box className="w-3 h-3 text-indigo-400" />
                        {item}
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 w-full">
                      <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-2">
                        <Info className="w-4 h-4 text-slate-300" />
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Global Applicability</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 flex items-center justify-center">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-slate-400">Mutation Ref</span>
                      <span className="text-xs font-black text-slate-700 dark:text-white">{designTemplate.version}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300" />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black uppercase text-slate-400">Vault Sync</span>
                      <span className="text-xs font-black text-slate-700 dark:text-white">
                        {designTemplate.lastUpdated ? new Date(designTemplate.lastUpdated).toLocaleDateString() : 'Baseline'}
                      </span>
                    </div>
                  </div>
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DesignDetailsPage;