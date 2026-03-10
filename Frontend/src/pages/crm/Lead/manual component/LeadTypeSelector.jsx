// src/pages/crm/Lead/manual component/LeadTypeSelector.jsx
import { Briefcase, Users, LayoutList } from "lucide-react";
import Select from "../../../../components/ui/Select";

export default function LeadTypeSelector({
    lead,
    handleChange,
    isEditMode
}) {
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                    <LayoutList size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">
                        Lead Classification
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Select how this lead is categorized</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                <Select
                    label="Lead Type"
                    name="leadType"
                    value={lead.leadType}
                    onChange={handleChange}
                    options={[
                        { value: "individual", label: "Individual Consumer" },
                        { value: "company", label: "Corporate Entity" }
                    ]}
                    required
                    icon={<Briefcase className="h-5 w-5 text-slate-400" />}
                    disabled={isEditMode}
                    className="flex-1"
                />
            </div>
        </div>
    );
}