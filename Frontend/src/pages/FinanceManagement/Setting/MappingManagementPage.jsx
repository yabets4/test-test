import React, { useState } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Plus, Trash2, Settings2, Info, CheckCircle } from 'lucide-react';
import useMappings from '../hooks/useMappings';
import useCoa from '../hooks/useCoa';

const MappingManagementPage = () => {
    const { mappings, createMutation, deleteMutation, isLoading } = useMappings();
    const { accounts: coa = [] } = useCoa();
    const [showAddForm, setShowAddForm] = useState(false);
    const [formData, setFormData] = useState({
        event_type: '',
        debit_account_id: '',
        credit_account_id: '',
        amount_formula: 'amount',
        description_template: ''
    });

    const coaOptions = coa.map(a => ({
        value: a.account_id,
        label: `${a.account_number} - ${a.account_name}`
    }));

    const handleAdd = async (e) => {
        e.preventDefault();
        await createMutation.mutateAsync(formData);
        setShowAddForm(false);
        setFormData({ event_type: '', debit_account_id: '', credit_account_id: '', amount_formula: 'amount', description_template: '' });
    };

    if (isLoading) return <LoadingSpinner />;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Accounting Mappings</h1>
                    <p className="text-gray-600 dark:text-gray-400">Configure how business events map to the General Ledger</p>
                </div>
                <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Mapping
                </Button>
            </div>

            {showAddForm && (
                <Card className="mb-8 p-6">
                    <h2 className="text-xl font-semibold mb-4 border-b pb-2">New Event Mapping</h2>
                    <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input label="Event Type" placeholder="e.g. AP_INVOICE_CREATE" value={formData.event_type} onChange={e => setFormData({ ...formData, event_type: e.target.value })} required />
                        <Input label="Amount Formula" placeholder="amount * 1.0" value={formData.amount_formula} onChange={e => setFormData({ ...formData, amount_formula: e.target.value })} />
                        <Select label="Debit Account" options={coaOptions} value={formData.debit_account_id} onChange={val => setFormData({ ...formData, debit_account_id: val })} required />
                        <Select label="Credit Account" options={coaOptions} value={formData.credit_account_id} onChange={val => setFormData({ ...formData, credit_account_id: val })} required />
                        <div className="md:col-span-2">
                            <Input label="Description Template" placeholder="Auto-generated entry for {invoice_number}" value={formData.description_template} onChange={e => setFormData({ ...formData, description_template: e.target.value })} />
                        </div>
                        <div className="flex gap-2">
                            <Button type="submit" isLoading={createMutation.isLoading}>Save Mapping</Button>
                            <Button variant="secondary" onClick={() => setShowAddForm(false)}>Cancel</Button>
                        </div>
                    </form>
                </Card>
            )}

            <div className="grid gap-4">
                {mappings.length === 0 && (
                    <div className="text-center p-12 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200">
                        <Settings2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">No mappings configured yet. System events will fail without mappings.</p>
                    </div>
                )}
                {mappings.map(m => (
                    <Card key={m.event_type} className="p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start">
                            <div className="flex gap-4">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                    <Settings2 className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg">{m.event_type}</h3>
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-1 mt-2 text-sm">
                                        <p><span className="text-gray-500">Dr:</span> {m.debit_account_id}</p>
                                        <p><span className="text-gray-500">Cr:</span> {m.credit_account_id}</p>
                                        <p className="col-span-2"><span className="text-gray-500">Formula:</span> <code className="bg-gray-100 px-1 rounded">{m.amount_formula}</code></p>
                                    </div>
                                </div>
                            </div>
                            <Button variant="destructive" size="icon" onClick={() => deleteMutation.mutate(m.event_type)}>
                                <Trash2 className="w-4 h-4" />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="mt-8 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 flex gap-3">
                <Info className="w-6 h-6 text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-800 dark:text-amber-400">
                    <strong>Note:</strong> Mappings are hot-swappable. Changes take effect on the next financial event.
                    Use the <code className="font-mono">amount</code> token in formulas to reference the gross transaction value.
                </p>
            </div>
        </div>
    );
};

export default MappingManagementPage;
