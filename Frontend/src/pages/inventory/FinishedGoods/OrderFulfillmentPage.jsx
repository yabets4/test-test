import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, ShoppingCart, CheckCircle, AlertCircle, Search,
  ArrowRight, Box, Clock, User, ChevronRight, Activity,
  ShieldCheck, Database, Truck, Sparkles, Cpu, Layers
} from 'lucide-react';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';
import { useOrders, useUpdateOrder } from '../hooks/useOrders';
import { useFinishedGoodsList, useFulfillOrderItems } from '../hooks/useFinishedGoods';
import { useLocation, useNavigate } from 'react-router-dom';

const OrderFulfillmentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const orderIdFromUrl = searchParams.get('orderId');

  const [selectedOrderId, setSelectedOrderId] = useState(orderIdFromUrl || null); // Note: This will now match order_id string
  const [fulfillmentLoading, setFulfillmentLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: '' });

  const { data: ordersResponse, isLoading: ordersLoading, error: ordersError } = useOrders();
  const { data: finishedGoodsResponse, isLoading: goodsLoading } = useFinishedGoodsList();
  const updateOrderMutation = useUpdateOrder();
  const fulfillItemsMutation = useFulfillOrderItems();

  const ordersList = useMemo(() => {
    return Array.isArray(ordersResponse) ? ordersResponse : (ordersResponse?.data || []);
  }, [ordersResponse]);

  const finishedGoodsList = useMemo(() => {
    return Array.isArray(finishedGoodsResponse) ? finishedGoodsResponse : (finishedGoodsResponse?.data || []);
  }, [finishedGoodsResponse]);

  const filteredOrders = useMemo(() => {
    return ordersList.filter(order =>
      order.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.order_id?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [ordersList, searchTerm]);

  const selectedOrder = useMemo(() =>
    ordersList.find(o => String(o.order_id) === String(selectedOrderId)),
    [ordersList, selectedOrderId]
  );

  const checkStockAvailability = (orderItems) => {
    if (!finishedGoodsList) return { allAvailable: false, details: [] };

    const details = (orderItems || []).map(item => {
      const prodId = item.productId || item.product_id;
      const prodName = item.product_name || item.name;
      const itemSku = item.sku;

      // Match by Product ID, SKU, or Name across all finished product entries
      const matchingGoods = finishedGoodsList.filter(fg =>
        (prodId && (fg.product_id === prodId || fg.sku === prodId || fg.finished_product_id === prodId)) ||
        (itemSku && fg.sku === itemSku) ||
        (prodName && fg.product_name?.toLowerCase() === prodName?.toLowerCase())
      );

      const totalStock = matchingGoods.reduce((sum, fg) => sum + (fg.quantity || 0), 0);
      const isAvailable = totalStock >= item.quantity;

      return {
        ...item,
        isAvailable,
        currentStock: totalStock,
        productDisplayName: prodName || matchingGoods[0]?.product_name || 'Unknown Asset'
      };
    });

    const allAvailable = details.every(item => item.isAvailable);
    return { allAvailable, details };
  };

  const handleFulfillOrder = async (orderId) => {
    setFulfillmentLoading(true);
    try {
      const orderToFulfill = ordersList.find(o => String(o.order_id) === String(orderId));
      if (orderToFulfill) {
        // 1. Deduct Stock from Finished Goods
        await fulfillItemsMutation.mutateAsync(orderToFulfill.items || []);
      }

      // 2. Update Order Status
      await updateOrderMutation.mutateAsync({
        orderId: orderId,
        data: { status: 'Fulfilled' }
      });

      setModalContent({
        title: 'Dispatch Successful',
        message: 'Order items deducted from inventory and status updated to Fulfilled.',
        type: 'success'
      });
      setModalOpen(true);
    } catch (err) {
      setModalContent({
        title: 'Fulfillment Logic Error',
        message: err.message || 'Critical error during logistics update sequence.',
        type: 'error'
      });
      setModalOpen(true);
    } finally {
      setFulfillmentLoading(false);
    }
  };

  if (ordersLoading || goodsLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 gap-6">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          <Truck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-500 animate-pulse" size={32} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 animate-pulse italic">Synchronizing Logistics Terminal...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-emerald-500/20 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-blue-500/20 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto h-full flex flex-col">
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <Truck className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Deployment <span className="text-emerald-600 dark:text-emerald-400">Logistics</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-emerald-500" /> Active Fulfillment Terminal 07
            </p>
          </motion.div>

          <div className="w-full lg:w-96">
            <div className="relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={20} />
              <input
                type="text"
                placeholder="QUERY DEPLOYMENT SIGNAL..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-14 pl-14 pr-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl border border-white/50 dark:border-slate-700/50 rounded-2xl font-black italic text-[10px] uppercase tracking-widest focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-300"
              />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
          {/* Order Queue (Left Pane) */}
          <div className="lg:col-span-4 h-[calc(100vh-300px)] overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-4">
              <AnimatePresence>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order, idx) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => setSelectedOrderId(order.order_id)}
                      className={`group p-5 rounded-[2rem] border transition-all cursor-pointer relative overflow-hidden ${selectedOrderId === order.order_id
                        ? 'bg-emerald-500/10 border-emerald-500 shadow-lg shadow-emerald-500/10 scale-[1.02]'
                        : 'bg-white/40 dark:bg-slate-800/40 border-white/50 dark:border-slate-700/50 hover:border-emerald-500/50'
                        }`}
                    >
                      <div className="flex justify-between items-start mb-4 relative z-10">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Queue ID: {order.order_id}</p>
                          <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tight">{order.customer_name}</h4>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest italic border ${order.status === 'Fulfilled'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                          }`}>
                          {order.status}
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase italic relative z-10">
                        <span className="flex items-center gap-1"><Clock size={12} /> {new Date(order.order_date).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1 text-emerald-500"><Layers size={12} /> {order.items?.length || 0} Assets</span>
                      </div>
                      <div className={`absolute bottom-0 left-0 h-1 bg-emerald-500 transition-all duration-500 ${selectedOrderId === order.order_id ? 'w-full' : 'w-0'}`} />
                    </motion.div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center p-12 text-slate-400 italic">
                    <Database size={40} className="mb-4 opacity-20" />
                    <p className="text-[10px] uppercase font-black tracking-widest">No Active Signals</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Details Pane (Right) */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {selectedOrder ? (
                <motion.div
                  key={selectedOrder.order_id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full"
                >
                  <div className="bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700 shadow-2xl overflow-hidden h-full flex flex-col">
                    <div className="p-8 border-b border-white dark:border-slate-700/50 bg-slate-950/5">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <ShoppingCart className="text-emerald-500" size={24} />
                            <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                              Asset Deployment Dossier
                            </h2>
                          </div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic flex items-center gap-2">
                            <ShieldCheck size={12} className="text-emerald-500" /> SIG: {selectedOrder.order_id} // Sector: {selectedOrder.customer_name}
                          </p>
                        </div>
                        {selectedOrder.status !== 'Fulfilled' && (
                          <button
                            onClick={() => handleFulfillOrder(selectedOrder.order_id)}
                            disabled={fulfillmentLoading || !checkStockAvailability(selectedOrder.items || []).allAvailable}
                            className="px-8 py-4 bg-emerald-600 dark:bg-emerald-500 text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center gap-3 group transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:grayscale"
                          >
                            {fulfillmentLoading ? <LoadingSpinner size="sm" /> : <CheckCircle size={18} className="group-hover:rotate-12 transition-transform" />}
                            Initiate Fulfillment
                          </button>
                        )}
                        <button
                          onClick={() => navigate(`/crm/orders/${selectedOrder.order_id || selectedOrder.id}`)}
                          className="px-6 py-4 bg-white/20 dark:bg-slate-800/20 backdrop-blur-3xl border border-white/50 dark:border-slate-700/50 rounded-2xl text-[10px] font-black uppercase tracking-widest italic flex items-center gap-2"
                        >
                          View Sales Order
                        </button>
                      </div>
                    </div>

                    <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                        <div className="p-6 rounded-[2rem] bg-slate-950/5 border border-white dark:border-slate-700">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-4">Client Parameters</p>
                          <div className="space-y-4">
                            <div className="flex items-center gap-3">
                              <User size={16} className="text-emerald-500" />
                              <span className="text-xs font-black dark:text-white italic">{selectedOrder.customer_name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <Clock size={16} className="text-emerald-500" />
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 italic">LOGGED: {new Date(selectedOrder.order_date).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="p-6 rounded-[2rem] bg-slate-950/5 border border-white dark:border-slate-700 flex flex-col justify-center items-center text-center">
                          <Activity size={24} className="text-emerald-500 mb-2 animate-pulse" />
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Signal Integrity</p>
                          <p className="text-lg font-black text-slate-900 dark:text-white italic tracking-tighter">NOMINAL</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] italic px-2">Requested Component Matrix:</h3>
                        <div className="space-y-4">
                          {checkStockAvailability(selectedOrder.items || []).details.map((item, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.1 + idx * 0.05 }}
                              className="p-5 rounded-[2rem] bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-900 shadow-sm flex items-center justify-between group overflow-hidden relative"
                            >
                              <div className="flex items-center gap-6 relative z-10">
                                <div className="p-4 bg-slate-100 dark:bg-slate-900 rounded-2xl group-hover:bg-emerald-500/10 transition-colors">
                                  <Box size={20} className="text-slate-400 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
                                </div>
                                <div>
                                  <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">{item.productDisplayName}</p>
                                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic">{item.productId || item.product_id || 'SIG-ARCH'}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-8 relative z-10">
                                <div className="text-right">
                                  <p className="text-[8px] font-black text-slate-300 uppercase italic">Requirement</p>
                                  <p className="text-lg font-black text-slate-900 dark:text-white font-mono tracking-tighter italic">{item.quantity} U</p>
                                </div>
                                <div className={`flex flex-col items-end min-w-[100px] p-3 rounded-xl border ${item.isAvailable ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}>
                                  <div className="flex items-center gap-1.5 mb-1">
                                    {item.isAvailable ? <ShieldCheck size={12} className="text-emerald-500" /> : <AlertCircle size={12} className="text-rose-500" />}
                                    <span className={`text-[8px] font-black uppercase italic ${item.isAvailable ? 'text-emerald-500' : 'text-rose-500'}`}>
                                      {item.isAvailable ? 'Available' : 'Insufficient'}
                                    </span>
                                  </div>
                                  <p className="text-[10px] font-black dark:text-white font-mono">{item.currentStock} Units</p>
                                </div>
                              </div>
                              <div className={`absolute left-0 top-0 h-full w-1 ${item.isAvailable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center bg-white/20 dark:bg-slate-800/20 backdrop-blur-md rounded-[3rem] border border-white/50 dark:border-slate-700/50 p-12 text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                    className="relative mb-8"
                  >
                    <div className="p-12 bg-white/40 dark:bg-slate-900/40 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700">
                      <Truck size={80} className="text-slate-300 dark:text-slate-700" />
                    </div>
                  </motion.div>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter mb-4">Awaiting Signal Link</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic max-w-xs leading-relaxed">
                    Select a subject signature from the left matrix to initiate the deployment validation sequence.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={() => setModalOpen(false)} />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative z-10 w-full max-w-lg">
              <Alert
                type={modalContent.type}
                title={modalContent.title}
                message={modalContent.message}
                onClose={() => setModalOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OrderFulfillmentPage;