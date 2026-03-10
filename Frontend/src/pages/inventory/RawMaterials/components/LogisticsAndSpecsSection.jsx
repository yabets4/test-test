// pages/InventoryManagement/components/LogisticsAndSpecsSection.jsx

import React from 'react';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Calendar, MapPin, ListFilter, Truck, ShieldCheck } from 'lucide-react';

const LogisticsAndSpecsSection = ({ formData, handleChange, errors }) => {
	return (
		<div className="space-y-10">
			<div className="flex items-center gap-4">
				<div className="p-3 bg-orange-500/10 text-orange-500 rounded-2xl border border-orange-500/20">
					<ShieldCheck size={24} />
				</div>
				<div>
					<h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
						Technical Identity
					</h2>
					<p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Standard Specification & Constraints</p>
				</div>
			</div>

			<div className="mt-8">
				<label htmlFor="specifications" className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic mb-3 flex items-center gap-2">
					<ShieldCheck size={14} className="text-orange-500" /> Technical Assertions
				</label>
				<textarea
					id="specifications"
					name="specifications"
					value={formData.specifications}
					onChange={handleChange}
					rows="4"
					placeholder="E.G., NUCLEAR-GRADE PURITY, MOISTURE INDEX <0.01%, ISO CALIBRATED..."
					className="mt-1 block w-full bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-[2rem] shadow-sm p-6 focus:ring-4 ring-orange-500/10 focus:border-orange-500/50 text-sm font-bold italic transition-all duration-200 dark:text-gray-50 dark:placeholder-gray-500 outline-none"
				/>
			</div>
		</div>
	);
};

export default LogisticsAndSpecsSection;