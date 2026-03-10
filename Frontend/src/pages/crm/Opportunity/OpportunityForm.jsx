import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Save,
    X,
    Briefcase,
    DollarSign,
    Calendar,
    Percent,
    User,
    FileText,
    AlertCircle, TrendingUp, Users, Target
} from 'lucide-react';
import {
    useCreateOpportunity,
    useUpdateOpportunity,
    useOpportunity,
    useOpportunityInfo
} from '../hooks/useOpportunities';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Alert from '../../../components/ui/Alert';

const OpportunityForm = () => {
    const { id } = useParams();
    const isEditMode = !!id;
    const navigate = useNavigate();
    const [alert, setAlert] = useState(null);
    const [sourceType, setSourceType] = useState('Customer'); // 'Customer' or 'Lead'

    const [formData, setFormData] = useState({
        title: '',
        customer_id: '',
        lead_id: '',
        assigned_to: '',
        expected_close_date: new Date().toISOString().split('T')[0],
        service_requested: '',
        notes: '',
        items: [{ product_id: '', name: '', quantity: 1, price: 0, sku: '' }]
    });

    const [errors, setErrors] = useState({});

    // Fetch existing opportunity if editing
    const { data: opportunity, isLoading: isLoadingOpp } = useOpportunity(id);

    // Fetch metadata (employees, products, leads, customers)
    const { data: infoData, isLoading: isLoadingInfo } = useOpportunityInfo();
    const info = infoData || { employees: [], products: [], customers: [], leads: [] };

    const createMutation = useCreateOpportunity();
    const updateMutation = useUpdateOpportunity();

    useEffect(() => {
        if (opportunity) {
            setSourceType(opportunity.lead_id ? 'Lead' : 'Customer');
            setFormData({
                title: opportunity.title || '',
                customer_id: opportunity.customer_id || '',
                lead_id: opportunity.lead_id || '',
                assigned_to: opportunity.assigned_to || '',
                expected_close_date: opportunity.expected_close_date ? new Date(opportunity.expected_close_date).toISOString().split('T')[0] : '',
                service_requested: opportunity.service_requested || '',
                notes: opportunity.notes || '',
                items: opportunity.items && opportunity.items.length > 0 ? opportunity.items : [{ product_id: '', name: '', quantity: 1, price: 0, sku: '' }]
            });
        }
    }, [opportunity]);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value
        }));
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleItemChange = (index, field, value) => {
        setFormData(prev => {
            const updatedItems = [...prev.items];
            if (field === 'quantity' || field === 'price') {
                updatedItems[index][field] = parseFloat(value) || 0;
            } else {
                updatedItems[index][field] = value;
            }
            if (field === 'name' && info.products) {
                const product = info.products.find(p => p.label === value);
                if (product) {
                    updatedItems[index].product_id = product.value;
                } else {
                    updatedItems[index].product_id = '';
                }
            }
            return { ...prev, items: updatedItems };
        });
    };

    const addItem = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { product_id: '', name: '', quantity: 1, price: 0, sku: '' }]
        }));
    };

    const removeItem = (index) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== index)
        }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (sourceType === 'Customer' && !formData.customer_id) newErrors.customer_id = 'Customer is required';
        if (sourceType === 'Lead' && !formData.lead_id) newErrors.lead_id = 'Lead is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        // Clean data based on source type
        const submitData = { ...formData };
        if (sourceType === 'Customer') submitData.lead_id = null;
        else submitData.customer_id = null;

        try {
            if (isEditMode) {
                await updateMutation.mutateAsync({ id, data: submitData });
                setAlert({ type: 'success', title: 'Success', message: 'Price Inquiry updated successfully', autoHide: 2000 });
            } else {
                await createMutation.mutateAsync(submitData);
                setAlert({ type: 'success', title: 'Success', message: 'Price Inquiry created successfully', autoHide: 2000 });
            }
            setTimeout(() => navigate('/crm/opportunities'), 2000);
        } catch (err) {
            setAlert({ type: 'error', title: 'Error', message: err.message || 'Failed to save Price Inquiry', autoHide: 5000 });
        }
    };

    const isLoading = isEditMode ? (isLoadingOpp || isLoadingInfo) : isLoadingInfo;

    if (isLoading) return <div className="flex justify-center items-center font-bold h-screen dark:text-blue-500"><LoadingSpinner /></div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-gray-950 dark:via-slate-900 dark:to-indigo-950 p-6">
            <div className="w-full max-w-5xl mx-auto">
                {/* Header Section */}
                <div className="mb-8 relative">
                    <div className="backdrop-blur-xl bg-white/80 dark:bg-gray-900/80 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
                                    <Briefcase className="w-8 h-8 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                        {isEditMode ? 'Edit Price Inquiry' : 'Create Price Inquiry'}
                                    </h1>
                                    <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm font-medium">
                                        {isEditMode ? `Updating record for ${opportunity?.opportunity_id}` : 'Create a new potential deal'}
                                    </p>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                icon={X}
                                onClick={() => navigate('/crm/opportunities')}
                                className="hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 transition-all duration-200"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Form Card */}
                <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 rounded-3xl blur-3xl opacity-10 dark:opacity-20"></div>
                    <div className="relative backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 rounded-3xl shadow-2xl border border-white/20 dark:border-gray-700/50 p-8 transition-all duration-300">
                        <form onSubmit={handleSubmit} className="space-y-8">

                            {/* Section: Entity Selection */}
                            <div className="space-y-6">
                                <div className="flex items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                                            <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Source</h2>
                                    </div>

                                    <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
                                        <button
                                            type="button"
                                            onClick={() => setSourceType('Customer')}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${sourceType === 'Customer' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                                        >
                                            Customer
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setSourceType('Lead')}
                                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${sourceType === 'Lead' ? 'bg-white dark:bg-gray-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}
                                        >
                                            Lead
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Price Inquiry Title *
                                        </label>
                                        <input
                                            type="text"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            className={`w-full px-4 py-3 rounded-xl border ${errors.title ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400`}
                                            placeholder="Enter a descriptive title for this deal"
                                        />
                                        {errors.title && <span className="text-xs text-red-500 mt-1.5 flex items-center gap-1 font-bold italic"><AlertCircle className="w-3 h-3" />{errors.title}</span>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Select {sourceType} *
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                            <select
                                                name={sourceType === 'Customer' ? 'customer_id' : 'lead_id'}
                                                value={sourceType === 'Customer' ? formData.customer_id : formData.lead_id}
                                                onChange={handleChange}
                                                className={`w-full pl-12 pr-4 py-3 rounded-xl border ${errors.customer_id || errors.lead_id ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none`}
                                            >
                                                <option value="" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">Select {sourceType}</option>
                                                {sourceType === 'Customer' ? (
                                                    info.customers.map(c => <option key={c.value} value={c.value} className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">{c.label}</option>)
                                                ) : (
                                                    info.leads.map(l => <option key={l.value} value={l.value} className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">{l.label}</option>)
                                                )}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                            Person Assigned (Optional)
                                        </label>
                                        <div className="relative">
                                            <Users className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                                            <select
                                                name="assigned_to"
                                                value={formData.assigned_to}
                                                onChange={handleChange}
                                                className={`w-full pl-12 pr-4 py-3 rounded-xl border ${errors.assigned_to ? 'border-red-400' : 'border-gray-200 dark:border-gray-700'} bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none`}
                                            >
                                                <option value="" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">Choose Person</option>
                                                {info.employees.map(e => <option key={e.value} value={e.value} className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">{e.label}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>


                            {/* Section: Deal Intelligence */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
                                    <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
                                        <DollarSign className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                    </div>
                                    <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200 uppercase tracking-tight">Deal Details</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="col-span-1">
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Service Requested</label>
                                        <select
                                            name="service_requested"
                                            value={info.products.some(p => p.label === formData.service_requested) ? formData.service_requested : (formData.service_requested ? 'Custom' : '')}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, service_requested: val === 'Custom' ? '' : val }));
                                            }}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                                        >
                                            <option value="" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">Select Service / Product</option>
                                            <option value="Custom" className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 italic">Custom Service / Product</option>
                                            {info.products.map(p => <option key={p.value} value={p.label} className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">{p.label}</option>)}
                                        </select>
                                    </div>

                                    {(formData.service_requested === '' || !info.products.some(p => p.label === formData.service_requested)) && (
                                        <div className="col-span-1">
                                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Custom Service Name</label>
                                            <input
                                                type="text"
                                                name="service_requested"
                                                value={formData.service_requested}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-gray-400"
                                                placeholder="Enter custom service details"
                                            />
                                        </div>
                                    )}


                                    <div className="col-span-1">
                                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Expected Close Date</label>
                                        <input
                                            type="date"
                                            name="expected_close_date"
                                            value={formData.expected_close_date}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Requested Items */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
                                            <Briefcase className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">Required Items</h2>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={addItem}
                                        className="text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100"
                                    >
                                        + Add Item
                                    </Button>
                                </div>

                                <div className="space-y-3">
                                    {formData.items.map((item, index) => (
                                        <div key={index} className="grid grid-cols-12 gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                            <div className="col-span-12 md:col-span-6">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Item Details</label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        list={`productOptions-${index}`}
                                                        value={item.name}
                                                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                                                        className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-blue-500/20"
                                                        placeholder="Product Name or SKU"
                                                    />
                                                    <datalist id={`productOptions-${index}`}>
                                                        {info.products?.map(p => (
                                                            <option key={p.value} value={p.label} />
                                                        ))}
                                                    </datalist>
                                                </div>
                                            </div>
                                            <div className="col-span-4 md:col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Quantity</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-center focus:ring-2 focus:ring-blue-500/20"
                                                />
                                            </div>
                                            <div className="col-span-6 md:col-span-3">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Unit Price (~)</label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    value={item.price}
                                                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                                                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-right focus:ring-2 focus:ring-blue-500/20"
                                                />
                                            </div>
                                            <div className="col-span-2 md:col-span-1 flex items-end justify-center pb-1">
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(index)}
                                                    className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                    disabled={formData.items.length <= 1}
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Intelligence Notes */}
                            <div className="space-y-3">
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Additional Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none placeholder:text-gray-400"
                                    placeholder="Write any specific details about this deal here..."
                                ></textarea>
                            </div>

                            {/* Action Control */}
                            <div className="flex justify-end gap-4 pt-8 border-t border-gray-100 dark:border-gray-800">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => navigate('/crm/opportunities')}
                                    className="px-6 py-2 text-gray-500 font-bold"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="primary"
                                    icon={Save}
                                    disabled={createMutation.isPending || updateMutation.isPending}
                                    className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                                >
                                    {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Price Inquiry'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            {alert && <Alert {...alert} onClose={() => setAlert(null)} />}
        </div>
    );
};

export default OpportunityForm;
