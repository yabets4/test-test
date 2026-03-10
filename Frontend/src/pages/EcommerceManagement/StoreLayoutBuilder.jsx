import React from 'react';
import { motion } from 'framer-motion';
import { Layout, ArrowLeft, Sparkles, Clock, Hammer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';

const StoreLayoutBuilderPlaceholder = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 overflow-hidden relative">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
            </div>

            <div className="max-w-2xl w-full text-center relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="mb-12 inline-flex items-center justify-center"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
                        <div className="p-8 bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl border border-white dark:border-slate-800 relative z-10">
                            <Layout className="w-16 h-16 text-indigo-500" />
                        </div>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                            className="absolute -top-4 -right-4 p-3 bg-amber-500 text-white rounded-2xl shadow-lg border-4 border-white dark:border-slate-950"
                        >
                            <Hammer size={24} />
                        </motion.div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-6"
                >
                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                        Layout <span className="text-indigo-500">Builder</span>
                    </h1>
                    <div className="flex items-center justify-center gap-4">
                        <div className="h-px w-12 bg-slate-200 dark:bg-slate-800" />
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-indigo-500 italic">Coming Soon</span>
                        <div className="h-px w-12 bg-slate-200 dark:bg-slate-800" />
                    </div>

                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic max-w-lg mx-auto leading-loose">
                        We're architecting a next-generation drag-and-drop experience. Soon you'll be able to build world-class storefronts with zero code.
                    </p>

                    <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Button
                            onClick={() => navigate('/commerce/config')}
                            className="px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl flex items-center gap-3 group transition-all"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                            Return to Settings
                        </Button>

                        <div className="px-8 py-4 bg-white dark:bg-slate-900 text-slate-400 border border-slate-200 dark:border-slate-800 font-black uppercase text-[10px] tracking-widest italic rounded-2xl flex items-center gap-3">
                            <Clock size={16} />
                            In Development
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                    {[
                        { icon: Sparkles, label: 'AI Assisted' },
                        { icon: Layout, label: 'Drag & Drop' },
                        { icon: Clock, label: 'Real-time' }
                    ].map((item, i) => (
                        <div key={i} className="p-6 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white dark:border-slate-800">
                            <div className="flex items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
                                <item.icon size={16} />
                                <span className="text-[10px] font-black uppercase tracking-widest italic">{item.label}</span>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default StoreLayoutBuilderPlaceholder;
