// pages/AttendanceManagement/AttendancePage.jsx

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CalendarDays, Clock, User, AlertCircle, Filter, Search, Clock3, CalendarCheck2, CalendarX2, Info, Activity, Fingerprint, ShieldCheck } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useAttendanceByEmployeeRange } from '../hooks/useAttendance';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/input';
import Table from '../../../components/ui/Table';

// --- Utility & Constants ---
const statusColor = {
    Present: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    Late: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    Absent: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
    off_schedule: 'text-slate-400 bg-slate-500/20 border-slate-500/40 border-dashed',
};

const getStatusBadge = (status) => (
    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest italic border ${statusColor[status] || 'text-slate-500 bg-slate-500/10 border-slate-500/20'}`}>
        {status || 'N/A'}
    </span>
);

// --- Metric Card Component ---
const MetricCard = ({ icon, label, value, description, index }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ y: -5, scale: 1.02 }}
        className="flex flex-col p-6 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[2rem] border border-white dark:border-slate-700/50 shadow-xl group"
    >
        <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg transition-transform group-hover:rotate-12">
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic leading-none mb-1">{label}</p>
                <p className="text-2xl font-black text-slate-950 dark:text-white mt-1 italic leading-none">{value}</p>
            </div>
        </div>
        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 italic mt-auto border-t border-slate-200 dark:border-slate-700/50 pt-3">{description}</p>
    </motion.div>
);

// --- Mobile Log Card Component ---
const AttendanceLogCard = ({ log }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="p-6 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-3xl border border-white dark:border-slate-700/50 shadow-lg group hover:border-blue-500/30 transition-all"
    >
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition-all">
                    <CalendarDays className="w-5 h-5" />
                </div>
                <span className="text-lg font-black text-slate-900 dark:text-white italic tracking-tighter">
                    {log.date}
                </span>
            </div>
            {getStatusBadge(log.status)}
        </div>
        <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-2xl border border-emerald-500/10">
                <div className="flex items-center gap-2 mb-1">
                    <Clock3 className="w-3 h-3 text-emerald-500" />
                    <span className="text-[8px] font-black text-emerald-500/70 uppercase tracking-widest">Clock In</span>
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 italic font-mono">{log.in || '--:--'}</span>
            </div>
            <div className="p-4 bg-rose-500/5 dark:bg-rose-500/10 rounded-2xl border border-rose-500/10">
                <div className="flex items-center gap-2 mb-1">
                    <Clock3 className="w-3 h-3 text-rose-500" />
                    <span className="text-[8px] font-black text-rose-500/70 uppercase tracking-widest">Clock Out</span>
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-200 italic font-mono">{log.out || '--:--'}</span>
            </div>
        </div>
    </motion.div>
);

// --- Main Component ---
const AttendancePage = () => {
    const { employeeId } = useParams();
    const [logs, setLogs] = useState([]);
    const [employeeName, setEmployeeName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filterMonth, setFilterMonth] = useState(new Date().getMonth() + 1);
    const [filterYear, setFilterYear] = useState(new Date().getFullYear());
    const [searchTerm, setSearchTerm] = useState('');

    const monthOptions = useMemo(() => {
        const months = [];
        for (let i = 1; i <= 12; i++) {
            months.push({ value: i, label: new Date(0, i - 1).toLocaleString('en-US', { month: 'long' }).toUpperCase() });
        }
        return months;
    }, []);

    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let i = currentYear - 2; i <= currentYear + 1; i++) {
            years.push({ value: i, label: i.toString() });
        }
        return years.sort((a, b) => b.value - a.value);
    }, []);

    const { data: empRows, isLoading, isError, error: queryError } = useAttendanceByEmployeeRange({ employeeId, start_date: undefined, end_date: undefined });

    useEffect(() => {
        setLoading(isLoading);
        if (isError) setError(queryError?.message || 'Failed to load attendance');
        else setError(null);

        const rows = Array.isArray(empRows) ? empRows : (empRows && empRows.data ? empRows.data : []);
        if (rows && rows.length) {
            const mapped = rows.map(r => ({
                date: r.event_date ? new Date(r.event_date).toISOString().slice(0, 10) : 'N/A',
                in: r.clock_in_time,
                out: r.clock_out_time,
                status: r.status
            }));
            setLogs(mapped);
            if (rows[0]) setEmployeeName(rows[0].employee_name || rows[0].employee_id || `Personnel ${employeeId}`);
        } else if (!isLoading) {
            setLogs([]);
            setEmployeeName(`Personnel ${employeeId}`);
        }
    }, [isLoading, isError, queryError, empRows, employeeId]);

    const filteredLogs = useMemo(() => {
        if (!logs) return [];
        let currentLogs = [...logs];
        currentLogs = currentLogs.filter(log => {
            const logDate = new Date(log.date);
            if (isNaN(logDate)) return false;
            return logDate.getMonth() + 1 === parseInt(filterMonth) && logDate.getFullYear() === parseInt(filterYear);
        });
        if (searchTerm.trim() !== '') {
            const lowerCaseSearchTerm = searchTerm.toLowerCase();
            currentLogs = currentLogs.filter(log =>
                log.date.toLowerCase().includes(lowerCaseSearchTerm) ||
                log.status.toLowerCase().includes(lowerCaseSearchTerm)
            );
        }
        return currentLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [logs, filterMonth, filterYear, searchTerm]);

    const attendanceMetrics = useMemo(() => {
        const totalDays = filteredLogs.length;
        const presentDays = filteredLogs.filter(log => log.status === 'Present').length;
        const lateDays = filteredLogs.filter(log => log.status === 'Late').length;
        const absentDays = filteredLogs.filter(log => log.status === 'Absent').length;

        let totalInMinutes = 0;
        let totalOutMinutes = 0;
        let clockInCount = 0;
        let clockOutCount = 0;

        filteredLogs.forEach(log => {
            if (log.in) {
                const [hoursIn, minutesIn] = log.in.split(':').map(Number);
                totalInMinutes += (hoursIn * 60) + minutesIn;
                clockInCount++;
            }
            if (log.out) {
                const [hoursOut, minutesOut] = log.out.split(':').map(Number);
                totalOutMinutes += (hoursOut * 60) + (minutesOut || 0); // Fixed potential issue from original code
                clockOutCount++;
            }
        });

        const formatMinutesToTime = (totalMinutes, count) => {
            if (count === 0) return '00:00';
            const avgMinutes = totalMinutes / count;
            const avgHours = Math.floor(avgMinutes / 60);
            const avgMins = Math.round(avgMinutes % 60);
            return `${String(avgHours).padStart(2, '0')}:${String(avgMins).padStart(2, '0')}`;
        }

        return {
            totalDays,
            presentDays,
            lateDays,
            absentDays,
            avgInTime: formatMinutesToTime(totalInMinutes, clockInCount),
            avgOutTime: formatMinutesToTime(totalOutMinutes, clockOutCount),
        };
    }, [filteredLogs]);

    const clearFilters = () => {
        setFilterMonth(new Date().getMonth() + 1);
        setFilterYear(new Date().getFullYear());
        setSearchTerm('');
    };

    const attendanceTableColumns = useMemo(() => [
        {
            header: 'Temporal Node (Date)',
            accessor: 'date',
            render: (row) => (
                <div className="flex items-center gap-3 py-3 font-mono italic font-bold">
                    <CalendarDays className="w-4 h-4 text-blue-500" />
                    {row.date}
                </div>
            )
        },
        {
            header: 'Ingress (Clock In)',
            accessor: 'in',
            className: 'hidden sm:table-cell',
            render: (row) => (
                <div className="flex items-center gap-2 font-mono text-emerald-500 font-bold">
                    <Clock3 className="w-4 h-4 opacity-50" />
                    {row.in || '--:--'}
                </div>
            )
        },
        {
            header: 'Egress (Clock Out)',
            accessor: 'out',
            className: 'hidden md:table-cell',
            render: (row) => (
                <div className="flex items-center gap-2 font-mono text-rose-500 font-bold">
                    <Clock3 className="w-4 h-4 opacity-50" />
                    {row.out || '--:--'}
                </div>
            )
        },
        {
            header: 'Signal Status',
            accessor: 'status',
            render: (row) => getStatusBadge(row.status),
        },
    ], []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
                <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Activity className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Syncing Presence Stream...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-12 bg-rose-500/5 backdrop-blur-3xl rounded-[3rem] border border-rose-500/10 text-center max-w-lg shadow-2xl"
                >
                    <AlertCircle className="w-20 h-20 text-rose-500 mx-auto mb-6 opacity-50" />
                    <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Link Severed</h2>
                    <p className="text-sm font-bold text-slate-500 italic mb-8">{error}</p>
                    <Link to="/employees">
                        <Button variant="secondary" className="w-full px-8 py-4 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs italic tracking-widest shadow-xl">
                            <ArrowLeft size={18} className="mr-2" /> Restore Portal
                        </Button>
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
            {/* Background Orbs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-purple-500/5 blur-[120px] rounded-full animate-pulse" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto">
                {/* Header Section */}
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                                <CalendarDays className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                Presence <span className="text-blue-600 dark:text-blue-400">Stream</span>
                            </h1>
                        </div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
                            <Fingerprint size={14} className="text-blue-500" /> Monitoring: <span className="text-slate-900 dark:text-white">{employeeName}</span>
                        </p>
                    </motion.div>

                    <Link to="/employees" className="w-full lg:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.02, x: -5 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full lg:w-auto px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
                        >
                            <ArrowLeft size={18} className="text-blue-500" />
                            Directory Return
                        </motion.button>
                    </Link>
                </header>

                {/* Filter Matrix */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl mb-12"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg">
                            <Filter size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Temporal Flux Filter</h2>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Define Query Parameters</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <Select
                            label="Target Month"
                            options={monthOptions}
                            value={filterMonth}
                            onChange={(value) => setFilterMonth(Number(value))}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs uppercase"
                        />
                        <Select
                            label="Target Year"
                            options={yearOptions}
                            value={filterYear}
                            onChange={(value) => setFilterYear(Number(value))}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                        />
                        <div className="relative group/input">
                            <Input
                                label="Status / Date Lookup"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Query status or date..."
                                className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs pl-12"
                            />
                            <Search className="absolute left-4 bottom-4 text-slate-400 group-focus-within/input:text-blue-500 transition-colors" size={18} />
                        </div>
                    </div>
                </motion.div>

                {/* KPI Matrix */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
                    <MetricCard
                        icon={<Activity size={24} />}
                        label="Log Entries"
                        value={attendanceMetrics.totalDays}
                        description="Presence events in period"
                        index={0}
                    />
                    <MetricCard
                        icon={<ShieldCheck size={24} />}
                        label="Nominal Days"
                        value={attendanceMetrics.presentDays}
                        description="On-schedule ingress"
                        index={1}
                    />
                    <MetricCard
                        icon={<Clock size={24} />}
                        label="Delayed Signal"
                        value={attendanceMetrics.lateDays}
                        description="Post-threshold arrival"
                        index={2}
                    />
                    <MetricCard
                        icon={<CalendarX2 size={24} />}
                        label="Null Signal"
                        value={attendanceMetrics.absentDays}
                        description="Presence not detected"
                        index={3}
                    />
                    <MetricCard
                        icon={<Clock3 size={24} />}
                        label="Avg Ingress"
                        value={attendanceMetrics.avgInTime}
                        description="Temporal mean arrival"
                        index={4}
                    />
                    <MetricCard
                        icon={<Clock3 size={24} />}
                        label="Avg Egress"
                        value={attendanceMetrics.avgOutTime}
                        description="Temporal mean departure"
                        index={5}
                    />
                </div>

                {/* Data Matrix */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg ring-4 ring-blue-600/10">
                            <Activity size={20} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">
                                Historical Presence Matrix
                            </h2>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">Immutable Time Log</p>
                        </div>
                    </div>

                    {filteredLogs.length === 0 ? (
                        <div className="text-center py-20 flex flex-col items-center gap-6">
                            <div className="p-8 bg-slate-900/5 dark:bg-white/5 rounded-[2rem] text-slate-300 dark:text-slate-600">
                                <Activity size={64} className="animate-pulse" />
                            </div>
                            <div>
                                <p className="text-sm font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-1">Signal Silence</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase italic tracking-[0.2em]">No presence data detected for selected temporal bounds</p>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Desktop View */}
                            <div className='hidden sm:block overflow-x-auto'>
                                <Table
                                    columns={attendanceTableColumns}
                                    data={filteredLogs}
                                    className="w-full text-slate-800 dark:text-slate-200"
                                />
                            </div>

                            {/* Mobile View */}
                            <div className='sm:hidden space-y-6'>
                                {filteredLogs.map(log => (
                                    <AttendanceLogCard key={log.date} log={log} />
                                ))}
                            </div>
                        </>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default AttendancePage;