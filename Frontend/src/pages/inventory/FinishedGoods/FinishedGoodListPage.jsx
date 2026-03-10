import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Edit, Trash2, Eye, Box, Package, Sparkles, Filter,
  ChevronRight, AlertCircle, Cpu, LayoutGrid, Layers, Database
} from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import ModalWithForm from '../../../components/ui/modal';
import { useFinishedGoodsList, useDeleteFinishedGood } from '../hooks/useFinishedGoods';

const FinishedGoodCard = ({ item, navigate, onDelete }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    whileHover={{ y: -5 }}
    className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2rem] border border-white dark:border-slate-700/50 p-6 shadow-xl relative overflow-hidden group"
  >
    <div className="absolute top-0 right-0 p-8 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors pointer-events-none" />

    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg">
        <Package size={20} />
      </div>
      <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-widest italic rounded-full border shadow-sm ${item.quantity <= item.min_stock_level
        ? 'bg-rose-500/10 text-rose-500 border-rose-500/20'
        : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
        }`}>
        {item.quantity <= item.min_stock_level ? 'Critical Level' : 'Nominal Level'}
      </span>
    </div>

    <div className="mb-6">
      <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-tight mb-1 group-hover:text-blue-500 transition-colors">
        {item.product_name}
      </h3>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest italic">{item.category}</p>
    </div>

    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="p-3 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-white dark:border-slate-800">
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Stock Balance</p>
        <p className="text-sm font-black text-slate-900 dark:text-white font-mono">{item.quantity} UNITS</p>
      </div>
      <div className="p-3 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-white dark:border-slate-800">
        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Unit Value</p>
        <p className="text-sm font-black text-blue-500 font-mono">${Number(item.selling_price ?? 0).toFixed(2)}</p>
      </div>
    </div>

    <div className="flex items-center gap-2 pt-4 border-t border-slate-200 dark:border-slate-700/50">
      <button
        onClick={() => navigate(`/inventory/finished-goods/${item.finished_product_id}`)}
        className="flex-1 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-[10px] font-black uppercase tracking-widest italic flex items-center justify-center gap-2 hover:opacity-90 transition-all"
      >
        <Eye size={12} /> Dossier
      </button>
      <button
        onClick={() => navigate(`/inventory/finished-goods/${item.finished_product_id}/edit`)}
        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-indigo-500 transition-all shadow-sm"
      >
        <Edit size={14} />
      </button>
      <button
        onClick={() => onDelete(item)}
        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 transition-all shadow-sm"
      >
        <Trash2 size={14} />
      </button>
    </div>
  </motion.div>
);

const FinishedGoodListPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const { data: listData, isLoading, error } = useFinishedGoodsList();
  const deleteMutation = useDeleteFinishedGood();

  const finishedGoods = useMemo(() => {
    return Array.isArray(listData) ? listData : (listData?.data || []);
  }, [listData]);

  const filteredFinishedGoods = useMemo(() => {
    if (!searchTerm) return finishedGoods;
    const term = searchTerm.toLowerCase();
    return finishedGoods.filter(item =>
      item.product_name?.toLowerCase().includes(term) ||
      item.productCode?.toLowerCase().includes(term) ||
      item.sku?.toLowerCase().includes(term) ||
      item.category?.toLowerCase().includes(term)
    );
  }, [finishedGoods, searchTerm]);

  const handleDeleteClick = (item) => {
    setItemToDelete(item);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      try {
        await deleteMutation.mutateAsync(itemToDelete.finished_product_id);
        setIsDeleteModalOpen(false);
        setItemToDelete(null);
      } catch (err) {
        console.error('Error deleting finished good:', err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Synchronizing Product Matrix...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.2, 0.4, 0.2] }}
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
                <LayoutGrid className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Product <span className="text-blue-600 dark:text-blue-400">Matrix</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-blue-500" /> Asset Intelligence Registry 01
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-auto"
          >
            <button
              onClick={() => navigate('/inventory/finished-goods/new')}
              className="w-full lg:w-auto px-10 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              Enroll New Asset
            </button>
          </motion.div>
        </header>

        {/* Global Control Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 p-4 mb-12 shadow-2xl flex flex-col md:flex-row gap-4"
        >
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
            <input
              type="text"
              placeholder="QUERY PRODUCT MATRIX..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-16 pl-14 pr-8 bg-white/50 dark:bg-slate-900/50 border-none rounded-[1.5rem] font-black italic text-xs uppercase tracking-widest focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-300"
            />
          </div>
          <button className="h-16 px-8 rounded-[1.5rem] bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 border border-slate-800 dark:border-slate-200 shadow-xl group hover:bg-blue-600 dark:hover:bg-blue-50 transition-colors">
            <Filter size={18} className="group-hover:rotate-180 transition-transform duration-500" />
            Active Filters
          </button>
        </motion.div>

        {error && (
          <div className="p-8 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-4 mb-12">
            <AlertCircle size={24} />
            <p className="text-sm font-black uppercase tracking-widest italic">{error.message || 'Fatal Matrix Desync Encountered'}</p>
          </div>
        )}

        {/* Desktop Data Matrix */}
        <div className="hidden xl:block">
          <Table
            data={filteredFinishedGoods}
            className="w-full"
            columns={[
              {
                header: 'Asset Identification',
                accessor: 'product_name',
                render: (row) => (
                  <div className="flex items-center gap-5 py-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black italic shadow-lg group-hover:scale-110 transition-transform">
                      {row.product_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-1 group-hover:text-blue-500 transition-colors cursor-pointer" onClick={() => navigate(`/inventory/finished-goods/${row.finished_product_id}`)}>
                        {row.product_name}
                      </p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] italic">#{row.sku || row.productCode}</p>
                    </div>
                  </div>
                )
              },
              {
                header: 'Classification',
                accessor: 'category',
                render: (row) => (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-400">
                      <Layers size={14} />
                    </div>
                    <span className="text-[10px] font-black text-slate-600 dark:text-slate-300 uppercase italic tracking-widest">{row.category}</span>
                  </div>
                )
              },
              {
                header: 'Spatial & Batch Hub',
                accessor: 'location',
                render: (row) => (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-3">
                      <MapPin size={14} className="text-blue-500" />
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase italic tracking-tight truncate max-w-[150px]">{row.location || 'UNASSIGNED'}</span>
                    </div>
                    {row.lot_number && (
                      <div className="flex items-center gap-3">
                        <Layers size={14} className="text-indigo-400" />
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{row.lot_number}</span>
                      </div>
                    )}
                  </div>
                )
              },
              {
                header: 'Inventory Signal',
                accessor: 'quantity',
                render: (row) => (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-10 bg-slate-100 dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800">
                      <span className="text-[10px] font-black text-slate-400 uppercase italic px-2">Qty</span>
                      <span className={`text-xs font-black px-4 py-1 rounded-lg ${row.quantity <= row.min_stock_level ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                        }`}>
                        {row.quantity}
                      </span>
                    </div>
                  </div>
                )
              },
              {
                header: 'Executive Actions',
                render: (row) => (
                  <div className="flex items-center justify-end gap-3 pr-4">
                    <motion.button
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => navigate(`/inventory/finished-goods/${row.finished_product_id}`)}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-500 shadow-xl"
                    >
                      <Eye size={18} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => navigate(`/inventory/finished-goods/${row.finished_product_id}/edit`)}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-500 shadow-xl"
                    >
                      <Edit size={18} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1, y: -2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleDeleteClick(row)}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-rose-500 shadow-xl"
                    >
                      <Trash2 size={18} />
                    </motion.button>
                  </div>
                )
              }
            ]}
          />
        </div>

        {/* Mobile/Tablet Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:hidden gap-8 mb-12">
          <AnimatePresence>
            {filteredFinishedGoods.map(item => (
              <FinishedGoodCard
                key={item.finished_product_id}
                item={item}
                navigate={navigate}
                onDelete={handleDeleteClick}
              />
            ))}
          </AnimatePresence>
        </div>

        {filteredFinishedGoods.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="p-8 bg-slate-900/5 dark:bg-white/5 rounded-[3rem] mb-6 border border-slate-200 dark:border-slate-800">
              <Box size={80} className="text-slate-300 dark:text-slate-700" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-2">Matrix Exhausted</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No matching signatures detected in current sector.</p>
          </motion.div>
        )}
      </div>

      {/* Verification Gateway (Delete Modal) */}
      <ModalWithForm
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Access Restriction"
      >
        <div className="p-8">
          <div className="w-20 h-20 rounded-[2.5rem] bg-rose-500/10 flex items-center justify-center text-rose-500 mx-auto mb-8 animate-pulse border border-rose-500/20">
            <Trash2 size={32} />
          </div>
          <h3 className="text-center text-xl font-black text-slate-950 dark:text-white uppercase italic tracking-tighter mb-4 leading-none">
            Decommission Subject?
          </h3>
          <p className="text-center text-xs font-bold text-slate-400 uppercase italic tracking-widest leading-relaxed mb-8 max-w-xs mx-auto">
            You are about to purge <span className="text-rose-500 font-black">"{itemToDelete?.product_name}"</span> from the high-level registry. This protocol is irreversible.
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="flex-1 px-6 py-4 rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-400 font-black uppercase text-[10px] tracking-widest italic hover:text-slate-600 transition-colors"
            >
              Protocol Abort
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 px-6 py-4 rounded-2xl bg-rose-500 text-white font-black uppercase text-[10px] tracking-widest italic shadow-xl shadow-rose-500/20 hover:bg-rose-600 transition-colors"
            >
              Confirm Purge
            </button>
          </div>
        </div>
      </ModalWithForm>
    </div>
  );
};

export default FinishedGoodListPage;
