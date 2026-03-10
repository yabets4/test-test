import React, { useState } from 'react';
import {
    Users,
    Plus,
    RefreshCw,
    Trash2,
    Settings,
    UserPlus,
    Search,
    Filter,
    CheckCircle2,
    Users2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSegments, useCreateSegment, useRefreshSegment, useDeleteSegment } from '../../../hooks/useMarketing';

const SegmentManager = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const { data: segments, isLoading } = useSegments();
    const refreshMutation = useRefreshSegment();
    const deleteMutation = useDeleteSegment();

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-white">Customer Segments</h1>
                    <p className="text-slate-400">Group customers based on behavior and history.</p>
                </div>
                <button
                    onClick={() => navigate('/marketing/segments/create')}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-600 to-blue-600 rounded-lg text-white font-medium hover:scale-105 transition-all shadow-lg shadow-violet-500/20"
                >
                    <Plus className="w-4 h-4" />
                    New Segment
                </button>
            </div>

            <div className="flex gap-4 items-center bg-slate-900/40 p-4 rounded-xl border border-white/5">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search segments..."
                        className="w-full bg-slate-800/50 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-1 ring-violet-500 outline-none"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-slate-900/40 animate-pulse rounded-xl border border-white/5" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {segments?.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase())).map((segment) => (
                        <div key={segment.segment_id} className="group bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-xl p-6 hover:bg-slate-900/60 transition-all border-l-4 border-l-violet-500">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-violet-500/10 rounded-xl">
                                        <Users2 className="w-6 h-6 text-violet-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{segment.name}</h3>
                                        <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                                            <span className="flex items-center gap-1">
                                                <Users className="w-3 h-3" />
                                                {segment.member_count || 0} Members
                                            </span>
                                            <span className="w-1 h-1 bg-slate-700 rounded-full" />
                                            <span>{segment.type === 'Dynamic' ? 'Auto-updating' : 'Static List'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="text-right mr-4 hidden md:block">
                                        <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Last Sync</p>
                                        <p className="text-sm text-slate-300">
                                            {segment.last_refreshed ? new Date(segment.last_refreshed).toLocaleDateString() : 'Never'}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => refreshMutation.mutate(segment.segment_id)}
                                        className={`p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all ${refreshMutation.isPending ? 'animate-spin' : ''}`}
                                        title="Refresh Segment"
                                    >
                                        <RefreshCw className="w-4 h-4" />
                                    </button>
                                    <button className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-white transition-all">
                                        <Settings className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => deleteMutation.mutate(segment.segment_id)}
                                        className="p-2 hover:bg-rose-500/10 rounded-lg text-slate-400 hover:text-rose-400 transition-all"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {segment.rules?.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-white/5 flex flex-wrap gap-2">
                                    {segment.rules.map((rule, i) => (
                                        <div key={i} className="px-2 py-1 bg-white/5 rounded text-[10px] text-slate-400 font-mono">
                                            {rule.field} {rule.operator} {rule.value}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {segments?.length === 0 && (
                        <div className="py-20 text-center bg-slate-900/20 rounded-2xl border border-dashed border-white/10">
                            <UserPlus className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                            <h3 className="text-white font-bold text-xl">Build your first segment</h3>
                            <p className="text-slate-500 max-w-sm mx-auto mt-2">Target specific groups of customers for better campaign results.</p>
                            <button className="mt-8 px-8 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold transition-all">
                                Create Segment
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SegmentManager;
