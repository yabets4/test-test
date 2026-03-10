import React from 'react';
import { FileText, Download, ExternalLink, Paperclip, ShieldCheck, Mail, Printer, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DocumentsTab({ orderData }) {
	const documents = orderData.documents || [];

	return (
		<div className="space-y-8 min-h-[400px]">
			<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
				<div>
					<h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">Security Repository</h3>
					<p className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.3em] font-mono mt-2">Classified Engagement Assets</p>
				</div>
				<div className="flex items-center gap-3">
					<button className="flex items-center gap-2 px-5 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-2xl shadow-lg font-black uppercase text-[10px] tracking-widest hover:text-blue-500 transition-colors">
						<Printer size={16} /> Batch Print
					</button>
					<button className="flex items-center gap-2 px-5 py-3 bg-indigo-500 text-white rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-none font-black uppercase text-[10px] tracking-widest animate-pulse">
						<ShieldCheck size={16} /> Secure Sync
					</button>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{documents.length === 0 ? (
					<div className="col-span-full py-20 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700 shadow-xl">
						<FileText className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />
						<p className="text-slate-400 font-bold uppercase italic tracking-[0.2em] text-xs">No assets synchronized to repository</p>
					</div>
				) : (
					documents.map((doc, idx) => (
						<motion.div
							key={idx}
							whileHover={{ y: -5, scale: 1.02 }}
							className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl p-6 rounded-[2rem] border border-white/40 dark:border-slate-700/50 shadow-lg group transition-all duration-300"
						>
							<div className="flex items-start justify-between mb-6">
								<div className="p-4 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-3xl group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500 shadow-sm">
									<FileText size={28} />
								</div>
								<div className="flex flex-col items-end">
									<span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Format</span>
									<span className="text-xs font-black text-indigo-600 dark:text-indigo-400 uppercase font-mono italic">.PDF / SECURE</span>
								</div>
							</div>

							<div>
								<h4 className="text-base font-black text-slate-800 dark:text-white uppercase italic tracking-tight leading-tight mb-2 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
									{doc.name || 'System Asset Record'}
								</h4>
								<p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-8 italic">
									Added: {doc.date || 'Registry Locked'}
								</p>
							</div>

							<div className="flex items-center gap-2">
								<a
									href={doc.url}
									target="_blank"
									rel="noopener noreferrer"
									className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:scale-105 transition-all shadow-lg"
								>
									<ExternalLink size={14} /> View Asset
								</a>
								<button className="p-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-blue-500 rounded-2xl shadow-lg transition-all">
									<Download size={18} />
								</button>
							</div>
						</motion.div>
					))
				)}
			</div>

			{/* Internal Compliance Note */}
			<div className="p-8 rounded-[2.5rem] bg-indigo-500/5 dark:bg-indigo-400/5 border border-indigo-100/50 dark:border-indigo-900/30 flex items-start gap-5">
				<div className="p-3 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-2xl shadow-sm">
					<Shield size={20} />
				</div>
				<div>
					<h5 className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-1 italic">Policy Compliance Layer</h5>
					<p className="text-xs font-medium text-slate-500 leading-relaxed italic">
						All documents synchronized within this repository are stored under AES-256 encryption. Access is restricted to authorized personnel with primary engagement oversight. Any external distribution must be logged via the distribution module.
					</p>
				</div>
			</div>
		</div>
	);
}