import React, { useState, useEffect } from 'react';
import {
    Plus, Save, Trash2, Edit2, Shield, Clock, FileText,
    Settings, CheckCircle, XCircle, Info, Calculator, Users
} from 'lucide-react';
import {
    useLeavePolicies,
    useCreateLeavePolicy,
    useUpdateLeavePolicy,
    useDeleteLeavePolicy
} from '../hooks/useLeaveRequests';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

const LeavePolicySettingsPage = () => {
    const { data: policiesRes, isLoading: loading } = useLeavePolicies();
    const policies = policiesRes?.data || policiesRes || [];

    const createMutation = useCreateLeavePolicy();
    const updateMutation = useUpdateLeavePolicy();
    const deleteMutation = useDeleteLeavePolicy();

    const [showForm, setShowForm] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState(null);

    const initialPolicyState = {
        leave_type_key: '',
        leave_type_name: '',
        accrual_method: 'fixed_yearly',
        days_per_year: 21,
        days_per_month: 1.75,
        max_carryover_days: 5,
        carryover_expiry_months: 12,
        min_advance_notice_days: 2,
        allow_half_day: true,
        requires_attachment: false,
        is_paid: true,
        gender_restricted: 'none',
        probation_allowed: false
    };

    const [formData, setFormData] = useState(initialPolicyState);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;

        setFormData(prev => {
            const newState = { ...prev, [name]: val };
            // Auto-calculate days_per_month if days_per_year changes
            if (name === 'days_per_year' && prev.accrual_method === 'monthly_accrual') {
                newState.days_per_month = parseFloat((val / 12).toFixed(2));
            }
            return newState;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingPolicy) {
                await updateMutation.mutateAsync({ id: editingPolicy.id, data: formData });
                alert('Policy updated');
            } else {
                await createMutation.mutateAsync(formData);
                alert('New policy created');
            }
            setShowForm(false);
            setEditingPolicy(null);
            setFormData(initialPolicyState);
        } catch (err) {
            alert(err.message || 'Action failed');
        }
    };

    const editPolicy = (policy) => {
        setEditingPolicy(policy);
        setFormData(policy);
        setShowForm(true);
    };

    const deletePolicy = async (id) => {
        if (!window.confirm('Archive this leave type? Note: Past records will not be deleted but new requests will be blocked.')) return;
        try {
            await deleteMutation.mutateAsync(id);
            alert('Policy archived');
        } catch (err) {
            alert('Failed to delete policy');
        }
    };

    if (loading) return <div className="flex justify-center p-20"><LoadingSpinner /></div>;

    return (
        <div className="container mx-auto p-6 bg-gray-50 min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                        <Settings className="text-blue-600" /> Leave Policy Engine
                    </h1>
                    <p className="text-gray-500 mt-1">Configure automated leave rules, balances, and accruals.</p>
                </div>
                <Button
                    variant="primary"
                    onClick={() => { setShowForm(!showForm); setEditingPolicy(null); setFormData(initialPolicyState); }}
                    className="flex items-center gap-2"
                >
                    {showForm ? <XCircle size={18} /> : <Plus size={18} />}
                    {showForm ? 'Cancel' : 'New Leave Type'}
                </Button>
            </div>

            {showForm && (
                <Card className="p-8 mb-10 shadow-xl border-t-4 border-t-blue-500 animate-in fade-in slide-in-from-top-4">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        {editingPolicy ? <Edit2 size={20} className="text-orange-500" /> : <Plus size={20} className="text-green-500" />}
                        {editingPolicy ? 'Update Leave Policy' : 'Create New Leave Policy'}
                    </h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Input
                            label="Policy Name (e.g. Annual Leave)"
                            name="leave_type_name"
                            value={formData.leave_type_name}
                            onChange={handleChange}
                            required
                            placeholder="e.g. Annual Vacation"
                        />
                        <Input
                            label="System Key (unique code)"
                            name="leave_type_key"
                            value={formData.leave_type_key}
                            onChange={handleChange}
                            disabled={editingPolicy}
                            required
                            placeholder="e.g. annual_leave"
                        />
                        <Select
                            label="Accrual Method"
                            name="accrual_method"
                            value={formData.accrual_method}
                            onChange={handleChange}
                            options={[
                                { value: 'fixed_yearly', label: 'Fixed Yearly (Jan 1)' },
                                { value: 'monthly_accrual', label: 'Monthly Accrual' },
                                { value: 'upfront', label: 'Upfront / One-time' }
                            ]}
                        />
                        <Input
                            label="Total Days (Yearly)"
                            name="days_per_year"
                            type="number"
                            value={formData.days_per_year}
                            onChange={handleChange}
                            step="0.5"
                        />
                        <Input
                            label="Days Per Month (Auto)"
                            name="days_per_month"
                            type="number"
                            value={formData.days_per_month}
                            disabled={formData.accrual_method !== 'monthly_accrual'}
                            onChange={handleChange}
                            step="0.01"
                        />
                        <Input
                            label="Max Carryover Days"
                            name="max_carryover_days"
                            type="number"
                            value={formData.max_carryover_days}
                            onChange={handleChange}
                        />
                        <Select
                            label="Gender restriction"
                            name="gender_restricted"
                            value={formData.gender_restricted}
                            onChange={handleChange}
                            options={[
                                { value: 'none', label: 'None' },
                                { value: 'male', label: 'Male Only' },
                                { value: 'female', label: 'Female Only' }
                            ]}
                        />
                        <div className="flex flex-col gap-4 justify-center">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="allow_half_day"
                                    checked={formData.allow_half_day}
                                    onChange={handleChange}
                                />
                                <span className="text-sm font-medium">Allow Half Days (0.5)</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="is_paid"
                                    checked={formData.is_paid}
                                    onChange={handleChange}
                                />
                                <span className="text-sm font-medium">Is Paid Leave</span>
                            </label>
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="probation_allowed"
                                    checked={formData.probation_allowed}
                                    onChange={handleChange}
                                />
                                <span className="text-sm font-medium">Allowed During Probation</span>
                            </label>
                        </div>

                        <div className="md:col-span-3 flex justify-end gap-3 mt-4">
                            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Discard</Button>
                            <Button type="submit" variant="primary" className="px-10">
                                {editingPolicy ? 'Update Policy' : 'Save Policy'}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {policies.map(policy => (
                    <Card key={policy.id} className="p-6 hover:shadow-lg transition-shadow border-l-4 border-l-blue-400">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">{policy.leave_type_name}</h3>
                                <span className="text-xs font-mono text-gray-400 uppercase">{policy.leave_type_key}</span>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => editPolicy(policy)} className="p-1 hover:text-blue-600"><Edit2 size={16} /></button>
                                <button onClick={() => deletePolicy(policy.id)} className="p-1 hover:text-red-600"><Trash2 size={16} /></button>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1"><Calculator size={14} /> Yearly Allowance</span>
                                <span className="font-bold">{policy.days_per_year} Days</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1"><Clock size={14} /> Accrual</span>
                                <span className="capitalize">{policy.accrual_method.replace('_', ' ')}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500 flex items-center gap-1"><Shield size={14} /> Paid</span>
                                <span>{policy.is_paid ? <CheckCircle size={14} className="text-green-500" /> : <XCircle size={14} className="text-gray-300" />}</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t flex gap-2 overflow-x-auto">
                            {policy.allow_half_day && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full whitespace-nowrap">Half-Day</span>}
                            {policy.gender_restricted !== 'none' && <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full whitespace-nowrap">{policy.gender_restricted}</span>}
                            {policy.accrual_method === 'monthly_accrual' && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full whitespace-nowrap">{policy.days_per_month}/mo</span>}
                        </div>
                    </Card>
                ))}

                {policies.length === 0 && (
                    <div className="md:col-span-3 py-20 bg-white rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-gray-400">
                        <FileText size={48} className="mb-4 opacity-20" />
                        <p>No leave policies configured yet.</p>
                        <p className="text-sm">Active policies will appear here for employees to select.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeavePolicySettingsPage;
