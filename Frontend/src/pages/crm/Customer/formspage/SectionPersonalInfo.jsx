import React from "react";
import Input from "../../../../components/ui/input";
import { User, Building2, Mail, Phone } from "lucide-react";
import Card, { CardContent } from "../../../../components/ui/Card";

export default function SectionPersonalInfo({ data, onChange }) {
    const darkIconClass = "w-4 h-4 text-zinc-400";

    return (
        <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
                        <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    Personal & Contact Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                        label={data.customer_type === "Company" ? "Company Name" : "Customer Name"}
                        name="name"
                        value={data.name}
                        placeholder={data.customer_type === "Company" ? "Enter company name" : "Enter customer full name"}
                        onChange={(e) => onChange("name", e.target.value)}
                        icon={
                            data.customer_type === "Company"
                                ? <Building2 className={darkIconClass} />
                                : <User className={darkIconClass} />
                        }
                        required
                    />
                    <Input
                        label="Email Address"
                        name="email"
                        type="email"
                        value={data.email}
                        placeholder="example@domain.com"
                        onChange={(e) => onChange("email", e.target.value)}
                        icon={<Mail className={darkIconClass} />}
                        required
                    />
                    <div className="md:col-span-2">
                        <div className="relative z-0 group">
                            <label className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                                Phone Number <span className="text-red-500">*</span>
                            </label>
                            <div className="relative flex">
                                <div className="inline-flex items-center px-4 rounded-l-xl border border-r-0 border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-sm font-medium">
                                    +251
                                </div>
                                <input
                                    type="tel"
                                    placeholder="9XXXXXXXX"
                                    value={data.phone ? data.phone.replace("+251", "") : ""}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\D/g, "").slice(0, 9);
                                        onChange("phone", val ? `+251${val}` : "");
                                    }}
                                    className="block w-full rounded-r-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2.5 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 shadow-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:ring-blue-400 dark:focus:border-blue-400 sm:text-sm"
                                    required
                                />
                            </div>
                            <p className="mt-1.5 text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                                Enter the remaining 9 digits after the prefix
                            </p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}