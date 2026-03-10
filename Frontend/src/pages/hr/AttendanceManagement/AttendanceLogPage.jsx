// pages/AttendanceManagement/AttendanceLogPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';
import { useAttendanceList } from '../hooks/useAttendance';

// Lucide React Icons
import {
    Clock, ArrowLeft, User, Calendar, Search, Filter, Hourglass, CheckCircle, XCircle,
    AlertCircle, Timer, MapPin, ListChecks, ChevronRight, CornerDownRight, Activity, Cpu, ShieldCheck, Fingerprint
} from 'lucide-react';

// --- MOBILE COMPONENT: Modernized Attendance Card ---
const AttendanceCard = ({ log, getStatusClasses }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const getBreakHours = (start, end) => {
        if (!start || !end) return 'N/A';
        const breakStart = new Date(`2000/01/01 ${start}`);
        const breakEnd = new Date(`2000/01/01 ${end}`);
        const breakDurationMs = breakEnd - breakStart;
        return (breakDurationMs / (1000 * 60 * 60)).toFixed(2);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2.5rem] border border-white dark:border-slate-700/50 shadow-xl overflow-hidden group transition-all ${isExpanded ? 'ring-2 ring-blue-500/20' : ''}`}
        >
            <div className="p-8 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black italic shadow-lg">
                            {log.employee.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none mb-1 group-hover:text-blue-500 transition-colors">
                                {log.employee.name}
                            </h3>
                            <div className="flex items-center gap-2">
                                <Calendar size={12} className="text-slate-400" />
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{log.date}</span>
                            </div>
                        </div>
                    </div>
                    <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        className="p-2 text-slate-400"
                    >
                        <ChevronRight size={20} />
                    </motion.div>
                </div>

                <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest italic border ${getStatusClasses(log.status)}`}>
                        {log.status}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 italic uppercase">Log ID: #{log.id}</span>
                </div>
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-8 pb-8"
                    >
                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-200 dark:border-slate-700/50">
                            <DetailItem icon={<Timer size={14} />} label="INGRESS/EGRESS" value={`${log.clockInTime || '--:--'} / ${log.clockOutTime || '--:--'}`} />
                            <DetailItem icon={<Activity size={14} />} label="TOTAL RUNTIME" value={`${log.totalHours || '0.00'} HRS`} />
                            <DetailItem icon={<Hourglass size={14} />} label="BREAK CYCLE" value={`${getBreakHours(log.breakStartTime, log.breakEndTime)} HRS`} />
                            <DetailItem icon={<MapPin size={14} />} label="DEPLOY HUB" value={log.location || 'N/A'} />
                        </div>
                        {log.notes && (
                            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest italic mb-1">Annotations</p>
                                <p className="text-xs font-bold text-slate-700 dark:text-slate-300 italic">{log.notes}</p>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const DetailItem = ({ icon, label, value }) => (
    <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2 text-[8px] font-black text-slate-400 uppercase tracking-widest italic">
            {icon} {label}
        </span>
        <span className="text-xs font-bold text-slate-900 dark:text-white italic font-mono">{value}</span>
    </div>
);

// --- MAIN COMPONENT: AttendanceLogPage ---
const AttendanceLogPage = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const [allFilteredLogs, setAllFilteredLogs] = useState([]);
    const [totalPages, setTotalPages] = useState(1);

    const listParams = {
        employee_id: filterEmployeeId || undefined,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        limit: 1000,
    };

    const { data: rawData, isLoading, isError, error: queryError } = useAttendanceList(listParams);

    useEffect(() => {
        setLoading(isLoading);
        if (isError) setError(queryError?.message || 'Failed to load attendance');
        else setError(null);
    }, [isLoading, isError, queryError]);

    const rawRows = Array.isArray(rawData) ? rawData : (rawData && rawData.data ? rawData.data : []);
    const serverMapped = (Array.isArray(rawRows) ? rawRows : []).map(r => ({
        id: r.attendance_id || r.id,
        employee: { id: r.employee_id, name: r.employee_name || r.employee_id },
        date: r.event_date,
        clockInTime: r.clock_in_time,
        clockOutTime: r.clock_out_time,
        breakStartTime: r.break_start_time,
        breakEndTime: r.break_end_time,
        totalHours: r.total_hours,
        status: r.status,
        notes: r.notes,
        location: r.location,
    }));

    const mockEmployeesForFilter = [
        { value: '', label: 'ALL PERSONNEL' },
        { value: 'emp-001', label: 'Aisha Demisse' },
        { value: 'emp-002', label: 'Tesfaye Gebre' },
        { value: 'emp-003', label: 'Sara Ali' },
        { value: 'emp-004', label: 'Kebede Worku' },
    ];

    const attendanceStatuses = [
        { value: 'all', label: 'FULL SPECTRUM' },
        { value: 'Present', label: 'NOMINAL (PRESENT)' },
        { value: 'Absent', label: 'NULL SIGNAL (ABSENT)' },
        { value: 'Late', label: 'DELAYED (LATE)' },
        { value: 'Early Out', label: 'EARLY TERMINATION' },
        { value: 'On Leave', label: 'AUTHORIZED ABSENCE' },
        { value: 'Manual Adjustment', label: 'OVERRIDE' },
        { value: 'off_schedule', label: 'OFF SCHEDULE (BYPASS)' },
    ];

    useEffect(() => {
        let filtered = serverMapped.filter(entry => {
            const matchesSearchTerm = searchTerm.trim() === '' ||
                (entry.employee.name && entry.employee.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (entry.notes && entry.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
                (entry.location && entry.location.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesEmployee = filterEmployeeId === '' || entry.employee.id === filterEmployeeId;
            const matchesStatus = filterStatus === 'all' || entry.status === filterStatus;
            const entryDate = new Date(entry.date);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;
            const matchesDateRange = (!start || entryDate >= start) && (!end || entryDate <= end);
            return matchesSearchTerm && matchesEmployee && matchesStatus && matchesDateRange;
        });
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        setAllFilteredLogs(filtered);
        setTotalPages(Math.ceil(filtered.length / itemsPerPage));
        setCurrentPage(1);
    }, [searchTerm, filterEmployeeId, filterStatus, startDate, endDate, itemsPerPage, rawData]);

    const getStatusClasses = (status) => {
        switch (status) {
            case 'Present': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'Absent': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
            case 'Late': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'Early Out': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
            case 'On Leave': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'Manual Adjustment': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
            case 'off_schedule': return 'bg-slate-500/20 text-slate-400 border-slate-500/30 border-dashed';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
        }
    };

    const paginatedLogs = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return allFilteredLogs.slice(startIndex, startIndex + itemsPerPage);
    }, [allFilteredLogs, currentPage, itemsPerPage]);

    const attendanceTableColumns = [
        {
            header: 'Personnel Identification',
            render: (row) => (
                <div className="flex items-center gap-3 py-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center font-black italic shadow-inner">
                        {row.employee?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <span className="block text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-tighter hover:text-blue-500 transition-colors cursor-pointer">
                            {row.employee?.name}
                        </span>
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Node: {row.employee?.id}</span>
                    </div>
                </div>
            ),
        },
        {
            header: 'Temporal Mark',
            accessor: 'date',
            render: (row) => <span className="text-[11px] font-bold text-slate-500 uppercase italic font-mono">{row.date}</span>
        },
        {
            header: 'Ingress/Egress',
            render: (row) => <span className="text-xs font-black italic text-slate-700 dark:text-slate-300 font-mono tracking-tighter">{row.clockInTime || '--:--'} <span className="opacity-20 mx-1">/</span> {row.clockOutTime || '--:--'}</span>
        },
        {
            header: 'Signal Status',
            render: (row) => (
                <span className={`px-3 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest italic border ${getStatusClasses(row.status)}`}>
                    {row.status}
                </span>
            ),
        },
        {
            header: 'Location',
            accessor: 'location',
            className: 'hidden lg:table-cell',
            render: (row) => <span className="text-[10px] font-bold uppercase italic text-slate-500">{row.location || 'N/A'}</span>
        },
    ];

    if (loading && !allFilteredLogs.length) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
                <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Accessing Archives...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
            {/* Background Orbs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-teal-500/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto">
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                                <Clock className="w-8 h-8 text-teal-600 dark:text-teal-400" />
                            </div>
                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                Presence <span className="text-teal-600 dark:text-teal-400">Archives</span>
                            </h1>
                        </div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
                            <Activity size={14} className="text-teal-500" /> Temporal Signal Logs / Historical Integrity Matrix
                        </p>
                    </motion.div>

                    <Link to="/hr/employees">
                        <motion.button
                            whileHover={{ scale: 1.02, x: -5 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full lg:w-auto px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
                        >
                            <ArrowLeft size={18} className="text-teal-500" /> Departure Terminal
                        </motion.button>
                    </Link>
                </header>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl mb-12"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg">
                            <Filter size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Archive Search Protocol</h2>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Signal Isolation Parameters</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="relative group/input sm:col-span-2 md:col-span-1">
                            <Input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Subject / Hub / Annotation..."
                                className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs pl-12 uppercase"
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-teal-500" size={18} />
                        </div>
                        <Select
                            options={mockEmployeesForFilter}
                            value={filterEmployeeId}
                            onChange={(value) => setFilterEmployeeId(value)}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                        />
                        <Select
                            options={attendanceStatuses}
                            value={filterStatus}
                            onChange={(value) => setFilterStatus(value)}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                        />
                        <div className="flex gap-2">
                            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="flex-1 h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-[10px]" />
                            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="flex-1 h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-[10px]" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-teal-600 text-white rounded-2xl shadow-lg ring-4 ring-teal-600/10">
                            <Activity size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Target Retrieval Results</h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Temporal Signal Consistency: {((paginatedLogs.filter(l => l.status === 'Present').length / (paginatedLogs.length || 1)) * 100).toFixed(1)}%</p>
                        </div>
                    </div>

                    {paginatedLogs.length > 0 ? (
                        <>
                            <div className="hidden md:block overflow-x-auto">
                                <Table columns={attendanceTableColumns} data={paginatedLogs} className="w-full" />
                            </div>
                            <div className="md:hidden space-y-6">
                                {paginatedLogs.map((log) => (
                                    <AttendanceCard key={log.id} log={log} getStatusClasses={getStatusClasses} />
                                ))}
                            </div>

                            <div className="flex justify-center mt-12 gap-3">
                                {[...Array(totalPages)].map((_, index) => (
                                    <motion.button
                                        key={index + 1}
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={() => handlePageChange(index + 1)}
                                        className={`w-12 h-12 rounded-2xl text-xs font-black uppercase italic transition-all border ${currentPage === index + 1
                                            ? 'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-transparent shadow-xl'
                                            : 'bg-white/50 dark:bg-slate-800/50 text-slate-500 border-white dark:border-slate-700 hover:bg-white dark:hover:bg-slate-700'
                                            }`}
                                    >
                                        {index + 1}
                                    </motion.button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-24 flex flex-col items-center gap-8 bg-slate-500/5 rounded-[3rem] border border-dashed border-slate-300 dark:border-slate-700">
                            <div className="p-8 bg-white dark:bg-slate-900 rounded-full shadow-xl">
                                <Fingerprint size={48} className="text-slate-300 dark:text-slate-700" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-1">Signal Trace: Zero</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] italic">No archived events match the current filter logic</p>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default AttendanceLogPage;