import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { ClipboardList, Briefcase, Users, Building2, User, FileText, Info } from 'lucide-react';

const ProjectOverviewSection = ({
    formData,
    handleChange,
    handleSelectChange,
    selectedSalesOrderId,
    setSelectedSalesOrderId,
    selectedSalesOrderItem,
    setSelectedSalesOrderItem,
    mockSalesOrders = [],
    projectTypes,
    productionLocations,
    mockDepartments,
    mockManagers,
    isOrderDetailsLoading = false,
    currentOrderDetails = null
}) => {
    return (
        <div>
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3.5 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-blue-600 dark:text-blue-400 shadow-sm border border-blue-100/50 dark:border-blue-800/50">
                    <ClipboardList size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Project Overview</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Define the core identity and client links for this project</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <Input
                    label="Project Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Luxury Hotel Fitting"
                    required
                    icon={<ClipboardList size={18} className="text-slate-400" />}
                    className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                />
                <Select
                    label="Project Type"
                    name="type"
                    options={[{ value: '', label: 'Select Type' }, ...projectTypes]}
                    value={formData.type}
                    onChange={(value) => handleSelectChange('type', value)}
                    required
                    icon={<Briefcase size={18} className="text-slate-400" />}
                />

                {formData.type === 'Customer Order' && (
                    <div className="md:col-span-2 p-6 bg-blue-50/50 dark:bg-blue-900/10 rounded-3xl border border-blue-100 dark:border-blue-900/30 space-y-4">
                        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-semibold text-sm mb-2">
                            <Info size={16} /> Link to Sales Order
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Select
                                label="Linked Sales Order"
                                name="linkedSalesOrderId"
                                options={[{ value: '', label: 'Select Sales Order' }, ...mockSalesOrders.map(order => ({ value: order.order_id || order.id, label: `${order.order_id || order.id} - ${order.customer_name || order.customer || 'Unknown'}` }))]}
                                value={selectedSalesOrderId}
                                onChange={(value) => setSelectedSalesOrderId(value)}
                                placeholder="Choose an order to pre-populate form"
                                icon={<ClipboardList size={18} className="text-slate-400" />}
                            />
                            {selectedSalesOrderId && !isOrderDetailsLoading && (
                                <Select
                                    label="Order Item Filter"
                                    name="selectedSalesOrderItem"
                                    options={[
                                        { value: '', label: 'All Items' },
                                        ...(currentOrderDetails && (String(currentOrderDetails.order_id) === String(selectedSalesOrderId) || String(currentOrderDetails.id) === String(selectedSalesOrderId))
                                            ? (currentOrderDetails.items || []).map(item => ({
                                                value: item.id,
                                                label: `${item.product_name || item.item}`
                                            }))
                                            : (mockSalesOrders.find(order => String(order.order_id) === String(selectedSalesOrderId) || String(order.id) === String(selectedSalesOrderId))?.orderItems?.map(item => ({
                                                value: item.id,
                                                label: `${item.item}`
                                            })) || [])
                                        )
                                    ]}
                                    value={selectedSalesOrderItem}
                                    onChange={(value) => setSelectedSalesOrderItem(value)}
                                    placeholder="Focus on a specific product"
                                    icon={<ClipboardList size={18} className="text-slate-400" />}
                                />
                            )}
                        </div>
                        {isOrderDetailsLoading && (
                            <div className="flex items-center gap-3 py-2 px-4 bg-white/50 dark:bg-slate-800/50 rounded-xl text-xs text-blue-600 dark:text-blue-300 animate-pulse">
                                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                                Analyzing comprehensive order metadata, attachments, and BOM requirements...
                            </div>
                        )}
                    </div>
                )}

                <Input
                    label="Customer / Client"
                    name="customer"
                    value={formData.customer}
                    onChange={handleChange}
                    placeholder="Organization or Individual name"
                    icon={<Users size={18} className="text-slate-400" />}
                />

                <Select
                    label="Involved Department"
                    name="department"
                    options={[{ value: '', label: 'Directing Department' }, ...mockDepartments]}
                    value={formData.department}
                    onChange={(value) => handleSelectChange('department', value)}
                    required
                    icon={<Building2 size={18} className="text-slate-400" />}
                />
                <Select
                    label="Lead Project Manager"
                    name="managerId"
                    options={[{ value: '', label: 'Assign Lead PM' }, ...mockManagers]}
                    value={formData.managerId}
                    onChange={(value) => handleSelectChange('managerId', value)}
                    required
                    icon={<User size={18} className="text-slate-400" />}
                />
                <div className="md:col-span-2">
                    <Input
                        label="Project Brief / Scope"
                        name="description"
                        type="textarea"
                        rows="4"
                        value={formData.description}
                        onChange={handleChange}
                        placeholder="Detailed project requirements, scope of work, and key objectives..."
                        icon={<FileText size={18} className="text-slate-400" />}
                        className="rounded-2xl"
                    />
                </div>
            </div>
        </div>
    );
};

export default ProjectOverviewSection;
