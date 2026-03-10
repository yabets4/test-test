import Card from '../../../../components/ui/Card';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { DollarSign, Banknote, ClipboardList, Building2 } from 'lucide-react';

const mockPayFrequencies = [
    { value: 'Monthly', label: 'Monthly' },
    { value: 'Bi-Weekly', label: 'Bi-Weekly' },
    { value: 'Weekly', label: 'Weekly' },
];

const PayrollDetailsForm = ({ formData, handleChange, formValidationErrors }) => {
    // Helper to handle nested payroll fields
    const handlePayrollChange = (e) => {
        const { name, value } = e.target;
        const field = name.split('.')[1]; // e.g., 'base_salary'
        handleChange({
            target: {
                name: `payroll.${field}`,
                value: field === 'base_salary' ? parseFloat(value) || '' : value,
            },
        });
    };

    return (
        <Card className="p-10 rounded-[2.5rem] shadow-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <h2 className="text-2xl font-black mb-10 text-zinc-900 dark:text-zinc-50 flex items-center gap-4 tracking-tight">
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
                    <DollarSign size={24} className="text-emerald-600 dark:text-emerald-400" />
                </div>
                Financial Compensation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                <div className="flex flex-col gap-2">
                    <Input
                        label="Basic Monthly (ETB)"
                        name="payroll.base_salary"
                        type="number"
                        value={formData.payroll.base_salary || ''}
                        onChange={handlePayrollChange}
                        placeholder="25000"
                        icon={<Banknote size={18} className="text-zinc-400" />}
                        error={formValidationErrors['payroll.base_salary']}
                        className="rounded-xl border-zinc-200 dark:border-zinc-800"
                    />
                    {formData.department && formData.payroll.base_salary > 0 && (() => {
                        // Assuming derivedDepartments or something similar can be passed or we just check if it's "too high" 
                        // as a generic indicator if we don't pass the budgets down.
                        // For now we'll leave it as a placeholder for the logic 
                        // unless we want to pass `derivedDepartments` to this component.
                        return null;
                    })()}
                </div>

                <Select
                    label="Payment Frequency"
                    name="payroll.pay_frequency"
                    options={mockPayFrequencies}
                    value={formData.payroll.pay_frequency || 'Monthly'}
                    onChange={handlePayrollChange}
                    icon={<ClipboardList size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 font-semibold"
                />

                <Input
                    label="Settlement Entity (Bank)"
                    name="payroll.bank_name"
                    value={formData.payroll.bank_name || ''}
                    onChange={handlePayrollChange}
                    placeholder="e.g. Commercial Bank of Ethiopia"
                    icon={<Building2 size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                />

                <Input
                    label="Recipient Account No."
                    name="payroll.bank_account"
                    value={formData.payroll.bank_account || ''}
                    onChange={handlePayrollChange}
                    placeholder="1000123456789"
                    icon={<ClipboardList size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                />
            </div>
        </Card>
    );
};

export default PayrollDetailsForm;
