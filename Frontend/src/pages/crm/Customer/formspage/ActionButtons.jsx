import { Save, X } from "lucide-react";

export default function ActionButtons({ onSave, onCancel, mode }) {
    return (
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center gap-2"
            >
                <X className="w-4 h-4" />
                Cancel
            </button>
            <button
                type="submit"
                onClick={onSave}
                className="flex items-center gap-2 px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl text-sm font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all shadow-sm"
            >
                <Save className="w-4 h-4" />
                {mode === "create" ? "Register Customer" : "Update Records"}
            </button>
        </div>
    );
}