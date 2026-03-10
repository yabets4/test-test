// src/pages/crm/Lead/LeadList.jsx
import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Plus, Sparkles, Layout, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLeads, useDeleteLead } from "../hooks/useLeads";

import LeadFilters from "./list componet/LeadFilters";
import LeadTable from "./list componet/LeadTable";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import RevenueRadar from "../components/RevenueRadar";

export default function LeadList() {
  const navigate = useNavigate();

  // fetch leads & delete hook
  const { data: leadsResponse, isLoading, isError, error } = useLeads();

  const deleteMutation = useDeleteLead();

  // map API -> UI
  const leadsArray = useMemo(() => {
    if (!leadsResponse) return [];
    return leadsResponse.map(lead => ({
      id: lead.lead_id,
      full_name: lead.name,
      type: lead.lead_type,
      email: lead.email,
      phonePrimary: lead.primary_phone,
      status: lead.status,
      assignedTo: lead.assigned_to,
      companyContactName: lead.contact_person_name,
      companyContactNumber: lead.contact_person_number,
      companyContactJobTitle: lead.contact_person_job,
      address: lead.address,
      leadSource: lead.lead_source,
      referredBy: lead.referred_by,
      priority: lead.priority,
      serviceRequested: lead.service_requested,
      notes: lead.notes,
      attachments: lead.attachments || [],
      created_at: lead.profile_created_at || lead.created_at,
      updated_at: lead.profile_updated_at,
      company_id: lead.company_id,
      tags: lead.tags || [],
      lead_score: lead.lead_score || 0,
    }));
  }, [leadsResponse]);

  // filter/sort state
  const [filters, setFilters] = useState({ searchTerm: "", status: "", tag: "", type: "" });
  const [sort, setSort] = useState({ field: "created_at", direction: "desc" });
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // unique tags for filter dropdowns
  const allTags = useMemo(() => {
    return Array.from(new Set(leadsArray.flatMap(l => l.tags || [])));
  }, [leadsArray]);

  // handlers
  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(1);
  }, []);

  const handleSort = useCallback((field) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  const handleDelete = useCallback((id) => {
    if (window.confirm("Are you sure you want to delete this lead?")) {
      deleteMutation.mutate(id, {
        onSuccess: () => console.log("Lead deleted successfully"),
        onError: (err) => console.error("Failed to delete lead:", err),
      });
    }
  }, [deleteMutation]);

  const handleEditRedirect = useCallback((id) => {
    navigate(`/crm/lead/edit/${id}`);
  }, [navigate]);

  const handleCreateRedirect = useCallback(() => {
    navigate("/crm/lead/manualform");
  }, [navigate]);

  const handleViewRedirect = useCallback((id) => {
    navigate(`/crm/lead/details/${id}`);
  }, [navigate]);

  const handleCreateQuoteFromLead = useCallback((id) => {
    const lead = leadsArray.find(l => l.id === id);
    if (!lead) {
      console.warn('Lead not found for quote creation:', id);
      return;
    }
    navigate('/crm/quotes/create', { state: { customer: lead.full_name, service: lead.serviceRequested, leadId: id } });
  }, [leadsArray, navigate]);

  // apply filter & sort
  const filteredAndSortedLeads = useMemo(() => {
    return leadsArray
      .filter(lead => {
        const matchesSearch =
          filters.searchTerm === "" ||
          lead.full_name?.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
          lead.email?.toLowerCase().includes(filters.searchTerm.toLowerCase());
        const matchesStatus = filters.status === "" || lead.status === filters.status;
        const matchesTag = filters.tag === "" || (lead.tags && lead.tags.includes(filters.tag));
        const matchesType = filters.type === "" || lead.type === filters.type;
        return matchesSearch && matchesStatus && matchesTag && matchesType;
      })
      .sort((a, b) => {
        const dir = sort.direction === "asc" ? 1 : -1;
        if (sort.field === "created_at") {
          return (new Date(a[sort.field]) - new Date(b[sort.field])) * dir;
        } else if (typeof a[sort.field] === "string") {
          return (a[sort.field] || "").localeCompare(b[sort.field] || "") * dir;
        } else {
          return ((a[sort.field] || 0) - (b[sort.field] || 0)) * dir;
        }
      });
  }, [leadsArray, filters, sort]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full text-center py-20 flex items-center justify-center min-h-screen bg-red-50 dark:bg-red-950">
        <p className="text-xl text-red-500 dark:text-red-300 font-bold italic">Error: {error.message}</p>
      </div>
    );
  }

  const currentLeads = filteredAndSortedLeads.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 selection:bg-blue-100 dark:selection:bg-blue-900 selection:text-blue-700 dark:selection:text-blue-300 transition-colors duration-300 pb-20 overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
      <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-indigo-100 dark:bg-indigo-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0"></div>
      <div className="absolute top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-100 dark:bg-blue-900/10 blur-3xl opacity-50 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
        <header className="mb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200 dark:shadow-blue-900/20">
                  <Users size={28} />
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Lead <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Intelligence</span>
                </h1>
              </div>
              <p className="text-slate-500 dark:text-slate-400 mt-1 max-w-2xl font-medium">
                Symphonize your sales pipeline. Track, nurture, and convert high-potential opportunities in one unified hub.
              </p>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCreateRedirect}
              className="group flex items-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-[2rem] shadow-xl shadow-blue-200 dark:shadow-blue-900/40 hover:shadow-2xl transition-all duration-300"
            >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              <span>Initialize New Lead</span>
              <Sparkles size={16} className="ml-1 animate-pulse" />
            </motion.button>
          </div>
        </header>

        {/* Filters Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-[2.5rem] p-6 lg:p-8 mb-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-xl text-slate-600 dark:text-slate-400">
              <Filter size={18} />
            </div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 italic">Advanced Segmentation</h2>
          </div>
          <LeadFilters filters={filters} onFilterChange={handleFilterChange} allTags={allTags} />
        </motion.div>

        {/* Table Container */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-[2.5rem] overflow-hidden"
        >
          <LeadTable
            leads={currentLeads}
            sort={sort}
            onSort={handleSort}
            onEdit={handleEditRedirect}
            onView={handleViewRedirect}
            onDelete={handleDelete}
            onQuote={handleCreateQuoteFromLead}
          />

          {filteredAndSortedLeads.length === 0 && (
            <div className="py-20 text-center">
              <div className="inline-flex p-6 bg-slate-50 dark:bg-slate-900/50 rounded-full mb-4">
                <Search size={40} className="text-slate-300 dark:text-slate-700" />
              </div>
              <p className="text-slate-500 dark:text-slate-400 font-medium">No prospects found matching your current criteria.</p>
            </div>
          )}
        </motion.div>

        {/* Revenue Radar - Strategic High-Signal Leads */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <RevenueRadar leads={leadsArray} />
        </motion.div>
      </main>
    </div>
  );
}