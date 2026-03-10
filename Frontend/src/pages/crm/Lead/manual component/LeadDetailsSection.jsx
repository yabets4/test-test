// src/pages/crm/Lead/manual component/LeadDetailsSection.jsx
import { Users, Megaphone, Star, CheckCircle, User, Info } from "lucide-react";
import Select from "../../../../components/ui/Select";
import Input from "../../../../components/ui/input";

// Constants
import { leadSources, statuses, priorities } from "./mockData";

export default function LeadDetailsSection({ lead, handleChange, employees }) {
    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl">
                    <Info size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">
                        Lead Details
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Assignment and prioritization</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <Select
                    label="Assigned Consultant"
                    name="assignedTo"
                    value={lead.assignedTo}
                    onChange={handleChange}
                    options={employees}
                    placeholder="Select a sales representative"
                    icon={<Users className="h-5 w-5 text-slate-400" />}
                />

                <Select
                    label="Aquisition Source"
                    name="leadSource"
                    value={lead.leadSource}
                    onChange={handleChange}
                    options={leadSources}
                    required
                    placeholder="How did they discover us?"
                    icon={<Megaphone className="h-5 w-5 text-slate-400" />}
                />

                <Input
                    label="Referral Reference (Optional)"
                    name="referredBy"
                    value={lead.referredBy}
                    onChange={handleChange}
                    placeholder="Name of individual or entity"
                    icon={<User className="h-5 w-5 text-slate-400" />}
                />

                <div className="grid grid-cols-2 gap-4">
                    <Select
                        label="Engagement Status"
                        name="status"
                        value={lead.status}
                        onChange={handleChange}
                        options={statuses}
                        placeholder="Set status"
                        icon={<CheckCircle className="h-5 w-5 text-slate-400" />}
                    />
                    <Select
                        label="Urgency Level"
                        name="priority"
                        value={lead.priority}
                        onChange={handleChange}
                        options={priorities}
                        placeholder="Set priority"
                        icon={<Star className="h-5 w-5 text-slate-400" />}
                    />
                </div>
            </div>
        </div>
    );
}