// pages/LeaveManagement/LeaveRequestPage.jsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
    useLeaveRequests,
    useCreateLeaveRequest,
    useDeleteLeaveRequest,
    useLeavePolicies,
} from '../../hr/hooks/useLeaveRequests';
import { useEmployee } from '../../inventory/hooks/useEmployees';
import useDecodedToken from '../../../utils/useDecodeToken';


// Lucide React Icons
import {
    Calendar, ArrowLeft, User, MessageSquare, Plus, Edit, Trash2, AlertCircle,
    CheckCircle, XCircle, Clock, Send, FileText, Filter, ClipboardList
} from 'lucide-react';

const LeaveRequestPage = () => {

    const { data: policiesRes, isLoading: policiesLoading } = useLeavePolicies();
    const policies = policiesRes?.data || policiesRes || [];

    const leaveTypeOptions = [
        { value: '', label: 'Select Leave Type' },
        ...policies.map(p => ({ value: p.id, label: p.leave_type_name }))
    ];

    // --- End Inline Mock Data ---

    // --- Current employee from backend ---
    const { decodedToken, loading: tokenLoading } = useDecodedToken();
    const employeeId = decodedToken?.employee_id || decodedToken?.employeeId || decodedToken?.sub || decodedToken?.id;
    console.log(employeeId);

    const { data: empRes, isLoading: empLoading, isError: empIsError, error: empError } = useEmployee(employeeId);
    const employee = empRes?.data || empRes || null;

    // When employee data becomes available, populate the form's employee fields
    useEffect(() => {
        if (employee) {
            setFormData(prev => ({ ...prev, employeeId: employee.id || '', employeeName: employee.name || '' }));
        }
    }, [employee]);

    const initialFormData = {
        employeeId: '', // will be filled when employee loads
        employeeName: '',
        leave_policy_id: '',
        startDate: '',
        endDate: '',
        numberOfDays: 0,
        reason: '',
    };

    const [formData, setFormData] = useState(initialFormData);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [submitError, setSubmitError] = useState(null);
    const [formValidationErrors, setFormValidationErrors] = useState({});
    const [filterStatus, setFilterStatus] = useState('all');

    // --- Backend hooks ---
    const { data: listRes, isLoading: listLoading, isError: listIsError, error: listError } =
        useLeaveRequests(employeeId ? { employee_id: employeeId } : {}, { enabled: !!employeeId });
    const createMutation = useCreateLeaveRequest();
    const deleteMutation = useDeleteLeaveRequest();

    const leaveRequests = listRes && listRes.data ? listRes.data : [];

    useEffect(() => {
        // Sync remote loading state to page-level loading flag
        setLoading(tokenLoading || empLoading || listLoading || createMutation.isPending || deleteMutation.isPending);
        if (listIsError) setError(listError);
        if (empIsError && empError) setError(empError);
    }, [tokenLoading, empLoading, listLoading, createMutation.isPending, deleteMutation.isPending, listIsError, listError, empIsError, empError]);

    // Update number of days when start/end dates change
    useEffect(() => {
        if (formData.startDate && formData.endDate) {
            const start = new Date(formData.startDate);
            const end = new Date(formData.endDate);
            if (start <= end) {
                const diffTime = Math.abs(end - start);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include start day
                setFormData(prev => ({ ...prev, numberOfDays: diffDays }));
            } else {
                setFormData(prev => ({ ...prev, numberOfDays: 0 }));
            }
        } else {
            setFormData(prev => ({ ...prev, numberOfDays: 0 }));
        }
    }, [formData.startDate, formData.endDate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
        if (formValidationErrors[name]) {
            setFormValidationErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.leave_policy_id) errors.leave_policy_id = 'Leave Type is required.';
        if (!formData.startDate) errors.startDate = 'Start Date is required.';
        if (!formData.endDate) errors.endDate = 'End Date is required.';
        if (new Date(formData.startDate) > new Date(formData.endDate)) {
            errors.endDate = 'End Date cannot be before Start Date.';
        }
        if (formData.numberOfDays <= 0) errors.numberOfDays = 'Number of days must be greater than zero.';
        if (!formData.reason.trim()) errors.reason = 'Reason for leave is required.';

        // Check leave balance
        const balances = employee?.leaveBalances || [];
        const selectedBalance = balances.find(
            (b) => String(b.leave_policy_id) === String(formData.leave_policy_id)
        );

        if (selectedBalance) {
            const remaining = Number(selectedBalance.accrued_days || 0) +
                Number(selectedBalance.carryover_days || 0) -
                Number(selectedBalance.used_days || 0);
            if (formData.numberOfDays > remaining) {
                errors.numberOfDays = `Insufficient balance. Available: ${remaining} days.`;
            }
        }


        setFormValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError(null);

        if (!validateForm()) {
            setSubmitError('Please correct the highlighted errors in the form.');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        setLoading(true);
        try {
            setSubmitError(null);
            // Backend expects fields like employee_id, leave_policy_id, start_date, end_date, reason
            const payload = {
                employee_id: employee?.id || formData.employeeId,
                leave_policy_id: formData.leave_policy_id,
                start_date: formData.startDate,
                end_date: formData.endDate,
                reason: formData.reason,
                number_of_days: formData.numberOfDays
            };
            await createMutation.mutateAsync(payload);
            alert('Leave request submitted successfully! It is now pending approval.');
            setFormData(initialFormData);
        } catch (err) {
            setSubmitError(`Failed to submit leave request. ${err.message || ''}`);
            console.error('Submission error:', err);
        }
    };

    const handleCancelRequest = async (requestId) => {
        // Replaced window.confirm with a custom modal in a real app
        // For this mock, keeping window.confirm for simplicity
        if (!window.confirm('Are you sure you want to cancel this leave request?')) return;
        try {
            setSubmitError(null);
            await deleteMutation.mutateAsync(requestId);
            alert('Leave request canceled successfully.');
        } catch (err) {
            setSubmitError(`Failed to cancel leave request. ${err.message || ''}`);
            console.error('Cancel error:', err);
        }
    };

    const getStatusClasses = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            case 'Canceled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredRequests = (leaveRequests || []).filter(req =>
        filterStatus === 'all' || req.status === filterStatus
    );

    return (
        <div className="container mx-auto p-6 bg-gradient-to-br from-green-50 to-teal-50 min-h-screen font-inter">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
                    <Calendar className="w-10 h-10 text-teal-600" /> Leave Request
                </h1>
                <Link to="/hr/leave-history">
                    <Button variant="secondary" className="flex items-center gap-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </Button>
                </Link>
            </div>

            {loading && (
                <div className="text-center py-12 bg-white rounded-xl shadow-lg">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600">Loading leave data...</p>
                </div>
            )}

            {submitError && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl relative mb-6 shadow-md" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="mr-3" size={24} />
                        <div>
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline ml-2">{submitError}</span>
                        </div>
                    </div>
                </div>
            )}

            {!loading && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Leave Request Form */}
                    <Card className="lg:col-span-1 p-8 rounded-xl shadow-lg border border-gray-100 bg-white h-fit">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                            <Send size={24} className="text-green-500" /> Submit New Request
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                label="Employee Name"
                                name="employeeName"
                                value={formData.employeeName}
                                disabled
                                icon={<User size={18} className="text-gray-400" />}
                            />
                            <Select
                                label="Leave Type"
                                name="leave_policy_id"
                                options={leaveTypeOptions}
                                value={formData.leave_policy_id}
                                onChange={handleChange}
                                required
                                error={formValidationErrors.leave_policy_id}
                                icon={<FileText size={18} className="text-gray-400" />}
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Start Date"
                                    name="startDate"
                                    type="date"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                    error={formValidationErrors.startDate}
                                    icon={<Calendar size={18} className="text-gray-400" />}
                                />
                                <Input
                                    label="End Date"
                                    name="endDate"
                                    type="date"
                                    value={formData.endDate}
                                    onChange={handleChange}
                                    required
                                    error={formValidationErrors.endDate}
                                    icon={<Calendar size={18} className="text-gray-400" />}
                                />
                            </div>
                            <Input
                                label="Number of Days"
                                name="numberOfDays"
                                type="number"
                                value={formData.numberOfDays}
                                disabled // Calculated automatically
                                error={formValidationErrors.numberOfDays}
                                icon={<Clock size={18} className="text-gray-400" />}
                            />
                            <Input
                                label="Reason for Leave"
                                name="reason"
                                type="textarea"
                                value={formData.reason}
                                onChange={handleChange}
                                placeholder="Briefly explain your reason for leave."
                                rows="3"
                                required
                                error={formValidationErrors.reason}
                                icon={<MessageSquare size={18} className="text-gray-400" />}
                            />
                            <Button
                                type="submit"
                                variant="primary"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                {loading ? 'Submitting...' : (
                                    <>
                                        <Send size={20} /> Submit Request
                                    </>
                                )}
                            </Button>
                        </form>
                    </Card>

                    {/* Leave Balances & Request History */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Leave Balances */}
                        <Card className="p-8 rounded-xl shadow-lg border border-gray-100 bg-white">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                                <FileText size={24} className="text-blue-500" /> Your Leave Balances
                            </h2>
                            {employee?.leaveBalances?.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {employee.leaveBalances.map(balance => (
                                        <div key={balance.leave_policy_id} className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                            <div className="flex justify-between items-start mb-3">
                                                <p className="font-bold text-gray-800">{balance.leave_type_name}</p>
                                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Active</span>
                                            </div>
                                            <div className="space-y-1 text-sm">
                                                <div className="flex justify-between text-gray-500">
                                                    <span>Accrued</span>
                                                    <span>{balance.accrued_days}</span>
                                                </div>
                                                <div className="flex justify-between text-gray-500">
                                                    <span>Carryover</span>
                                                    <span>{balance.carryover_days}</span>
                                                </div>
                                                <div className="flex justify-between text-red-500 font-medium">
                                                    <span>Used</span>
                                                    <span>-{balance.used_days}</span>
                                                </div>
                                                <div className="pt-2 mt-2 border-t flex justify-between font-bold text-teal-600 text-lg">
                                                    <span>Remaining</span>
                                                    <span>{(Number(balance.accrued_days) + Number(balance.carryover_days) - Number(balance.used_days)).toFixed(1)} Days</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 text-center py-4 italic">No leave balance information available for your profile.</p>
                            )}
                        </Card>

                        {/* Leave Request History */}
                        <Card className="p-8 rounded-xl shadow-lg border border-gray-100 bg-white">
                            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                                <ClipboardList size={24} className="text-purple-500" /> Your Leave Requests
                            </h2>
                            <div className="mb-4">
                                <Select
                                    label="Filter by Status"
                                    name="filterStatus"
                                    options={[
                                        { value: 'all', label: 'All Statuses' },
                                        { value: 'Pending', label: 'Pending' },
                                        { value: 'Approved', label: 'Approved' },
                                        { value: 'Rejected', label: 'Rejected' },
                                        { value: 'Canceled', label: 'Canceled' },
                                    ]}
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    icon={<Filter size={18} className="text-gray-400" />}
                                />
                            </div>

                            {filteredRequests.length > 0 ? (
                                <ul className="space-y-4">
                                    {filteredRequests.map(request => (
                                        <li key={request.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
                                            <div className="flex justify-between items-center mb-2">
                                                <p className="text-md font-semibold text-gray-800">
                                                    {request.leave_type_name} ({request.number_of_days} days)
                                                </p>
                                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClasses(request.status)}`}>
                                                    {request.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-1">
                                                <Calendar size={14} className="inline-block mr-1" />
                                                {request.start_date} to {request.end_date}
                                            </p>
                                            <p className="text-sm text-gray-700 italic border-l-2 border-gray-300 pl-2 mb-2">
                                                Reason: {request.reason}
                                            </p>
                                            {
                                                request.approverComments && (
                                                    <p className="text-sm text-red-600 border-l-2 border-red-300 pl-2 mb-2">
                                                        Approver Comments: {request.approverComments}
                                                    </p>
                                                )
                                            }
                                            < div className="flex justify-between items-center text-xs text-gray-500 mt-2" >
                                                <span>Requested: {new Date(request.created_at).toLocaleDateString()}</span>
                                                {
                                                    request.status !== 'Pending' && request.approver && (
                                                        <span>
                                                            {request.status} by {request.approver_name || request.approver?.name} on {new Date(request.updated_at).toLocaleDateString()}
                                                        </span>
                                                    )
                                                }
                                            </div>
                                            {request.status === 'Pending' && (
                                                <div className="flex justify-end mt-3">
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleCancelRequest(request.id)}
                                                        className="flex items-center gap-1"
                                                    >
                                                        <XCircle size={16} /> Cancel Request
                                                    </Button>
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="text-center py-10 text-gray-500 text-lg">
                                    No leave requests found.
                                </div>
                            )}
                        </Card>
                    </div>
                </div >
            )}
        </div >
    );
};

export default LeaveRequestPage;
