// pages/LeaveManagement/LeaveApprovalPage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
    useLeaveRequests,
    useApproveLeaveRequest,
    useRejectLeaveRequest
} from '../hooks/useLeaveRequests';
import { useEmployees } from '../hooks/useEmployees';

import {
    Calendar, ArrowLeft, User, MessageSquare, CheckCircle, XCircle, Clock,
    AlertCircle, Filter, Search, ClipboardList, Send, Tag
} from 'lucide-react';

const LeaveApprovalPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterEmployeeId, setFilterEmployeeId] = useState('');
    const [filterStatus, setFilterStatus] = useState('Pending');
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [modalInitialComments, setModalInitialComments] = useState('');
    const [approvalAction, setApprovalAction] = useState('');

    const leaveRequestStatuses = [
        { value: 'all', label: 'All Statuses' },
        { value: 'Pending', label: 'Pending' },
        { value: 'Approved', label: 'Approved' },
        { value: 'Rejected', label: 'Rejected' },
        { value: 'Canceled', label: 'Canceled' },
    ];

    const { data: listRes, isLoading: listLoading, error: listError } = useLeaveRequests({
        status: filterStatus === 'all' ? undefined : filterStatus,
        employee_id: filterEmployeeId || undefined
    });
    const leaveRequests = listRes?.data || listRes || [];

    const { data: employeesRes } = useEmployees();
    const employeesList = employeesRes?.data || employeesRes || [];

    const approveMutation = useApproveLeaveRequest();
    const rejectMutation = useRejectLeaveRequest();

    const loading = listLoading || approveMutation.isPending || rejectMutation.isPending;
    const error = listError?.message || null;
    const [submitError, setSubmitError] = useState(null);

    const mockEmployeesForFilter = [
        { value: '', label: 'All Employees' },
        ...employeesList.map(emp => ({ value: emp.id, label: emp.name }))
    ];

    const filteredRequests = useMemo(() => {
        return (leaveRequests || []).filter(request => {
            const matchesSearchTerm = searchTerm.trim() === '' ||
                (request.employee?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (request.leave_type_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (request.reason || '').toLowerCase().includes(searchTerm.toLowerCase());

            const matchesEmployee = filterEmployeeId === '' || String(request.employee_id) === String(filterEmployeeId);
            const matchesStatus = filterStatus === 'all' || request.status === filterStatus;

            return matchesSearchTerm && matchesEmployee && matchesStatus;
        }).sort((a, b) => new Date(b.created_at || b.requestedDate) - new Date(a.created_at || a.requestedDate));
    }, [leaveRequests, searchTerm, filterEmployeeId, filterStatus]);

    const getStatusClasses = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Approved': return 'bg-green-100 text-green-800';
            case 'Rejected': return 'bg-red-100 text-red-800';
            case 'Canceled': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleOpenApprovalModal = (request, action) => {
        setSelectedRequest(request);
        setApprovalAction(action);
        setModalInitialComments(''); // Clear previous comments for the modal form
        setShowApprovalModal(true);
    };

    // This function will be called by ModalWithForm's onSubmit
    const handleProcessApproval = async (formDataFromModal) => {
        if (!selectedRequest) return;

        const finalComments = formDataFromModal.approvalComments.trim() ||
            (approvalAction === 'approve' ? 'Approved.' : 'Rejected.');

        try {
            if (approvalAction === 'approve') {
                await approveMutation.mutateAsync({ id: selectedRequest.id, approver_comments: finalComments });
            } else {
                await rejectMutation.mutateAsync({ id: selectedRequest.id, approver_comments: finalComments });
            }

            alert(`Leave request for ${selectedRequest.employee?.name || 'employee'} ${approvalAction === 'approve' ? 'approved' : 'rejected'} successfully!`);
            setShowApprovalModal(false);
            setSelectedRequest(null);
            setModalInitialComments('');
        } catch (err) {
            setSubmitError(`Failed to ${approvalAction} leave request. ${err.message || ''}`);
            console.error('Approval error:', err);
        }
    };

    // Define the fields for the ModalWithForm
    const modalFields = [
        {
            name: 'employeeNameDisplay',
            label: 'Employee',
            type: 'text',
            readOnly: true,
            defaultValue: selectedRequest?.employee.name || '',
            icon: User
        },
        {
            name: 'leaveTypeDisplay',
            label: 'Leave Type',
            type: 'text',
            readOnly: true,
            defaultValue: selectedRequest?.leave_type_name || '',
            icon: Tag // Using Tag icon for generic text display
        },
        {
            name: 'datesDisplay',
            label: 'Dates',
            type: 'text',
            readOnly: true,
            defaultValue: selectedRequest ? `${selectedRequest.start_date} to ${selectedRequest.end_date} (${selectedRequest.number_of_days} days)` : '',
            icon: Calendar
        },
        {
            name: 'reasonDisplay',
            label: 'Reason',
            type: 'textarea', // Use 'textarea' for the type
            readOnly: true,
            defaultValue: selectedRequest?.reason || '',
            rows: 3,
            icon: MessageSquare
        },
        {
            name: 'approvalComments',
            label: `Comments for Employee (${approvalAction === 'approve' ? 'Optional' : 'Required for Rejection'})`,
            type: 'textarea',
            placeholder: approvalAction === 'approve' ? 'Add a message for the employee upon approval.' : 'Provide a reason for rejection.',
            rows: 3,
            required: approvalAction === 'reject', // Make comments required only for rejection
            icon: MessageSquare
        },
    ];


    return (
        <div className="container mx-auto p-6 bg-gradient-to-br from-purple-50 to-pink-50 min-h-screen font-inter">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
                    <ClipboardList className="w-10 h-10 text-purple-600" /> Leave Approval
                </h1>
                <Link to="/hr/leave-history">
                    <Button variant="secondary" className="flex items-center gap-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </Button>
                </Link>
            </div>

            {requestsLoading && (
                <div className="text-center py-12 bg-white rounded-xl shadow-lg">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600">Loading leave requests...</p>
                </div>
            )}

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl relative mb-6 shadow-md" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="mr-3" size={24} />
                        <div>
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline ml-2">{error}</span>
                        </div>
                    </div>
                </div>
            )}

            {!requestsLoading && (
                <>
                    {/* Filter and Search Section */}
                    <Card className="p-6 rounded-xl shadow-lg border border-gray-100 bg-white mb-8">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <Input
                                label="Search Requests"
                                name="searchTerm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search by employee, type, reason..."
                                icon={<Search size={18} className="text-gray-400" />}
                            />
                            <Select
                                label="Filter by Employee"
                                name="filterEmployeeId"
                                options={mockEmployeesForFilter}
                                value={filterEmployeeId}
                                onChange={(e) => setFilterEmployeeId(e.target.value)}
                                icon={<User size={18} className="text-gray-400" />}
                            />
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
                    </Card>

                    {/* Leave Request List for Approval */}
                    <Card className="p-8 rounded-xl shadow-lg border border-gray-100 bg-white">
                        <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                            <Send size={24} className="text-purple-500" /> Requests for Your Action
                        </h2>
                        {filteredRequests.length > 0 ? (
                            <ul className="space-y-6">
                                {filteredRequests.map(request => (
                                    <li key={request.id} className="p-5 bg-gray-50 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <p className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                                    <User size={20} className="text-indigo-600" /> {request.employee?.name}
                                                </p>
                                                <p className="text-md text-gray-700 mt-1">
                                                    {request.leave_type_name} ({request.number_of_days} days)
                                                </p>
                                                <p className="text-sm text-gray-600 flex items-center gap-1">
                                                    <Calendar size={14} /> {request.start_date} to {request.end_date}
                                                </p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusClasses(request.status)}`}>
                                                {request.status}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 italic border-l-2 border-gray-300 pl-2 mb-3">
                                            Reason: {request.reason}
                                        </p>
                                        {request.approverComments && (
                                            <p className="text-sm text-gray-700 border-l-2 border-blue-300 pl-2 mb-3">
                                                Approver Comments: {request.approverComments}
                                            </p>
                                        )}
                                        <div className="flex justify-between items-center text-xs text-gray-500 mt-2">
                                            <span>Requested: {new Date(request.created_at).toLocaleDateString()}</span>
                                            {request.status !== 'Pending' && request.approver && (
                                                <span>
                                                    {request.status} by {request.approver_name || request.approver?.name} on {new Date(request.updated_at).toLocaleDateString()}
                                                </span>
                                            )}
                                        </div>
                                        {request.status === 'Pending' && (
                                            <div className="flex justify-end gap-2 mt-4">
                                                <Button
                                                    variant="success"
                                                    size="sm"
                                                    onClick={() => handleOpenApprovalModal(request, 'approve')}
                                                    className="flex items-center gap-1 px-3 py-1.5"
                                                >
                                                    <CheckCircle size={16} /> Approve
                                                </Button>
                                                <Button
                                                    variant="danger"
                                                    size="sm"
                                                    onClick={() => handleOpenApprovalModal(request, 'reject')}
                                                    className="flex items-center gap-1 px-3 py-1.5"
                                                >
                                                    <XCircle size={16} /> Reject
                                                </Button>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-10 text-gray-500 text-lg">
                                No leave requests found requiring your approval.
                            </div>
                        )}
                    </Card>
                </>
            )}

            {/* Approval/Rejection Modal using ModalWithForm */}
            <ModalWithForm
                isOpen={showApprovalModal}
                onClose={() => setShowApprovalModal(false)}
                onSubmit={handleProcessApproval} // ModalWithForm handles its own submit
                title={`${approvalAction === 'approve' ? 'Approve' : 'Reject'} Leave Request`}
                fields={modalFields} // Pass the defined fields array
                formData={{ approvalComments: modalInitialComments }} // Pass initial form data for comments
                onFieldChange={(name, value) => {
                    if (name === 'approvalComments') {
                        setModalInitialComments(value); // Update temporary state for comments
                    }
                }}
            >
                {/* ModalWithForm renders its own content based on 'fields' prop */}
                {/* We can still add some custom content here if needed, but the form is handled by fields */}
                {selectedRequest && (
                    <div className="space-y-2 text-gray-700 mb-4">
                        <p>Reviewing request for: <span className="font-semibold">{selectedRequest.employee?.name}</span></p>
                        <p>Leave Type: <span className="font-medium">{selectedRequest.leave_type_name}</span></p>
                        <p>Dates: <span className="font-medium">{selectedRequest.start_date} to {selectedRequest.end_date} ({selectedRequest.number_of_days} days)</span></p>
                        <p className="italic">Reason: "{selectedRequest.reason}"</p>
                    </div>
                )}
            </ModalWithForm>
        </div>
    );
};

export default LeaveApprovalPage;
