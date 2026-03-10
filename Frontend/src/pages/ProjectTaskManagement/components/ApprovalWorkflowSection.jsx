import { ThumbsUp, CheckCircle2, XCircle, Clock, ShieldCheck, Zap } from 'lucide-react';

const ApprovalWorkflowSection = ({ approvals }) => {
    const approvalItems = [
        { key: 'bomApproved', label: 'BOM Validation', section: 'Sec 4' },
        { key: 'designApproved', label: 'Design Blueprint', section: 'Sec 4' },
        { key: 'budgetApproved', label: 'Financial Clearance', section: 'Sec 8' },
        { key: 'employeeAssignmentApproved', label: 'HR Deployment', section: 'Sec 5' },
        { key: 'toolAssignmentApproved', label: 'Asset Allocation', section: 'Sec 6' },
    ];

    const approvedCount = Object.values(approvals).filter(Boolean).length;
    const isFullyApproved = approvedCount === approvalItems.length;

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-lime-50 dark:bg-lime-900/20 rounded-2xl text-lime-600 dark:text-lime-400 shadow-sm border border-lime-100/50 dark:border-lime-800/50">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Governance & Controls</h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Pre-production verification status</p>
                    </div>
                </div>

                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${isFullyApproved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'}`}>
                    {approvedCount} / {approvalItems.length} Verified
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {approvalItems.map((item) => {
                    const isApproved = approvals[item.key];
                    return (
                        <div
                            key={item.key}
                            className={`p-5 rounded-3xl border transition-all ${isApproved
                                    ? 'bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/30 shadow-sm'
                                    : 'bg-slate-50 dark:bg-slate-900/20 border-slate-100 dark:border-slate-800/50'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-2 rounded-xl ${isApproved ? 'bg-green-500 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                                    {isApproved ? <Zap size={16} /> : <Clock size={16} />}
                                </div>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{item.section}</span>
                            </div>
                            <h4 className={`text-xs font-bold ${isApproved ? 'text-green-700 dark:text-green-400' : 'text-slate-500 dark:text-slate-400'}`}>
                                {item.label}
                            </h4>
                            <div className="mt-3 flex items-center gap-1.5">
                                {isApproved ? (
                                    <CheckCircle2 size={12} className="text-green-500" />
                                ) : (
                                    <div className="w-3 h-3 rounded-full border-2 border-slate-300 dark:border-slate-600 animate-pulse" />
                                )}
                                <span className={`text-[10px] font-bold ${isApproved ? 'text-green-600' : 'text-slate-400'}`}>
                                    {isApproved ? 'Verified' : 'Pending'}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {!isFullyApproved && (
                <div className="mt-8 p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100/50 dark:border-blue-900/20 flex items-center gap-3">
                    <Clock size={18} className="text-blue-500" />
                    <p className="text-xs text-blue-700 dark:text-blue-300 font-medium">
                        Production release is deferred until all governance checkpoints are validated.
                    </p>
                </div>
            )}
        </div>
    );
};

export default ApprovalWorkflowSection;
