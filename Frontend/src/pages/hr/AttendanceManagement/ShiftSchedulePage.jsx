// pages/AttendanceManagement/ShiftSchedulePage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { useShiftList, useCreateShift, useUpdateShift, useDeleteShift } from '../hooks/useShifts';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Modal from '../../../components/ui/modal';

// Lucide React Icons
import {
    Calendar, ArrowLeft, MapPin, Search, Clock, Plus, Edit, Trash2, AlertCircle,
    Building2, UserCheck, Info, Sun, Moon, X, FileText, Activity, Zap, ShieldAlert, Cpu
} from 'lucide-react';

const ShiftSchedulePage = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const [shifts, setShifts] = useState([]);
    const { data: shiftData, isLoading: shiftsLoading, isError: shiftsError, error: shiftsErrorObj } = useShiftList();
    const createMutation = useCreateShift();
    const updateMutation = useUpdateShift();
    const deleteMutation = useDeleteShift();

    const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
    const [shiftToDelete, setShiftToDelete] = useState(null);
    const [showShiftFormModal, setShowShiftFormModal] = useState(false);
    const [currentShift, setCurrentShift] = useState(null);
    const [shiftFormErrors, setShiftFormErrors] = useState({});

    const mockEmployeesForFilter = [
        { value: '', label: 'ALL DEPLOYED' },
        { value: 'emp-001', label: 'Aisha Demisse' },
        { value: 'emp-002', label: 'Tesfaye Gebre' },
        { value: 'emp-003', label: 'Sara Ali' },
        { value: 'emp-004', label: 'Kebede Worku' },
        { value: 'emp-005', label: 'Zewdu Kebede' },
        { value: 'emp-006', label: 'Helen Getachew' },
    ];

    const mockDepartmentsForFilter = [
        { value: '', label: 'ALL SECTORS' },
        { value: 'HR', label: 'Human Resources' },
        { value: 'IT', label: 'Cyber Infrastructure' },
        { value: 'Operations', label: 'Strategic Deployment' },
        { value: 'Finance', label: 'Fiscal Operations' },
        { value: 'Sales', label: 'Market Expansion' },
        { value: 'Marketing', label: 'Product Evangelism' },
    ];

    const mockShiftTypes = [
        { value: '', label: 'Select Type' },
        { value: 'Regular', label: 'Standard Ingress' },
        { value: 'Late Shift', label: 'Delayed Sync' },
        { value: 'Night Shift', label: 'Nocturnal Cycle' },
        { value: 'Weekend', label: 'Extended Runtime' },
    ];

    const mockLocations = [
        { value: '', label: 'Select Hub' },
        { value: 'Main Office', label: 'Command Center' },
        { value: 'Remote', label: 'Neural Link' },
        { value: 'Warehouse', label: 'Logistics Node' },
        { value: 'Client Site A', label: 'External Node A' },
    ];

    useEffect(() => {
        setLoading(shiftsLoading);
        if (shiftsError) {
            setError(shiftsErrorObj?.message || 'Failed to load scheduled shifts');
            return;
        }
        setError(null);
        const rows = Array.isArray(shiftData) ? shiftData : (shiftData && shiftData.data ? shiftData.data : []);
        const mapped = rows.map(r => ({
            id: r.shift_id || r.shiftId || r.id || null,
            employee: { id: r.employee_id, name: r.employee_name || r.employee_id, department: r.department || 'N/A' },
            employeeId: r.employee_id,
            date: r.shift_date || r.date,
            startTime: r.start_time || r.clock_in_time || '',
            endTime: r.end_time || r.clock_out_time || '',
            type: r.type || 'Regular',
            location: r.location_name || r.location || '',
            notes: typeof r.notes === 'string' ? r.notes : (r.notes && r.notes.notes ? r.notes.notes : ''),
            raw: r
        }));
        setShifts(mapped);
    }, [shiftsLoading, shiftData, shiftsError, shiftsErrorObj]);

    const filteredShifts = useMemo(() => {
        let currentFiltered = shifts.filter(shift => {
            const matchesSearchTerm = searchTerm.trim() === '' ||
                shift.employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                shift.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                shift.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                shift.notes.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesEmployee = filterEmployeeId === '' || shift.employee.id === filterEmployeeId;
            const matchesDepartment = filterDepartment === '' || shift.employee.department === filterDepartment;

            const shiftDate = new Date(shift.date);
            const start = startDate ? new Date(startDate) : null;
            const end = endDate ? new Date(endDate) : null;

            const matchesDateRange = (!start || shiftDate >= start) && (!end || shiftDate <= end);
            return matchesSearchTerm && matchesEmployee && matchesDepartment && matchesDateRange;
        });
        currentFiltered.sort((a, b) => {
            const dateComparison = new Date(a.date) - new Date(b.date);
            if (dateComparison !== 0) return dateComparison;
            return a.startTime.localeCompare(b.startTime);
        });
        return currentFiltered;
    }, [shifts, searchTerm, filterEmployeeId, filterDepartment, startDate, endDate]);

    const groupedShifts = useMemo(() => {
        return filteredShifts.reduce((acc, shift) => {
            const date = shift.date;
            if (!acc[date]) acc[date] = [];
            acc[date].push(shift);
            return acc;
        }, {});
    }, [filteredShifts]);

    const handleEditShift = (shift) => {
        setCurrentShift({ ...shift, employeeId: shift.employee.id });
        setShowShiftFormModal(true);
    };

    const handleAddShift = () => {
        setCurrentShift({
            id: null,
            employee: { id: '', name: '', department: '' },
            employeeId: '',
            date: new Date().toISOString().slice(0, 10),
            startTime: '09:00',
            endTime: '17:00',
            type: 'Regular',
            location: 'Main Office',
            notes: ''
        });
        setShowShiftFormModal(true);
    };

    const confirmDeleteShift = (shiftId) => {
        setShiftToDelete(shiftId);
        setShowDeleteConfirmModal(true);
    };

    const handleDeleteConfirmed = () => {
        if (!shiftToDelete) return;
        setLoading(true);
        deleteMutation.mutate(shiftToDelete, {
            onSuccess: () => {
                setShowDeleteConfirmModal(false);
                setShiftToDelete(null);
                setShifts(prev => prev.filter(s => s.id !== shiftToDelete));
                setLoading(false);
            },
            onError: (err) => {
                setError(err?.message || 'Failed to delete shift');
                setLoading(false);
            }
        });
    };

    const handleShiftFormChange = (name, value) => {
        if (name === 'employeeId') {
            const selectedEmployee = mockEmployeesForFilter.find(emp => emp.value === value);
            setCurrentShift(prev => ({
                ...prev,
                employeeId: value,
                employee: {
                    id: value,
                    name: selectedEmployee ? selectedEmployee.label : '',
                    department: selectedEmployee ? (shifts.find(s => s.employee.id === value)?.employee.department || '') : ''
                }
            }));
        } else {
            setCurrentShift(prev => ({ ...prev, [name]: value }));
        }
        setShiftFormErrors(prev => ({ ...prev, [name]: undefined }));
    };

    const validateShiftForm = (data) => {
        const target = data || currentShift || {};
        const errors = {};
        if (!target.employeeId) errors.employeeId = 'Employee required';
        if (!target.date) errors.date = 'Date required';
        if (!target.startTime) errors.startTime = 'Start required';
        if (!target.endTime) errors.endTime = 'End required';
        if (target.startTime && target.endTime) {
            const start = new Date(`2000/01/01 ${target.startTime}`);
            const end = new Date(`2000/01/01 ${target.endTime}`);
            if (end <= start) errors.endTime = 'Must be after start';
        }
        setShiftFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSaveShift = (formDataFromModal) => {
        const selectedEmployee = mockEmployeesForFilter.find(e => e.value === formDataFromModal.employeeId);
        const employeeData = {
            id: formDataFromModal.employeeId,
            name: selectedEmployee ? selectedEmployee.label : 'Unknown Personnel',
            department: shifts.find(s => s.employee.id === formDataFromModal.employeeId)?.employee.department || 'N/A'
        };

        if (!validateShiftForm(formDataFromModal)) return;
        setLoading(true);
        const payload = {
            employee_id: formDataFromModal.employeeId,
            employee_name: employeeData.name,
            shift_date: formDataFromModal.date,
            start_time: formDataFromModal.startTime,
            end_time: formDataFromModal.endTime,
            type: formDataFromModal.type,
            location_name: formDataFromModal.location,
            notes: formDataFromModal.notes || ''
        };

        if (formDataFromModal.id) {
            updateMutation.mutate({ shiftId: formDataFromModal.id, data: payload }, {
                onSuccess: () => {
                    setShifts(prev => prev.map(s => s.id === formDataFromModal.id ? ({ ...s, ...formDataFromModal, employee: employeeData }) : s));
                    setShowShiftFormModal(false);
                    setCurrentShift(null);
                    setLoading(false);
                },
                onError: (err) => {
                    setError(err?.message || 'Failed to update shift');
                    setLoading(false);
                }
            });
        } else {
            createMutation.mutate(payload, {
                onSuccess: (created) => {
                    const createdShift = created && created.data ? created.data : created;
                    setShifts(prev => [...prev, { ...payload, id: createdShift.shift_id || createdShift.id, employee: employeeData, employeeId: payload.employee_id, date: payload.shift_date, startTime: payload.start_time, endTime: payload.end_time, location: payload.location_name }]);
                    setShowShiftFormModal(false);
                    setCurrentShift(null);
                    setLoading(false);
                },
                onError: (err) => {
                    setError(err?.message || 'Failed to create shift');
                    setLoading(false);
                }
            });
        }
    };

    const clearFilters = () => {
        setSearchTerm(''); setFilterEmployeeId(''); setFilterDepartment(''); setStartDate(''); setEndDate('');
    };

    const getShiftTypeClasses = (type) => {
        switch (type) {
            case 'Regular': return 'bg-blue-500/10 text-blue-500 border-blue-500/20 shadow-blue-500/10';
            case 'Late Shift': return 'bg-purple-500/10 text-purple-500 border-purple-500/20 shadow-purple-500/10';
            case 'Night Shift': return 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20 shadow-indigo-500/10';
            case 'Weekend': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-emerald-500/10';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20 shadow-slate-500/10';
        }
    };

    const getShiftTypeIcon = (type) => {
        switch (type) {
            case 'Regular': return <Sun size={18} />;
            case 'Late Shift': return <Clock size={18} />;
            case 'Night Shift': return <Moon size={18} />;
            case 'Weekend': return <Calendar size={18} />;
            default: return <Info size={18} />;
        }
    };

    const shiftFormFields = useMemo(() => [
        { name: 'employeeId', label: 'DEPLOYMENT SUBJECT', type: 'select', options: mockEmployeesForFilter.filter(emp => emp.value !== ''), required: true },
        { name: 'date', label: 'TEMPORAL BOUND (DATE)', type: 'date', required: true },
        { name: 'startTime', label: 'INGRESS TIME', type: 'time', required: true },
        { name: 'endTime', label: 'EGRESS TIME', type: 'time', required: true },
        { name: 'type', label: 'PROTOCOL CLASS', type: 'select', options: mockShiftTypes.filter(type => type.value !== ''), required: true },
        { name: 'location', label: 'DEPLOYMENT HUB', type: 'select', options: mockLocations.filter(loc => loc.value !== ''), required: true },
        { name: 'notes', label: 'LOG ANNOTATIONS', type: 'textarea', rows: 3 },
    ], [mockEmployeesForFilter, mockShiftTypes, mockLocations]);

    if (loading && !shifts.length) {
        return (
            <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
                <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
                    <Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Synchronizing Temporal Grid...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
            {/* Background Orbs */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto">
                {/* Header Section */}
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
                    <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                                <Calendar className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                                Temporal <span className="text-blue-600 dark:text-blue-400">Flux</span>
                            </h1>
                        </div>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
                            <Activity size={14} className="text-blue-500" /> Shift Management Registry / Real-time Allocation
                        </p>
                    </motion.div>

                    <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
                        <motion.button
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleAddShift}
                            className="px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group"
                        >
                            <Plus size={20} className="group-hover:rotate-90 transition-all" /> Deploy New Cycle
                        </motion.button>
                        <Link to="/hr/employees">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
                            >
                                <ArrowLeft size={18} /> Exit Matrix
                            </motion.button>
                        </Link>
                    </div>
                </header>

                {/* Filter Matrix */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl mb-12"
                >
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-2xl shadow-lg">
                            <Search size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase italic tracking-widest leading-none mb-1">Parameter Scan</h2>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Filtering Target Vectors</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        <div className="relative group/input">
                            <Input
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Subject / Class / Hub..."
                                className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs pl-12 uppercase"
                            />
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-blue-500 transition-colors" size={18} />
                        </div>
                        <Select
                            options={mockEmployeesForFilter}
                            value={filterEmployeeId}
                            onChange={(value) => setFilterEmployeeId(value)}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                        />
                        <Select
                            options={mockDepartmentsForFilter}
                            value={filterDepartment}
                            onChange={(value) => setFilterDepartment(value)}
                            className="h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                        />
                        <div className="flex gap-3">
                            <Input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="flex-1 h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                            />
                            <Input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="flex-1 h-14 bg-white/50 dark:bg-slate-900/50 border-white/50 dark:border-slate-700/50 rounded-2xl font-bold italic text-xs"
                            />
                        </div>
                    </div>
                </motion.div>

                {/* Grid Display */}
                <div className="space-y-12">
                    {Object.keys(groupedShifts).sort().map((date, idx) => (
                        <motion.div
                            key={date}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-[0.2em] mb-6 pb-2 border-b-2 border-slate-900/5 dark:border-white/5 flex items-center gap-3">
                                <span className="text-blue-600 dark:text-blue-400 italic">Temporal Node:</span>
                                {new Date(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {groupedShifts[date].map(shift => (
                                    <motion.div
                                        key={shift.id}
                                        whileHover={{ y: -5, scale: 1.02 }}
                                        className={`p-8 rounded-[2.5rem] border backdrop-blur-3xl shadow-2xl flex flex-col justify-between group relative overflow-hidden ${getShiftTypeClasses(shift.type)}`}
                                    >
                                        <div className="absolute top-0 right-10 w-24 h-24 bg-current opacity-5 blur-[40px] rounded-full group-hover:blur-[20px] transition-all" />

                                        <div>
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-1 italic">Subject</p>
                                                    <h4 className="text-lg font-black uppercase italic tracking-tighter leading-none">{shift.employee.name}</h4>
                                                </div>
                                                <div className="p-3 bg-white/20 dark:bg-black/20 rounded-2xl backdrop-blur-md">
                                                    {getShiftTypeIcon(shift.type)}
                                                </div>
                                            </div>

                                            <div className="space-y-4 mb-8">
                                                <div className="flex items-center gap-3">
                                                    <Building2 size={14} className="opacity-50" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest italic">{shift.employee.department}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <Clock size={16} className="text-blue-500" />
                                                    <span className="text-sm font-black italic tracking-tighter font-mono">{shift.startTime} <span className="opacity-30 mx-1">/</span> {shift.endTime}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <MapPin size={14} className="opacity-50" />
                                                    <span className="text-[10px] font-bold uppercase tracking-widest italic">{shift.location}</span>
                                                </div>
                                            </div>

                                            {shift.notes && (
                                                <div className="p-4 bg-black/5 dark:bg-white/5 rounded-2xl border border-current border-opacity-10 mb-8 backdrop-blur-sm">
                                                    <p className="text-[10px] font-bold italic opacity-70 flex items-start gap-2">
                                                        <FileText size={12} className="flex-shrink-0 mt-0.5" />
                                                        {shift.notes}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex gap-3 pt-6 border-t border-current border-opacity-10">
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleEditShift(shift)}
                                                className="flex-1 p-3 rounded-2xl bg-white/80 dark:bg-slate-900/80 text-[10px] font-black uppercase italic tracking-widest text-slate-900 dark:text-white border border-current border-opacity-20 shadow-xl"
                                            >
                                                Edit
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1 }}
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => confirmDeleteShift(shift.id)}
                                                className="p-3 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/30 hover:bg-rose-500 hover:text-white transition-all shadow-xl"
                                            >
                                                <Trash2 size={16} />
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))}

                    {Object.keys(groupedShifts).length === 0 && (
                        <div className="text-center py-32 flex flex-col items-center gap-8 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl">
                            <div className="p-10 bg-slate-900/5 dark:bg-white/5 rounded-[3rem] text-slate-300 dark:text-slate-600">
                                <Zap size={80} className="animate-pulse" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-widest mb-2">Null State Detected</h3>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] italic leading-relaxed">No Temporal Cycles Registered for These Parameters</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Verification Gateways */}
            <AnimatePresence>
                {showDeleteConfirmModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDeleteConfirmModal(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-md" />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-white/20 dark:border-slate-800">
                            <div className="h-2 w-full bg-rose-500" />
                            <div className="p-12">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-500">
                                        <ShieldAlert size={32} />
                                    </div>
                                    <button onClick={() => setShowDeleteConfirmModal(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                                        <X size={24} />
                                    </button>
                                </div>
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4 leading-none text-center">Terminate Cycle?</h2>
                                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 italic text-center leading-relaxed mb-10">
                                    Are you sure you want to scrub the shift for <span className="font-black text-slate-900 dark:text-white">{shifts.find(s => s.id === shiftToDelete)?.employee.name}</span>? This timeline alteration is permanent.
                                </p>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowDeleteConfirmModal(false)} className="flex-1 px-8 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-black uppercase tracking-widest italic text-slate-500">Aborted</button>
                                    <button onClick={handleDeleteConfirmed} className="flex-1 px-8 py-4 rounded-2xl bg-rose-500 text-white text-xs font-black uppercase tracking-widest italic shadow-xl shadow-rose-500/20">Confirm Scrub</button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {showShiftFormModal && (
                <Modal
                    isOpen={showShiftFormModal}
                    onClose={() => { setShowShiftFormModal(false); setCurrentShift(null); setShiftFormErrors({}); }}
                    title={currentShift && currentShift.id ? "Configuration Sync" : "Deploy Cycle"}
                    icon={currentShift && currentShift.id ? <Edit size={24} className="text-blue-500" /> : <Plus size={24} className="text-emerald-500" />}
                    fields={shiftFormFields}
                    formData={currentShift}
                    onFieldChange={handleShiftFormChange}
                    onSubmit={handleSaveShift}
                    errors={shiftFormErrors}
                />
            )}
        </div>
    );
};

export default ShiftSchedulePage;
