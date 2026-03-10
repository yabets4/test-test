// pages/InventoryManagement/RawMaterialReportsPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';
import { FileText, PieChart, Activity, AlertTriangle, Download, Database, Zap, Cpu } from 'lucide-react';
import ReportFilters from './reports/ReportFilters';
import Table from '../../../components/ui/Table';
import { useRawMaterialsList } from '../hooks/useRawMaterials';
import { useRawMaterialMovements } from '../hooks/useRawMaterialMovements';
import { exportToCsv } from './reports/exportCsv';

const RawMaterialReportsPage = () => {
	const [loading, setLoading] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [modalContent, setModalContent] = useState({ title: '', message: '', type: '' });

	const [reportType, setReportType] = useState('stockSummary');
	const [filters, setFilters] = useState({
		rawMaterialId: '',
		category: '',
		startDate: '',
		endDate: '',
		movementType: ''
	});
	const [reportData, setReportData] = useState([]);

	const reportTypeOptions = [
		{ value: 'stockSummary', label: 'STOCK SUMMARY MATRIX' },
		{ value: 'movementHistory', label: 'TEMPORAL FLUX LOG' },
		{ value: 'lowStockAlerts', label: 'CRITICAL DEPLETION ALERTS' },
	];

	const { data: materialsRes, isLoading: materialsLoading } = useRawMaterialsList();
	const { data: movementsRes, isLoading: movementsLoading } = useRawMaterialMovements();

	const materialsList = materialsRes?.data || materialsRes || [];
	const movementsList = movementsRes?.data || movementsRes || [];

	const normalizedMaterials = useMemo(() => materialsList.map(rm => ({
		id: rm.id || rm.raw_material_id,
		name: rm.name,
		category: rm.category || rm.category_id,
		uom: rm.uom,
		costPrice: rm.cost_price != null ? Number(rm.cost_price) : (rm.costPrice != null ? Number(rm.costPrice) : null),
		currentStock: rm.current_stock != null ? Number(rm.current_stock) : (rm.currentStock != null ? Number(rm.currentStock) : null),
		minStockLevel: rm.minimum_stock != null ? Number(rm.minimum_stock) : (rm.min_stock_level != null ? Number(rm.min_stock_level) : (rm.minStockLevel != null ? Number(rm.minStockLevel) : null)),
		location: rm.location || rm.storage_location || null,
		raw: rm
	})), [materialsList]);

	const normalizedMovements = useMemo(() => movementsList.map(mov => ({
		id: mov.movement_id || mov.id,
		rawMaterialId: mov.raw_material_id || mov.rawMaterialId,
		movementType: mov.movement_type || mov.movementType,
		quantity: mov.quantity != null ? Number(mov.quantity) : (mov.qty != null ? Number(mov.qty) : null),
		uom: mov.uom || mov.unit,
		movementDate: mov.movement_date || mov.movementDate,
		fromLocation: mov.from_location || mov.fromLocation,
		toLocation: mov.to_location || mov.toLocation,
		responsiblePerson: mov.responsible_person || mov.responsiblePerson,
		notes: mov.notes,
		raw: mov
	})), [movementsList]);

	const rawMaterialOptions = useMemo(() => [{ value: '', label: 'ALL SUBJECTS' }, ...normalizedMaterials.map(rm => ({ value: rm.id, label: `${rm.name.toUpperCase()} (${rm.id})` }))], [normalizedMaterials]);
	const categoryOptions = useMemo(() => [{ value: '', label: 'ALL CLASSES' }, ...[...new Set(normalizedMaterials.map(rm => rm.category).filter(Boolean))].map(cat => ({ value: cat, label: String(cat).toUpperCase() }))], [normalizedMaterials]);
	const movementTypeOptions = [{ value: '', label: 'ALL VECTORS' }, { value: 'Inbound', label: 'INBOUND' }, { value: 'Outbound', label: 'OUTBOUND' }, { value: 'Transfer', label: 'TRANSFER' }, { value: 'Adjustment', label: 'ADJUSTMENT' }];

	const generateReport = async () => {
		setLoading(true);
		await new Promise(resolve => setTimeout(resolve, 300));

		const materials = normalizedMaterials || [];
		const movements = normalizedMovements || [];
		let data = [];

		switch (reportType) {
			case 'stockSummary':
				data = materials.filter(rm => {
					const matchesMaterial = filters.rawMaterialId ? rm.id === filters.rawMaterialId : true;
					const matchesCategory = filters.category ? rm.category === filters.category : true;
					return matchesMaterial && matchesCategory;
				}).map(rm => ({
					id: rm.id,
					name: rm.name,
					category: rm.category,
					uom: rm.uom,
					costPrice: rm.costPrice,
					currentStock: rm.currentStock,
					minStockLevel: rm.minStockLevel,
					location: rm.location || 'UNASSIGNED',
					status: (rm.currentStock != null && rm.minStockLevel != null) ? (rm.currentStock <= rm.minStockLevel ? 'CRITICAL' : 'STABLE') : 'UNKNOWN'
				}));
				break;

			case 'movementHistory':
				data = movements.filter(mov => {
					const matchesMaterial = filters.rawMaterialId ? mov.rawMaterialId === filters.rawMaterialId : true;
					const matchesMovementType = filters.movementType ? mov.movementType === filters.movementType : true;
					const movementDate = new Date(mov.movementDate);
					const startDate = filters.startDate ? new Date(filters.startDate) : null;
					const endDate = filters.endDate ? new Date(filters.endDate) : null;
					const matchesDateRange = (!startDate || movementDate >= startDate) && (!endDate || movementDate <= endDate);
					return matchesMaterial && matchesMovementType && matchesDateRange;
				}).map(mov => ({
					id: mov.id,
					rawMaterialId: mov.rawMaterialId,
					rawMaterialName: (normalizedMaterials.find(rm => rm.id === mov.rawMaterialId) || {}).name || 'N/A',
					movementType: mov.movementType,
					quantity: mov.quantity,
					uom: mov.uom,
					movementDate: mov.movementDate,
					fromLocation: mov.fromLocation,
					toLocation: mov.toLocation,
					responsiblePerson: mov.responsiblePerson,
					notes: mov.notes
				}));
				data.sort((a, b) => new Date(b.movementDate) - new Date(a.movementDate));
				break;

			case 'lowStockAlerts':
				data = materials.filter(rm => {
					const current = rm.currentStock;
					const min = rm.minStockLevel;
					return current != null && min != null && current <= min && min > 0;
				}).map(rm => ({
					id: rm.id,
					name: rm.name,
					category: rm.category,
					currentStock: rm.currentStock,
					minStockLevel: rm.minStockLevel,
					uom: rm.uom,
					difference: rm.currentStock - rm.minStockLevel,
					status: 'CRITICAL'
				}));
				break;
		}

		setReportData(data);
		setLoading(false);
	};

	useEffect(() => { generateReport(); }, [reportType, filters, materialsList, movementsList]);

	const handleExportCsv = () => {
		const result = exportToCsv(reportData, reportType);
		setModalContent({
			title: result.success ? 'PROTOCOL SUCCESS' : 'EXPORT FAILURE',
			message: result.message,
			type: result.success ? 'success' : 'error'
		});
		setModalOpen(true);
	};

	if (materialsLoading || movementsLoading) {
		return (
			<div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
				<div className="relative mb-6">
					<div className="w-20 h-20 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin"></div>
					<PieChart className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
				</div>
				<p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Synthesizing Analytics Matrix...</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
			{/* Background Orbs */}
			<div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
				<div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
				<div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full animate-pulse" />
			</div>

			<div className="relative z-10 max-w-[1600px] mx-auto space-y-12">
				<header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
					<motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
						<div className="flex items-center gap-4 mb-4">
							<div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
								<Activity className="w-8 h-8 text-blue-600 dark:text-blue-400" />
							</div>
							<h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
								Quantum <span className="text-blue-600 dark:text-blue-400">Archives</span>
							</h1>
						</div>
						<p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
							<Cpu size={14} className="text-blue-500" /> Material Intelligence & Temporal Inventory Insight
						</p>
					</motion.div>

					<div className="flex gap-4 w-full lg:w-auto">
						<motion.button
							whileHover={{ scale: 1.05, y: -2 }}
							whileTap={{ scale: 0.95 }}
							onClick={handleExportCsv}
							className="flex-1 lg:flex-none px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-[10px] tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group border border-white/10"
						>
							<Download size={18} className="text-blue-500 group-hover:translate-y-1 transition-transform" /> Export CSV Matrix
						</motion.button>
					</div>
				</header>

				<div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
					{/* Filter Sidebar */}
					<div className="lg:col-span-1 space-y-8">
						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl relative overflow-hidden">
							<div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />
							<div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
								<div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg">
									<Zap size={20} />
								</div>
								<h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest">QUERY CTRL</h2>
							</div>

							<ReportFilters
								reportType={reportType}
								setReportType={setReportType}
								filters={filters}
								setFilters={setFilters}
								generateReport={generateReport}
								handleExportCsv={handleExportCsv}
								rawMaterialOptions={rawMaterialOptions}
								categoryOptions={categoryOptions}
								movementTypeOptions={movementTypeOptions}
								reportTypeOptions={reportTypeOptions}
							/>
						</Card>

						{/* Summary KPI Small Cards */}
						<div className="grid grid-cols-1 gap-4">
							<div className="p-6 bg-slate-950 rounded-[2.5rem] border border-white/10 shadow-xl">
								<p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic mb-2">QUERY RESULT COUNT</p>
								<div className="flex items-baseline gap-2">
									<span className="text-4xl font-black italic text-white">{reportData.length}</span>
									<span className="text-[10px] font-black text-blue-500 uppercase">NODES</span>
								</div>
							</div>
						</div>
					</div>

					{/* Result Table */}
					<div className="lg:col-span-3">
						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-hidden relative min-h-[600px]">
							<AnimatePresence mode="wait">
								{loading ? (
									<motion.div
										key="loading"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										className="absolute inset-0 flex flex-col items-center justify-center bg-white/20 dark:bg-slate-900/20 backdrop-blur-sm z-50"
									>
										<div className="w-16 h-16 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4" />
										<p className="text-[10px] font-black uppercase tracking-widest italic text-slate-500">Recalibrating Data Stream...</p>
									</motion.div>
								) : (
									<motion.div
										key="table"
										initial={{ opacity: 0, y: 20 }}
										animate={{ opacity: 1, y: 0 }}
										className="overflow-x-auto"
									>
										<div className="flex items-center gap-4 mb-10 border-b border-slate-200 dark:border-slate-700/50 pb-6">
											<div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-lg">
												<Database size={20} />
											</div>
											<h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest">ARCHIVE OUTPUT</h2>
										</div>

										<Table
											columns={
												reportType === 'stockSummary' ? [
													{ header: 'ID', accessor: 'id', render: (r) => <span className="font-mono text-[10px] font-black text-slate-400">{r.id}</span> },
													{ header: 'DESIGNATION', accessor: 'name', render: (r) => <span className="font-black uppercase italic tracking-tight">{r.name}</span> },
													{ header: 'CLASS', accessor: 'category', render: (r) => <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{r.category}</span> },
													{ header: 'BALANCE', accessor: 'currentStock', render: (r) => <span className="font-black italic text-lg">{r.currentStock} <span className="text-[8px] font-normal">{r.uom}</span></span> },
													{ header: 'MIN_LEVEL', accessor: 'minStockLevel', render: (r) => <span className="text-[10px] font-black text-slate-400 font-mono tracking-widest">{r.minStockLevel}</span> },
													{ header: 'VALUATION', accessor: 'costPrice', render: (r) => <span className="font-black italic text-emerald-500 font-mono text-xs">{r.costPrice?.toFixed(2)}</span> },
													{ header: 'SPATIAL HUB', accessor: 'location', render: (r) => <span className="text-[9px] font-black uppercase italic text-slate-500">{r.location}</span> },
													{
														header: 'STATUS', accessor: 'status', render: (r) => (
															<span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border ${r.status === 'CRITICAL' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
																{r.status}
															</span>
														)
													}
												] : reportType === 'movementHistory' ? [
													{ header: 'FLUX_ID', accessor: 'id', render: (r) => <span className="font-mono text-[10px] font-black text-slate-400">{r.id}</span> },
													{ header: 'SUBJECT', render: (r) => <span className="font-black uppercase italic tracking-tight">{r.rawMaterialName}</span> },
													{
														header: 'VECTOR', accessor: 'movementType', render: (r) => {
															const isOut = r.movementType.includes('Out') || r.movementType.includes('Issue');
															return <span className={`text-[9px] font-black uppercase tracking-widest italic ${isOut ? 'text-rose-500' : 'text-emerald-500'}`}>{r.movementType}</span>
														}
													},
													{ header: 'MAGNITUDE', accessor: 'quantity', render: (r) => <span className="font-black italic">{r.quantity} <span className="text-[8px] font-normal">{r.uom}</span></span> },
													{ header: 'TEMPORAL', accessor: 'movementDate', render: (r) => <span className="text-[10px] font-black text-slate-400 font-mono tracking-tighter">{new Date(r.movementDate).toLocaleDateString()}</span> },
													{ header: 'PATHWAY', render: (r) => <span className="text-[8px] font-black text-slate-500 uppercase italic">{r.fromLocation || 'ORIG'} {"->"} {r.toLocation || 'TARGET'}</span> },
													{ header: 'AUTH', accessor: 'responsiblePerson', render: (r) => <span className="text-[9px] font-black text-blue-500 uppercase italic tracking-widest">{r.responsiblePerson}</span> }
												] : [
													{ header: 'ID', accessor: 'id', render: (r) => <span className="font-mono text-[10px] font-black text-slate-400">{r.id}</span> },
													{ header: 'DESIGNATION', accessor: 'name', render: (r) => <span className="font-black uppercase italic tracking-tight">{r.name}</span> },
													{ header: 'BALANCE', accessor: 'currentStock', render: (r) => <span className="font-black italic text-rose-500">{r.currentStock}</span> },
													{ header: 'MIN_THRESHOLD', accessor: 'minStockLevel', render: (r) => <span className="font-black italic text-slate-300">{r.minStockLevel}</span> },
													{ header: 'VARIANCE', accessor: 'difference', render: (r) => <span className="font-black italic text-rose-600 underline">{r.difference}</span> },
													{
														header: 'STATUS', accessor: 'status', render: (r) => (
															<span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[8px] font-black uppercase tracking-widest">
																{r.status}
															</span>
														)
													}
												]
											}
											data={reportData}
										/>
									</motion.div>
								)}
							</AnimatePresence>
						</Card>
					</div>
				</div>
			</div>

			<AnimatePresence>
				{modalOpen && (
					<div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
						<motion.div
							initial={{ scale: 0.9, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							exit={{ scale: 0.9, opacity: 0 }}
							className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] border border-white/20 shadow-2xl overflow-hidden p-12 text-center"
						>
							<div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-8 ${modalContent.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
								{modalContent.type === 'success' ? <Activity size={40} /> : <AlertTriangle size={40} />}
							</div>
							<h2 className={`text-3xl font-black italic tracking-tighter uppercase mb-4 ${modalContent.type === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
								{modalContent.title}
							</h2>
							<p className="text-xs font-bold text-slate-500 italic mb-8 uppercase tracking-widest leading-relaxed">
								{modalContent.message}
							</p>
							<Button
								onClick={() => setModalOpen(false)}
								className="w-full py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl font-black uppercase italic tracking-widest shadow-xl"
							>
								CLOSE LINK
							</Button>
						</motion.div>
					</div>
				)}
			</AnimatePresence>
		</div>
	);
};

export default RawMaterialReportsPage;