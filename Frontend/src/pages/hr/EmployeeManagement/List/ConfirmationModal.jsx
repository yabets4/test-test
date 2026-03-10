// pages/hr/EmployeeManagement/List/ConfirmationModal.jsx

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, PowerOff, Power, TrendingUp, X, ShieldAlert, Zap } from 'lucide-react';
import Button from '../../../../components/ui/Button';

const ConfirmationModal = ({
	isOpen,
	onClose,
	selectedEmployee,
	modalActionType,
	onConfirm,
	loading,
}) => {
	const isDeactivate = modalActionType === 'deactivate';
	const isPromote = modalActionType === 'promote';

	return (
		<AnimatePresence>
			{isOpen && (
				<div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onClose}
						className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
					/>

					<motion.div
						initial={{ opacity: 0, scale: 0.9, y: 20 }}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={{ opacity: 0, scale: 0.9, y: 20 }}
						className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 dark:border-slate-800"
					>
						{/* Status Header */}
						<div className={`h-2 w-full ${isDeactivate ? 'bg-rose-500' : 'bg-emerald-500'}`} />

						<div className="p-8 lg:p-12">
							<div className="flex justify-between items-start mb-8">
								<div className={`p-4 rounded-2xl ${isDeactivate ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
									{isDeactivate ? <ShieldAlert size={32} /> : isPromote ? <Zap size={32} /> : <Power size={32} />}
								</div>
								<button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
									<X size={24} />
								</button>
							</div>

							<h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4 leading-none">
								Authorize <span className={isDeactivate ? 'text-rose-500' : 'text-emerald-500'}>{modalActionType}</span> Protocol
							</h2>

							<div className="space-y-6 mb-10">
								<div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
									<p className="text-xs font-black text-slate-400 uppercase tracking-widest italic mb-2">Subject Identification</p>
									<p className="text-lg font-bold text-slate-800 dark:text-slate-200 italic">
										{selectedEmployee?.fullName || 'Unknown Personnel'}
									</p>
									<p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Registry Node: {selectedEmployee?.employee_id || 'N/A'}</p>
								</div>

								<p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic leading-relaxed">
									{isDeactivate
										? "Proceeding with deactivation will immediately sever all active neural links and system access credentials. This action is logged and flagged for compliance review."
										: isPromote
											? "Promotion protocol will escalate the subject's access tier and authority level. Ensure all performance benchmarks have been validated before confirmation."
											: "Re-activating this identity will restore all standard operational credentials and module access. The subject's status will return to Active."
									}
								</p>
							</div>

							<div className="flex flex-col sm:flex-row gap-4">
								<motion.button
									whileHover={{ scale: 1.02 }}
									whileTap={{ scale: 0.98 }}
									onClick={onClose}
									disabled={loading}
									className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-black uppercase tracking-widest italic text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
								>
									Aborted
								</motion.button>
								<motion.button
									whileHover={{ scale: 1.02 }}
									whileTap={{ scale: 0.98 }}
									onClick={onConfirm}
									disabled={loading}
									className={`flex-1 px-8 py-4 rounded-2xl text-white text-xs font-black uppercase tracking-widest italic flex items-center justify-center gap-3 shadow-xl ${isDeactivate ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/20' : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20'
										}`}
								>
									{loading ? (
										<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
									) : (
										<>
											{isDeactivate ? <PowerOff size={18} /> : isPromote ? <TrendingUp size={18} /> : <Power size={18} />}
											Confirm
										</>
									)}
								</motion.button>
							</div>
						</div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>
	);
};

export default ConfirmationModal;