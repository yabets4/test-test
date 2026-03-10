// src/pages/crm/Lead/manual component/InquiryDetailsSection.jsx
import { MessageSquare, List, FileText, Package } from "lucide-react";
import Select from "../../../../components/ui/Select";
import { Textarea } from "../../../../components/ui/Textarea";
import { useMemo } from "react";

export default function InquiryDetailsSection({ lead, handleChange, products = [] }) {
    const productOptions = useMemo(() => {
        const catalogProducts = products.map(p => ({
            value: p.value || p.id || p.product_id,
            label: p.label || `${p.name} (${p.sku || 'N/A'})`
        }));

        return [
            { value: "custom", label: "Custom Product / Service" },
            ...catalogProducts
        ];
    }, [products]);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-2xl">
                    <MessageSquare size={24} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 italic">
                        Inquiry Context
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Product interest and requirements</p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <Select
                    label="Proposed Project / Product"
                    name="serviceRequested"
                    value={lead.serviceRequested}
                    onChange={handleChange}
                    options={productOptions}
                    placeholder="Select product or service..."
                    icon={<Package className="w-4 h-4 text-slate-400" />}
                    required
                />

                <Textarea
                    label="Detailed Requirements & Internal Notes"
                    name="inquiry"
                    value={lead.inquiry}
                    onChange={handleChange}
                    placeholder="Elaborate on the prospect's needs, specifications, budget, or timeline..."
                    rows={5}
                    icon={FileText}
                />
            </div>
        </div>
    );
}