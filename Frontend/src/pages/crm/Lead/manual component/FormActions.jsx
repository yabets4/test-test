// src/pages/crm/Lead/manual component/FormActions.jsx
import { PlusCircle, Edit, Save, Check } from "lucide-react";
import Button from "../../../../components/ui/Button";
import LoadingSpinner from "../../../../components/ui/LoadingSpinner";

export default function FormActions({ isEditMode, leadType, isLoading }) {
    const isExisting = leadType === "existing";

    return (
        <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-4">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm italic mr-auto">
                <Check size={16} className="text-emerald-500" />
                All changes are autosaved locally
            </div>

            <Button
                type="submit"
                variant="primary"
                disabled={isLoading}
                className={`w-full sm:w-auto min-w-[180px] justify-center gap-2 rounded-2xl py-3 px-8 font-bold shadow-xl transition-all hover:scale-[1.02] active:scale-95 ${isEditMode || isExisting
                        ? "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700"
                        : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                    } text-white border-0`}
            >
                {isLoading ? (
                    <LoadingSpinner size="sm" className="text-white" />
                ) : (
                    isEditMode ? <Save size={20} /> : <PlusCircle size={20} />
                )}

                <span>
                    {isLoading
                        ? "Processing..."
                        : (isEditMode ? "Update Profile" : (isExisting ? "Log Inquiry" : "Initialize Lead"))
                    }
                </span>
            </Button>
        </div>
    );
}