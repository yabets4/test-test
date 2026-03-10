// pages/PerformanceManagement/FeedbackLog.jsx

import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useFeedback, useDeleteFeedback, useCreateFeedback } from '../hooks/usePerformance';
import { useEmployees } from '../hooks/useEmployees';

// Lucide React Icons
import {
    MessageSquare, ArrowLeft, User, Filter, AlertCircle, CalendarDays, CheckCircle, XCircle,
    Star, ThumbsUp, ThumbsDown, Info, Clock, Edit, Trash2, Plus, X
} from 'lucide-react';

const FeedbackLog = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('all');
    const [filterFeedbackType, setFilterFeedbackType] = useState('all');
    const [filterDateRange, setFilterDateRange] = useState('all');

    const { data: employeesData = [] } = useEmployees();
    const employeesArray = Array.isArray(employeesData)
        ? employeesData
        : (employeesData?.data ?? employeesData?.rows ?? []);
    const mockEmployeesForFilter = [
        { value: 'all', label: 'All Employees' },
        ...employeesArray.map(emp => ({
            value: emp.employee_id ?? emp.id ?? emp.employeeId ?? '',
            label: (emp.full_name ?? emp.fullName ?? emp.name ?? `${(emp.first_name ?? '')} ${(emp.last_name ?? '')}`.trim()) || 'Unknown'
        }))
    ];

    const mockFeedbackTypes = [
        { value: 'all', label: 'All Types' },
        { value: 'Positive', label: 'Positive' },
        { value: 'Constructive', label: 'Constructive' },
        { value: 'General', label: 'General' },
    ];

    const mockDateRanges = [
        { value: 'all', label: 'All Time' },
        { value: 'last_30_days', label: 'Last 30 Days' },
        { value: 'this_month', label: 'This Month' },
        { value: 'this_year', label: 'This Year' },
        { value: 'last_year', label: 'Last Year' },
    ];
    // --- End Inline Mock Data ---

    const params = {};
    if (filterEmployeeId && filterEmployeeId !== 'all') params.employee_id = filterEmployeeId;
    if (filterFeedbackType && filterFeedbackType !== 'all') params.type = filterFeedbackType;
    const { data: feedbackEntries = [], isLoading, isError, error } = useFeedback(params);
    const deleteFeedback = useDeleteFeedback();
    const createFeedback = useCreateFeedback();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newFeedbackData, setNewFeedbackData] = useState({
        toEmployeeId: '',
        type: 'Positive',
        content: '',
        date: new Date().toISOString().split('T')[0]
    });

    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setNewFeedbackData({
            toEmployeeId: '',
            type: 'Positive',
            content: '',
            date: new Date().toISOString().split('T')[0]
        });
    };

    const handleNewFeedbackChange = (e) => {
        const { name, value } = e.target;
        setNewFeedbackData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitFeedback = (e) => {
        e.preventDefault();
        if (!newFeedbackData.toEmployeeId || !newFeedbackData.content) {
            alert('Please fill in all required fields.');
            return;
        }

        // Use a dummy from_employee_id for now as we don't have auth user context readily available in this component snippet
        // In a real app, this should come from the logged-in user context
        const payload = {
            ...newFeedbackData,
            from_employee_id: 'emp-001' // Placeholder: assume current user is emp-001 by default if context missing
        };

        createFeedback.mutate(payload, {
            onSuccess: () => {
                handleCloseModal();
                alert('Feedback submitted successfully!');
            },
            onError: (err) => alert(err.message || 'Failed to submit feedback')
        });
    };

    const filteredFeedback = useMemo(() => {
        const entriesArray = Array.isArray(feedbackEntries)
            ? feedbackEntries
            : (feedbackEntries?.data ?? feedbackEntries?.rows ?? []);
        let filtered = entriesArray;

        // Search by employee name, giver name, or content
        if (searchTerm.trim() !== '') {
            filtered = filtered.filter(entry =>
                (entry.to_employee_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (entry.from_employee_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (entry.content || '').toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter by employee
        if (filterEmployeeId !== 'all') {
            filtered = filtered.filter(entry =>
                entry.to_employee_id === filterEmployeeId ||
                entry.from_employee_id === filterEmployeeId
            );
        }

        // Filter by feedback type
        if (filterFeedbackType !== 'all') {
            filtered = filtered.filter(entry => (entry.type || '').toLowerCase() === filterFeedbackType.toLowerCase());
        }

        // Filter by date range
        const today = new Date();
        filtered = filtered.filter(entry => {
            if (!entry.date) return false;
            const entryDate = new Date(entry.date);
            switch (filterDateRange) {
                case 'last_30_days':
                    const thirtyDaysAgo = new Date(today);
                    thirtyDaysAgo.setDate(today.getDate() - 30);
                    return entryDate >= thirtyDaysAgo && entryDate <= today;
                case 'this_month':
                    return entryDate.getMonth() === today.getMonth() && entryDate.getFullYear() === today.getFullYear();
                case 'this_year':
                    return entryDate.getFullYear() === today.getFullYear();
                case 'last_year':
                    return entryDate.getFullYear() === today.getFullYear() - 1;
                case 'all':
                default:
                    return true;
            }
        });

        return filtered.sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort by most recent date
    }, [feedbackEntries, searchTerm, filterEmployeeId, filterFeedbackType, filterDateRange]);

    const getFeedbackTypeClasses = (type) => {
        switch (type) {
            case 'Positive': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'Constructive': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
            case 'General': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        }
    };

    const getFeedbackTypeIcon = (type) => {
        switch (type) {
            case 'Positive': return <ThumbsUp size={16} className="text-green-500" />;
            case 'Constructive': return <ThumbsDown size={16} className="text-orange-500" />;
            case 'General': return <Info size={16} className="text-blue-500" />;
            default: return <MessageSquare size={16} className="text-gray-500" />;
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setFilterEmployeeId('all');
        setFilterFeedbackType('all');
        setFilterDateRange('all');
    };

    const handleEdit = (id) => {
        alert(`Edit feedback entry: ${id}`);
    };

    const handleDelete = (id) => {
        if (!window.confirm(`Are you sure you want to delete feedback entry ${id}?`)) return;
        deleteFeedback.mutate(id, {
            onSuccess: () => { },
            onError: (err) => alert(err.message || 'Failed to delete feedback')
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-black text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-8 transition-colors duration-300 font-inter">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-6">
                <h1 className="text-4xl font-extrabold text-gray-900 dark:text-gray-100 flex items-center gap-4">
                    <MessageSquare className="w-11 h-11 text-purple-600 dark:text-purple-400" /> Feedback Log
                </h1>
                <div className="flex gap-4 w-full sm:w-auto">
                    <Button variant="primary" onClick={handleOpenModal} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-purple-600 text-white border-none hover:bg-purple-700">
                        <Plus size={20} /> Give Feedback
                    </Button>
                    <Link to="/hr/performance" className="w-full sm:w-auto">
                        <Button variant="secondary" className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600">
                            <ArrowLeft size={20} /> Back to Performance
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">Loading feedback entries...</p>
                </div>
            )}
            {/* Error Alert */}
            {isError && (
                <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-6 py-4 rounded-xl relative mb-6 shadow-md" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="mr-3 text-red-500 dark:text-red-300" size={24} />
                        <div>
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline ml-2">{String(error)}</span>
                        </div>
                    </div>
                </div>
            )}

            {!isLoading && (
                <>
                    {/* Filter and Search Section */}
                    <Card className="p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 mb-10">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-3">
                            <Filter size={28} className="text-teal-600 dark:text-teal-400" /> Filter Feedback
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <Input
                                label="Search by Employee/Giver/Subject"
                                name="searchTerm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search..."
                                icon={<User size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Employee"
                                name="filterEmployeeId"
                                options={mockEmployeesForFilter}
                                value={filterEmployeeId}
                                onChange={(value) => setFilterEmployeeId(value)}
                                icon={<User size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Feedback Type"
                                name="filterFeedbackType"
                                options={mockFeedbackTypes}
                                value={filterFeedbackType}
                                onChange={(value) => setFilterFeedbackType(value)}
                                icon={<Star size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                            <Select
                                label="Filter by Date Range"
                                name="filterDateRange"
                                options={mockDateRanges}
                                value={filterDateRange}
                                onChange={(value) => setFilterDateRange(value)}
                                icon={<CalendarDays size={18} className="text-gray-400 dark:text-gray-500" />}
                            />
                        </div>
                        <div className="mt-6 text-right">
                            <Button
                                variant="secondary"
                                onClick={clearFilters}
                                className="px-6 py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600"
                            >
                                Clear Filters
                            </Button>
                        </div>
                    </Card>

                    {/* Feedback List */}
                    <Card className="p-8 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-gray-100 flex items-center gap-3">
                            <MessageSquare size={28} className="text-purple-600 dark:text-purple-400" /> All Feedback Entries
                        </h2>
                        {filteredFeedback.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredFeedback.map(entry => (
                                    <div key={entry.feedback_id || entry.id} className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-3 mb-3">
                                                {getFeedbackTypeIcon(entry.type)}
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getFeedbackTypeClasses(entry.type)}`}>
                                                    {entry.type}
                                                </span>
                                            </div>
                                            {/* <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">{entry.subject}</h3> */}
                                            <p className="text-gray-700 dark:text-gray-300 text-sm mb-2 flex items-center gap-2">
                                                <User size={16} /> <span className="font-medium">To: {entry.to_employee_name || 'Unknown'}</span>
                                            </p>
                                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 flex items-center gap-2">
                                                <User size={16} /> <span className="font-medium">From: {entry.from_employee_name || 'Unknown'}</span>
                                            </p>
                                            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-3">
                                                {entry.content}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                <CalendarDays size={12} /> {new Date(entry.date).toLocaleDateString()}
                                            </p>
                                            <div className="flex space-x-2">
                                                <Button variant="secondary" size="sm" onClick={() => handleEdit(entry.feedback_id || entry.id)}
                                                    className="p-1.5 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                                    <Edit size={16} />
                                                </Button>
                                                <Button variant="secondary" size="sm" onClick={() => handleDelete(entry.feedback_id || entry.id)}
                                                    className="p-1.5 rounded-md text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-800 transition-colors">
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 text-gray-500 dark:text-gray-400 text-lg font-medium">
                                <svg className="w-12 h-12 mx-auto mb-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                No feedback entries found matching your criteria.
                                <p className="text-sm mt-2">Try adjusting your filters or add new feedback.</p>
                            </div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
};

export default FeedbackLog;
