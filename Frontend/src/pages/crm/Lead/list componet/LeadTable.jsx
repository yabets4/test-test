// src/pages/crm/Lead/list componet/LeadTable.jsx
import { useMemo } from "react";
import Table from "../../../../components/ui/Table";
import { ChevronUp, ChevronDown, Edit, Trash2, Building2, User, Megaphone, Star, Clock, Eye, Phone, FileText, ArrowUpRight } from "lucide-react";
import StatusBadge from "./StatusBadge.jsx";
import ScoreBadge from "./ScoreBadge.jsx";
import { motion, AnimatePresence } from "framer-motion";

// Refined Sort Icon component
function SortIcon({ active, direction }) {
    if (!active) return <ChevronDown className="w-4 h-4 text-slate-300 dark:text-slate-600" />;
    return direction === "asc" ? (
        <ChevronUp className="w-4 h-4 text-blue-500" />
    ) : (
        <ChevronDown className="w-4 h-4 text-blue-500" />
    );
}

// --- Mobile Card Component ---
const LeadCard = ({ item, onEdit, onDelete, onView, onQuote }) => {
    const priorityShadow = {
        "Urgent": "shadow-red-500/10 border-red-100 dark:border-red-900/30",
        "High": "shadow-orange-500/10 border-orange-100 dark:border-orange-900/30",
        "Medium": "shadow-yellow-500/10 border-yellow-100 dark:border-yellow-900/30",
        "Low": "shadow-slate-400/10 border-slate-100 dark:border-slate-800",
    }[item.priority] || "border-slate-100 dark:border-slate-800";

    const priorityBadge = {
        "Urgent": "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400",
        "High": "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400",
        "Medium": "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400",
    }[item.priority] || "bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400";

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-white/60 dark:bg-slate-800/60 backdrop-blur-md rounded-2xl border ${priorityShadow} p-5 space-y-4 shadow-xl hover:scale-[1.02] transition-all cursor-pointer group`}
            onClick={() => onView(item.id)}
        >
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                        {item.type?.toLowerCase() === "company" ? <Building2 size={22} /> : <User size={22} />}
                    </div>
                    <div>
                        <p className="font-bold text-slate-900 dark:text-white leading-tight group-hover:text-blue-600 transition-colors uppercase italic">{item.full_name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{item.email}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <StatusBadge status={item.status} />
                    <ScoreBadge score={item.lead_score} />
                </div>
            </div>

            <div className="flex flex-wrap gap-4 text-sm mt-2">
                <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest ${priorityBadge}`}>
                    <Star size={12} fill="currentColor" className="opacity-70" />
                    {item.priority || "Normal"}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Megaphone size={14} className="opacity-60" />
                    <span className="font-semibold text-xs">{item.leadSource || "Referral"}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 ml-auto font-mono text-xs">
                    <Clock size={14} className="opacity-60" />
                    {new Date(item.created_at).toLocaleDateString()}
                </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-700/50">
                <button
                    onClick={(e) => { e.stopPropagation(); onEdit(item.id); }}
                    className="flex-1 py-2 px-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-xl font-bold text-xs hover:bg-blue-600 hover:text-white transition-all duration-300 flex items-center justify-center gap-1.5"
                >
                    <Edit size={14} /> Profile
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); if (onQuote) onQuote(item.id); }}
                    className="flex-1 py-2 px-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl font-bold text-xs hover:bg-emerald-600 hover:text-white transition-all duration-300 flex items-center justify-center gap-1.5"
                >
                    <FileText size={14} /> Quote
                </button>
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </motion.div>
    );
};

export default function LeadTable({ leads, sort, onSort, onEdit, onDelete, onView, onQuote }) {
    const columns = useMemo(() => [
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("full_name")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">PROSPECT IDENTITY</span>
                    <SortIcon active={sort.field === "full_name"} direction={sort.direction} />
                </div>
            ),
            accessor: "full_name",
            render: (item) => (
                <div className="flex items-center gap-3 py-1 group/row">
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 group-hover/row:bg-blue-50 dark:group-hover/row:bg-blue-900/40 group-hover/row:text-blue-500 transition-all">
                        {item.type?.toLowerCase() === "company" ? <Building2 size={18} /> : <User size={18} />}
                    </div>
                    <div className="flex flex-col">
                        <span className="font-extrabold text-slate-800 dark:text-slate-100 text-sm leading-tight group-hover/row:text-blue-600 transition-colors uppercase italic">{item.full_name}</span>
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-tight">{item.email}</span>
                    </div>
                </div>
            ),
        },
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("status")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">PIPELINE STATUS</span>
                    <SortIcon active={sort.field === "status"} direction={sort.direction} />
                </div>
            ),
            accessor: "status",
            render: (item) => <StatusBadge status={item.status} />,
        },
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("lead_score")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">LEAD SCORE</span>
                    <SortIcon active={sort.field === "lead_score"} direction={sort.direction} />
                </div>
            ),
            accessor: "lead_score",
            render: (item) => <ScoreBadge score={item.lead_score} />,
        },
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("priority")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">CONVERSION PRIORITY</span>
                    <SortIcon active={sort.field === "priority"} direction={sort.direction} />
                </div>
            ),
            accessor: "priority",
            render: (item) => {
                const priorityStyles = {
                    "Urgent": "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border-red-100 dark:border-red-900/50",
                    "High": "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 border-orange-100 dark:border-orange-900/50",
                    "Medium": "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400 border-yellow-100 dark:border-yellow-900/50",
                    "Low": "bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-100 dark:border-slate-700",
                };
                const p = item.priority || "Low";
                return (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase border ${priorityStyles[p] || priorityStyles["Low"]}`}>
                        <Star size={10} fill="currentColor" />
                        {p}
                    </div>
                );
            }
        },
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("leadSource")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">ACQUISITION</span>
                    <SortIcon active={sort.field === "leadSource"} direction={sort.direction} />
                </div>
            ),
            accessor: "leadSource",
            render: (item) => (
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter italic">
                    <Megaphone size={14} className="opacity-50" /> {item.leadSource || "Organic"}
                </div>
            ),
        },
        {
            header: (
                <div className="flex items-center gap-1.5 cursor-pointer select-none group" onClick={() => onSort("created_at")}>
                    <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors">REGISTRATION</span>
                    <SortIcon active={sort.field === "created_at"} direction={sort.direction} />
                </div>
            ),
            accessor: "created_at",
            render: (item) => (
                <div className="flex flex-col text-[11px] font-mono text-slate-400 dark:text-slate-500">
                    <span className="flex items-center gap-1.5 font-bold">
                        <Clock size={13} /> {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: '2-digit', year: 'numeric' })}
                    </span>
                </div>
            ),
        },
        {
            header: <span className="text-[11px] font-black tracking-[0.2em] text-slate-400 dark:text-slate-500">ENGAGEMENT</span>,
            render: (item) => (
                <div className="flex items-center gap-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(item.id); }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-all duration-300"
                        title="Profile Settings"
                    >
                        <Edit size={18} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); if (onView) onView(item.id); }}
                        className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-xl transition-all duration-300"
                        title="Deep Analytics"
                    >
                        <ArrowUpRight size={18} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); if (onQuote) onQuote(item.id); }}
                        className="p-2 text-emerald-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all duration-300"
                        title="Generate Documents"
                    >
                        <FileText size={18} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all duration-300"
                        title="Terminate Record"
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            ),
        },
    ], [sort, onSort, onEdit, onDelete, onView, onQuote]);

    return (
        <div className="relative overflow-visible">
            {/* Desktop View */}
            <div className="hidden lg:block">
                <Table columns={columns} data={leads} />
            </div>

            {/* Mobile View */}
            <div className="lg:hidden p-4 space-y-5">
                <AnimatePresence mode="popLayout">
                    {leads.length > 0 ? (
                        leads.map((lead) => (
                            <LeadCard
                                key={lead.id}
                                item={lead}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                onView={onView}
                                onQuote={onQuote}
                            />
                        ))
                    ) : null}
                </AnimatePresence>
            </div>
        </div>
    );
}