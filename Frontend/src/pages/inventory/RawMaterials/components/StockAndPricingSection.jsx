// pages/InventoryManagement/components/StockAndPricingSection.jsx

import React from 'react';
import Input from '../../../../components/ui/input';
import { DollarSign, Warehouse, Box, TrendingUp, BarChart3 } from 'lucide-react';

const StockAndPricingSection = ({ formData, handleChange, errors, isEditing, uoms = [] }) => {
	const resolvedUomName = (() => {
		const uomVal = formData.uom;
		if (!uomVal) return 'UNIT';
		try {
			const found = (uoms || []).find(u => String(u.value) === String(uomVal) || String(u.label) === String(uomVal));
			return found ? (found.label || String(uomVal)).toUpperCase() : String(uomVal).toUpperCase();
		} catch (e) {
			return String(uomVal).toUpperCase();
		}
	})();

	return (
		<div className="space-y-10">
			<div className="flex items-center gap-4">
				<div className="p-3 bg-purple-500/10 text-purple-500 rounded-2xl border border-purple-500/20">
					<TrendingUp size={24} />
				</div>
				<div>
					<h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
						Economic Parameters
					</h2>
					<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Valuation & Threshold Logic</p>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				{isEditing && (
					<Input
						label="SYNCHRONIZED BALANCE"
						id="current_stock"
						name="current_stock"
						type="number"
						value={formData.current_stock}
						className="h-14 bg-slate-100/50 dark:bg-slate-800/50 border-white/30 dark:border-white/5 rounded-2xl font-black italic text-sm text-slate-400"
						icon={<BarChart3 size={18} className="text-slate-400" />}
						disabled
						helpText="LOCKED: Aggregated from active batches."
					/>
				)}

				<Input
					label="REORDER POINT"
					id="reorder_point"
					name="reorder_point"
					type="number"
					value={formData.reorder_point}
					onChange={handleChange}
					placeholder="0"
					className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
					icon={<Box size={18} className="text-amber-500" />}
					error={errors.reorder_point}
					required
					helpText="Signal reorder when free stock hits this level."
				/>

				<Input
					label="REORDER QUANTITY"
					id="reorder_quantity"
					name="reorder_quantity"
					type="number"
					value={formData.reorder_quantity}
					onChange={handleChange}
					placeholder="0"
					className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
					icon={<Box size={18} className="text-blue-500" />}
					error={errors.reorder_quantity}
					helpText="Standard quantity for replenishment orders."
				/>
			</div>
		</div>
	);
};

export default StockAndPricingSection;