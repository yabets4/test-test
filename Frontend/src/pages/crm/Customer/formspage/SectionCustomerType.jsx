import React from "react";
import { Briefcase } from "lucide-react";
import FormSelect from "./FormSelect";

export default function SectionCustomerType({ value, onChange, disabled = false }) {
    const options = [
        { value: "Individual", label: "Individual" },
        { value: "Company", label: "Company" },
    ];

    return (
        <div className="w-full">
            <FormSelect
                label="Customer Category"
                name="customer_type"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                options={options}
                icon={Briefcase}
                disabled={disabled}
            />
            <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400 text-center uppercase tracking-tighter">
                Select if the client is a person or business
            </p>
        </div>
    );
}