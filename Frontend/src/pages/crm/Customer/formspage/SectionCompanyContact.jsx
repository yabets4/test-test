import React from "react";
import Input from "../../../../components/ui/input";
import { User, Phone, Globe, Briefcase } from "lucide-react";
import Card, { CardContent } from "../../../../components/ui/Card";

export default function SectionCompanyContact({ data, onChange }) {
    const darkIconClass = "w-4 h-4 text-zinc-400";

    return (
        <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
            <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
                        <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    Company Contact Person
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input
                        label="Full Name"
                        name="contactName"
                        value={data.contactName}
                        onChange={(e) => onChange("contactName", e.target.value)}
                        placeholder="Enter contact person's name"
                        icon={<User className={darkIconClass} />}
                    />
                    <Input
                        label="Phone Number"
                        name="contactNumber"
                        value={data.contactNumber}
                        onChange={(e) => onChange("contactNumber", e.target.value)}
                        placeholder="+251 900 000 000"
                        icon={<Phone className={darkIconClass} />}
                    />
                    <Input
                        label="Job Position"
                        name="contactJobTitle"
                        value={data.contactJobTitle}
                        placeholder="e.g., Manager, Director"
                        onChange={(e) => onChange("contactJobTitle", e.target.value)}
                        icon={<Globe className={darkIconClass} />}
                    />
                </div>
            </CardContent>
        </Card>
    );
}