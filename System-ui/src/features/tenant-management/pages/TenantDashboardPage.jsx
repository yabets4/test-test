import { useCompany } from "../../../hooks/useCompany.js";
import Table from "../../../components/Table.jsx";
import { Link } from "react-router-dom";
import { usePricingTiers } from "../../../hooks/usePricingTiers.js";
import { useLoginAsTenant } from "../../../hooks/useLoginAsTenant.js";
import {
  Building2,
  ExternalLink,
  Activity,
  ShieldCheck,
  ShieldAlert,
  Clock,
  MoreVertical,
  Search,
  Plus
} from 'lucide-react';
import Button from "../../../components/Button.jsx";
import LoadingSpinner from "../../../components/LoadingSpinner.jsx";

const TenantDashboardTable = () => {
  const { companiesQuery, activateCompany, suspendCompany, deactivateCompany } = useCompany();
  const { data: pricingTiers, isLoading: tiersLoading } = usePricingTiers();
  const loginAsTenant = useLoginAsTenant();

  const tenants = companiesQuery.data?.data || [];

  const handleAction = async (action, id) => {
    try {
      if (action === "activate") await activateCompany.mutateAsync(id);
      if (action === "suspend") await suspendCompany.mutateAsync(id);
      if (action === "deactivate") await deactivateCompany.mutateAsync(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginAsTenant = (companyId) => {
    const gps = { lat: 0, lon: 0 };

    loginAsTenant.mutate(
      { companyId, gps },
      {
        onSuccess: (response) => {
          const sessionData = response.data;
          localStorage.setItem('session', JSON.stringify(sessionData));
          localStorage.setItem('token', sessionData.token);
          window.location.href = 'http://localhost:3000';
        },
        onError: (err) => {
          console.error('Login as tenant failed:', err);
          alert(err.message);
        },
      }
    );
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck size={12} className="mr-1.5" />
            Active
          </span>
        );
      case "Trial":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <Activity size={12} className="mr-1.5" />
            Trial
          </span>
        );
      case "Suspended":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
            <Clock size={12} className="mr-1.5" />
            Suspended
          </span>
        );
      case "Deactivated":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
            <ShieldAlert size={12} className="mr-1.5" />
            Disabled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {status}
          </span>
        );
    }
  };

  const columns = [
    {
      header: "Tenant Details",
      accessor: "company_name",
      sortable: true,
      render: (tenant) => (
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 shadow-sm flex-shrink-0">
            <Building2 size={20} />
          </div>
          <div className="min-w-0">
            <Link
              to={`/tenants/${tenant.company_id}`}
              className="text-sm font-bold text-slate-900 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-200 truncate block"
            >
              {tenant.company_name}
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">ID: {tenant.company_id?.substring(0, 8)}...</p>
          </div>
        </div>
      ),
    },
    {
      header: "Plan & Billing",
      accessor: "pricing_tier",
      sortable: true,
      render: (tenant) => {
        if (tiersLoading) return <div className="animate-pulse bg-slate-200 dark:bg-slate-700 h-4 w-24 rounded"></div>;
        const tier = pricingTiers?.find((t) => t.tier_id === tenant.pricing_tier);
        return (
          <div>
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {tier ? tier.name : "Custom"}
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">v{tier?.version || '1.0'}</p>
          </div>
        );
      },
    },
    {
      header: "Status",
      accessor: "status",
      sortable: true,
      render: (tenant) => getStatusBadge(tenant.status),
    },
    {
      header: "Subscription Expiry",
      accessor: "subscription_expires_at",
      sortable: true,
      render: (tenant) => {
        if (!tenant.subscription_expires_at) return <span className="text-xs text-slate-400 font-medium">—</span>;

        const expiryDate = new Date(tenant.subscription_expires_at);
        const now = new Date();
        const diffTime = expiryDate - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let colorClass = "text-slate-600 dark:text-slate-400";
        let iconColor = "text-slate-400";

        if (diffDays < 0) {
          colorClass = "text-rose-600 dark:text-rose-400 font-bold";
          iconColor = "text-rose-500";
        } else if (diffDays <= 7) {
          colorClass = "text-amber-600 dark:text-amber-400 font-bold";
          iconColor = "text-amber-500";
        }

        return (
          <div className={`flex flex-col ${colorClass}`}>
            <div className="flex items-center">
              <Clock size={14} className={`mr-1.5 ${iconColor}`} />
              <span className="text-xs font-semibold">
                {diffDays < 0 ? `Expired (${Math.abs(diffDays)}d ago)` :
                  diffDays === 0 ? "Expires Today" :
                    `Expires in ${diffDays}d`}
              </span>
            </div>
            <span className="text-[10px] opacity-60 ml-5">
              {expiryDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        );
      },
    },
    {
      header: "Activity",
      accessor: "updated_at",
      sortable: true,
      render: (tenant) => (
        <div className="flex items-center text-slate-600 dark:text-slate-400">
          <Clock size={14} className="mr-1.5 opacity-60" />
          <span className="text-xs font-medium">
            {tenant.updated_at ? new Date(tenant.updated_at).toLocaleDateString() : "—"}
          </span>
        </div>
      ),
    },
    {
      header: "Actions",
      render: (tenant) => (
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => handleLoginAsTenant(tenant.company_id)}
            className="h-9 px-3 text-xs font-bold"
            disabled={loginAsTenant.isLoading}
          >
            {loginAsTenant.isLoading ? '...' : <ExternalLink size={14} />}
          </Button>
          <div className="relative group">
            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
              <MoreVertical size={16} />
            </button>
            <div className="absolute right-0 bottom-full mb-2 w-52 glass-panel opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-10 p-1.5 shadow-2xl">
              {tenant.status !== "Active" && (
                <button
                  onClick={() => handleAction("activate", tenant.id)}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors"
                >
                  ✓ Activate License
                </button>
              )}
              {tenant.status === "Active" && (
                <button
                  onClick={() => handleAction("suspend", tenant.id)}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition-colors"
                >
                  ⏸ Suspend Access
                </button>
              )}
              {tenant.status !== "Deactivated" && (
                <button
                  onClick={() => handleAction("deactivate", tenant.id)}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors"
                >
                  🗑 Deactivate Tenant
                </button>
              )}
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="page-transition space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 dark:from-indigo-400 dark:via-purple-400 dark:to-violet-500 bg-clip-text text-transparent tracking-tight">
            Tenant Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mt-1">Monitor and control client instances</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Search companies..."
              className="pl-11 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 dark:focus:ring-indigo-400/20 outline-none w-72 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 text-slate-900 dark:text-slate-100"
            />
          </div>
          <Button onClick={() => window.location.href = '/tenants/onboarding'} className="px-5 py-2.5 font-bold">
            <Plus size={18} className="mr-2" />
            New Tenant
          </Button>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-panel overflow-hidden p-0 border border-slate-200/50 dark:border-slate-800/50">
        {companiesQuery.isLoading ? (
          <div className="flex flex-col items-center justify-center p-24">
            <LoadingSpinner size="large" />
            <p className="mt-6 text-slate-500 dark:text-slate-400 font-semibold animate-pulse">Fetching tenant registry...</p>
          </div>
        ) : companiesQuery.isError ? (
          <div className="p-24 text-center">
            <div className="w-16 h-16 p-4 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 mx-auto mb-4">
              <ShieldAlert size={32} />
            </div>
            <p className="text-rose-700 dark:text-rose-300 font-bold text-lg">Failed to load tenants</p>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">{companiesQuery.error.message}</p>
          </div>
        ) : (
          <Table
            columns={columns}
            data={tenants}
            className="w-full"
            rowClassName="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors border-b border-slate-100 dark:border-slate-800/50 last:border-0"
          />
        )}
      </div>
    </div>
  );
};

export default TenantDashboardTable;
