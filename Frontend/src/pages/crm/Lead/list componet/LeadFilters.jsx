// src/pages/crm/Lead/list componet/LeadFilters.jsx
import { Search, RotateCcw, ChevronDown } from "lucide-react";

export default function LeadFilters({ filters, onFilterChange, allTags = [] }) {
    const handleInputChange = (e) => {
        onFilterChange({ searchTerm: e.target.value });
    };

    const handleSelectChange = (e) => {
        const { name, value } = e.target;
        onFilterChange({ [name]: value });
    };

    const handleReset = () => {
        onFilterChange({ searchTerm: "", status: "", tag: "", type: "" });
    };

    const filtersConfig = [
        { label: "Engagement Status", name: "status", options: ["New", "Contacted", "Qualified", "Cold", "Converted"] },
        { label: "Entity Type", name: "type", options: ["Individual", "Company"] },
        { label: "Category Tag", name: "tag", options: allTags || [] },
    ];

    return (
        <div className="flex flex-col xl:flex-row gap-6 items-end">
            {/* Search input */}
            <div className="w-full xl:flex-1">
                <label htmlFor="search" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">
                    Direct Search
                </label>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-blue-500">
                        <Search className="h-5 w-5 text-slate-400 group-hover:scale-110 transition-transform" />
                    </div>
                    <input
                        type="search"
                        id="search"
                        placeholder="Search by name, email, or company..."
                        value={filters.searchTerm || ""}
                        onChange={handleInputChange}
                        className="block w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-[1.25rem] text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                    />
                </div>
            </div>

            {/* Configurable Filters */}
            <div className="flex flex-wrap items-end gap-4 w-full xl:w-auto">
                {filtersConfig.map((filter, index) => (
                    <div key={filter.name || index} className="flex-grow sm:flex-initial sm:min-w-[180px]">
                        <label htmlFor={`filter-${filter.name}`} className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">
                            {filter.label}
                        </label>
                        <div className="relative group">
                            <select
                                id={`filter-${filter.name}`}
                                name={filter.name}
                                value={filters[filter.name] || ""}
                                onChange={handleSelectChange}
                                className="block w-full pl-4 pr-10 py-3.5 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700 rounded-[1.25rem] text-sm text-slate-700 dark:text-slate-200 appearance-none focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
                            >
                                <option value="">Select All</option>
                                {filter.options.map((opt) => (
                                    <option key={opt} value={opt} className="dark:bg-slate-800 dark:text-slate-200">{opt}</option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                <ChevronDown className="h-4 w-4" />
                            </div>
                        </div>
                    </div>
                ))}

                <button
                    onClick={handleReset}
                    className="flex items-center justify-center gap-2 px-5 py-3.5 bg-slate-100 dark:bg-slate-700/50 text-slate-600 dark:text-slate-300 font-bold rounded-[1.25rem] hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-red-500 transition-all duration-300 flex-shrink-0 group"
                >
                    <RotateCcw className="w-4 h-4 group-hover:rotate-[-45deg] transition-transform" />
                    <span>Clear</span>
                </button>
            </div>
        </div>
    );
}