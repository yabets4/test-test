import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/ui/Button";
import Table from "../../../components/ui/Table";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Alert from "../../../components/ui/Alert";
// --- Updated Lucide Icons ---
import {
  Plus,
  Users,
  User,
  Building2, // Using Building2 for a modern look, but Building also works
  Edit,
  Trash2,
  Phone,
  Mail,
  DollarSign,
  Briefcase,
  RotateCw, // Using Convert or RotateCw for Lead conversion
  ClipboardList, // New icon for Leads section
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  useCustomers,
  useDeleteCustomer,
  useLeads,
  useConvertLead,
} from "../hooks/useCustomers";

// --- Mobile/Tablet Card Component ---
// This component displays customer data in a card format for small screens (below lg breakpoint)
const CustomerCard = ({
  customer,
  onEdit,
  onDelete,
  navigate,
  formatETB,
  getCustomerTypeIcon,
}) => {
  return (
    <div
      // Card style: Dark mode background, shadow, and border
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 space-y-3 border border-gray-200 dark:border-gray-700 transition-shadow duration-300 hover:shadow-xl cursor-pointer"
      onClick={() =>
        navigate(`/crm/customers/profile/${customer.customer_id || customer.id}`)
      }
    >
      {/* Header: Name and Type */}
      <div className="flex justify-between items-start border-b pb-3 border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0">
            {getCustomerTypeIcon(customer.customer_type)}
          </div>
          <div>
            <p className="font-bold text-lg text-gray-900 dark:text-white leading-tight">
              {customer.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {customer.customer_type}
            </p>
          </div>
        </div>
        {/* ID Tag */}
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full self-center">
          ID: {customer.customer_id || customer.id}
        </span>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm">
        {/* Contact Info */}
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <Phone className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span className="truncate">{customer.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <Mail className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span className="truncate">{customer.email}</span>
        </div>

        {/* Financial Info */}
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
          <span className="font-semibold text-gray-900 dark:text-white">
            {formatETB(customer.avgSpend)}
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          <Briefcase className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span className="truncate">{customer.orderHistory} Orders</span>
        </div>
      </div>

      {/* Actions (Separate button group for actions) */}
      <div className="flex justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/crm/customers/profile/${customer.customer_id || customer.id}`);
          }}
          variant="ghost" // Changed to ghost for cleaner look
          size="sm"
          icon={User}
          iconOnly
          className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="View profile"
        />
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(customer);
          }}
          variant="ghost" // Changed to ghost
          size="sm"
          icon={Edit}
          iconOnly
          className="text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-gray-700"
          aria-label="Edit customer"
        />
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(customer);
          }}
          variant="ghost" // Changed to ghost
          size="sm"
          icon={Trash2}
          iconOnly
          className="text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-gray-700"
          aria-label="Delete customer"
        />
      </div>
    </div>
  );
};
// --- End Mobile/Tablet Card Component ---

const Customers = () => {
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);

  // Local filter state for customers table/cards
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterRep, setFilterRep] = useState("All");


  // Fetch customers and leads
  const { data, isLoading, isError, error } = useCustomers();
  const {
    data: leadsData,
    isLoading: leadsLoading,
    isError: leadsError,
  } = useLeads();
  const convertMutation = useConvertLead();

  // Normalize customers response
  const customers = (data?.data || []).map((c) => ({
    id: c.id,
    customer_id: c.customer_id,
    company_id: c.company_id,
    created_at: c.created_at,
    name: c.name || "N/A",
    customer_type: c.customer_type || "Individual",
    phone: c.phone || "N/A",
    email: c.email || "N/A",
    orderHistory: c.orderHistory ?? 0,
    avgSpend: c.avgSpend ?? 0,
    paymentPref: c.paymentPref || "N/A",
    assignedRep: c.assignedRep || "N/A",
  }));

  // Filtered customers derived from `customers` and `query`
  const filteredCustomers = useMemo(() => {
    if (!query || !query.trim()) return customers;
    const q = query.trim().toLowerCase();
    return customers.filter((c) => {
      // Base text match
      const textMatch = (
        (c.name || "").toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        (c.phone || "").toLowerCase().includes(q) ||
        (String(c.customer_id || c.id || "")).toLowerCase().includes(q)
      );

      // Type filter
      const typeMatch = filterType === "All" || (c.customer_type || "") === filterType;

      // Rep filter
      const repMatch = filterRep === "All" || (c.assignedRep || "") === filterRep;

      return textMatch && typeMatch && repMatch;
    });
  }, [customers, query]);

  // Collapse state for the Leads-to-Convert card
  const [leadsCollapsed, setLeadsCollapsed] = useState(true);

  // Normalize leads response
  const rawLeads = leadsData?.data || leadsData || [];
  const leads = rawLeads.map((l) => ({
    lead_id: l.lead_id || l.id,
    lead_type: l.lead_type,
    name: l.name,
    primary_phone: l.primary_phone || l.contact_person_number,
    email: l.email,
    assigned_to:
      l.assigned_to || (l.latest_profile && l.latest_profile.assigned_to) || null,
    created_at: l.created_at,
  }));

  // Delete mutation
  const deleteMutation = useDeleteCustomer();

  const handleDelete = async (customer) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) return;
    try {
      await deleteMutation.mutateAsync(customer.customer_id || customer.id);
    } catch (err) {
      console.error("Failed to delete customer:", err);
      if (!err?.response) {
        const offline = typeof navigator !== "undefined" && !navigator.onLine;
        setAlert({ type: "error", title: "Connection Error", message: offline ? "No internet connection. Please check your network and try again." : "Unable to reach the server. Please try again later.", autoHide: 8000 });
      } else {
        const msg = err?.response?.data?.message || err?.message || String(err);
        setAlert({ type: "error", title: "Delete Failed", message: msg, autoHide: 8000 });
      }
    }
  };

  // Handler for editing on both table and card views
  const handleEditRedirect = (customer) => {
    navigate(`/crm/customers/${customer.customer_id || customer.id}`);
  };

  const formatETB = (amount) =>
    amount != null
      ? `ETB ${parseFloat(amount).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "N/A";

  const getCustomerTypeIcon = (type) => {
    // Used Building2 for a modern look
    if (type === "Individual")
      return <User className="w-5 h-5 text-blue-500 dark:text-blue-400" />;
    if (type === "Company")
      return <Building2 className="w-5 h-5 text-purple-500 dark:text-purple-400" />;
    return null;
  };

  // --- Table Columns for Desktop View ---
  const columns = [
    {
      header: "ID",
      accessor: "customer_id",
      sortable: true,
      render: (row) => (
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
          {row.customer_id || row.id}
        </span>
      ),
    },
    {
      header: "Type",
      accessor: "customer_type",
      sortable: true,
      render: (row) => (
        <span className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
          {getCustomerTypeIcon(row.customer_type)}
          {row.customer_type}
        </span>
      ),
    },
    {
      header: "Name",
      accessor: "name",
      sortable: true,
      render: (row) => (
        <span className="font-semibold text-gray-900 dark:text-gray-100">
          {row.name}
        </span>
      ),
    },
    {
      header: "Phone",
      accessor: "phone",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">{row.phone}</span>
      ),
    },
    {
      header: "Email",
      accessor: "email",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">{row.email}</span>
      ),
      className: "hidden md:table-cell", // Hide email on smaller desktop views
    },
    {
      header: "Orders",
      accessor: "orderHistory",
      sortable: true,
      render: (row) => (
        <span className="text-center w-full block text-gray-700 dark:text-gray-300">
          {row.orderHistory}
        </span>
      ),
      align: "center",
      className: "hidden lg:table-cell", // Hide orders on large tablet/small desktop
    },
    {
      header: "Avg Spend",
      accessor: "avgSpend",
      sortable: true,
      render: (row) => (
        <span className="font-medium text-green-700 dark:text-green-400">
          {formatETB(row.avgSpend)}
        </span>
      ),
      align: "right",
    },
    {
      header: "Rep",
      accessor: "assignedRep",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">
          {row.assignedRep}
        </span>
      ),
      className: "hidden xl:table-cell",
    },
    {
      header: "Actions",
      accessor: "actions",
      align: "center",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <Button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/crm/customers/profile/${row.customer_id || row.id}`);
            }}
            variant="ghost"
            size="sm"
            icon={User}
            iconOnly
            className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-gray-700"
            aria-label="View profile"
          />
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleEditRedirect(row);
            }}
            variant="ghost"
            size="sm"
            icon={Edit}
            iconOnly
            className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700"
            aria-label="Edit customer"
          />
          <Button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(row);
            }}
            variant="ghost"
            size="sm"
            icon={Trash2}
            iconOnly
            className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-gray-700"
            aria-label="Delete customer"
          />
        </div>
      ),
    },
  ];

  // --- Leads Table Columns (for Desktop View) ---
  const leadsColumnsLocal = [
    {
      header: "ID",
      accessor: "lead_id",
      render: (row) => (
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
          {row.lead_id}
        </span>
      ),
    },
    {
      header: "Type",
      accessor: "lead_type",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">
          {row.lead_type}
        </span>
      ),
    },
    {
      header: "Name",
      accessor: "name",
      render: (row) => (
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {row.name}
        </span>
      ),
    },
    {
      header: "Phone",
      accessor: "primary_phone",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">
          {row.primary_phone}
        </span>
      ),
    },
    {
      header: "Email",
      accessor: "email",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">{row.email}</span>
      ),
    },
    {
      header: "Assigned",
      accessor: "assigned_to",
      render: (row) => (
        <span className="text-gray-700 dark:text-gray-300">
          {row.assigned_to || "N/A"}
        </span>
      ),
      className: "hidden xl:table-cell",
    },
    {
      header: "Actions",
      accessor: "actions",
      align: "center",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <Button
            onClick={async (e) => {
              e.stopPropagation();
              if (
                !window.confirm(`Convert lead ${row.lead_id} to a customer?`)
              )
                return;
              try {
                await convertMutation.mutateAsync(row.lead_id);
                    setAlert({ type: "success", title: "Converted", message: "Lead converted to customer successfully", autoHide: 3000 });
              } catch (err) {
                console.error(err);
                    if (!err?.response) {
                      const offline = typeof navigator !== "undefined" && !navigator.onLine;
                      setAlert({ type: "error", title: "Connection Error", message: offline ? "No internet connection. Please check your network and try again." : "Unable to reach the server. Please try again later.", autoHide: 8000 });
                    } else {
                      const msg = err?.response?.data?.message || err?.message || String(err);
                      setAlert({ type: "error", title: "Convert Failed", message: msg, autoHide: 8000 });
                    }
              }
            }}
            variant="success" // Custom success variant for convert action
            size="sm"
            icon={RotateCw} // Using Convert icon
            className="text-white bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600"
          >
            Convert
          </Button>
        </div>
      ),
    },
  ];
  // --- End Leads Table Columns ---

  // --- Loading/Error States ---
  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  if (isError)
    return (
      <div className="p-8 bg-red-50 dark:bg-red-900/20 rounded-lg m-4">
        <p className="text-red-600 dark:text-red-400 font-semibold">
          Error loading customers: {error.message}
        </p>
      </div>
    );

  // --- Main Render ---
  return (
    <>
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100 flex items-center gap-3">
          <Users className="w-6 h-6 sm:w-8 sm:h-8 text-indigo-600 dark:text-indigo-400" />
          Customer Management
        </h1>
        <Button
          onClick={() => navigate("/crm/customers/new")}
          variant="primary"
          size="md"
          icon={Plus}
          // Full width on mobile, auto width on small screens and up
          className="w-full sm:w-auto dark:bg-indigo-600 dark:hover:bg-indigo-700 dark:focus:ring-indigo-800"
        >
          Add Customer
        </Button>
      </div>

      <hr className="border-gray-200 dark:border-gray-800 mb-4" />

      {/* Search / Filter controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center w-full sm:w-1/2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers by name, email, phone or ID..."
            className="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {query && (
            <Button
              onClick={() => setQuery("")}
              variant="ghost"
              size="sm"
              className="ml-2"
            >
              Clear
            </Button>
          )}
        </div>
        <div className="w-full sm:w-auto flex items-center gap-3">
          {/* Customer Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-200"
          >
            <option value="All">All Types</option>
            {Array.from(new Set(customers.map((c) => c.customer_type))).map((t) => (
              t && <option key={t} value={t}>{t}</option>
            ))}
          </select>

          {/* Assigned Rep Filter */}
          <select
            value={filterRep}
            onChange={(e) => setFilterRep(e.target.value)}
            className="px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-200"
          >
            <option value="All">All Reps</option>
            {Array.from(new Set(customers.map((c) => c.assignedRep))).map((r) => (
              r && <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <Button
            onClick={() => {
              setQuery("");
              setFilterType("All");
              setFilterRep("All");
            }}
            variant="ghost"
            size="sm"
            className="ml-2"
          >
            Clear Filters
          </Button>
        </div>
      </div>

      {/* Customer List Header for Mobile/Tablet */}
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 lg:hidden flex items-center gap-2">
        <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
        Customer List
      </h2>

      {/* Desktop Table View (lg breakpoint and up) */}
      <div className="hidden lg:block">
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg overflow-hidden">
          <Table
            data={filteredCustomers}
            columns={columns}
            onEdit={handleEditRedirect}
            onDelete={handleDelete}
            pageSizeOptions={[5, 10, 20]}
            noDataMessage="No customers found."
            // Applying dark mode classes to Table container
            className="dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
          />
        </div>
      </div>


      <div className="lg:hidden space-y-4">
        {filteredCustomers.length > 0 ? (
          filteredCustomers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onEdit={handleEditRedirect}
              onDelete={handleDelete}
              navigate={navigate}
              formatETB={formatETB}
              getCustomerTypeIcon={getCustomerTypeIcon}
            />
          ))
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center text-gray-500 dark:text-gray-400 shadow">
            No customers found.
          </div>
        )}
      </div>

      {/* Leads To Convert - placed under the customer list. Filter out leads that already match an existing customer by phone (robust matching). */}
      {(() => {
        const normalizePhone = (p = '') => (p || '').toString().replace(/\D/g, '');
        const customerPhonesNormalized = customers
          .map((c) => normalizePhone(c.phone))
          .filter(Boolean);
        const customerPhonesSet = new Set(customerPhonesNormalized);

        const phoneMatchesExisting = (phoneRaw) => {
          const p = normalizePhone(phoneRaw || '');
          if (!p) return false;
          if (customerPhonesSet.has(p)) return true; // exact
          for (const cp of customerPhonesNormalized) {
            if (!cp) continue;
            // if either contains the other and it's reasonably long
            if (cp.length >= 7 && (p.includes(cp) || cp.includes(p))) return true;
            // last-7 digits match
            const lp7 = p.slice(-7);
            const cp7 = cp.slice(-7);
            if (lp7 && cp7 && lp7 === cp7) return true;
          }
          return false;
        };

        const filteredLeads = (leads || []).filter((l) => {
          const phoneRaw = l.primary_phone || l.contact_person_number || '';
          if (phoneMatchesExisting(phoneRaw)) return false;
          return true;
        });

        if (!filteredLeads || filteredLeads.length === 0) return null;

        return (
          <div className="mt-8 mb-8">
            <div className="bg-yellow-50 dark:bg-gray-800/50 rounded-lg shadow-inner overflow-hidden">
              <button
                type="button"
                onClick={() => setLeadsCollapsed(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left"
                aria-expanded={!leadsCollapsed}
              >
                <div className="flex items-center gap-3">
                  <ClipboardList className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  <div>
                    <div className="text-lg font-bold text-gray-800 dark:text-gray-100">Leads to Convert</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{filteredLeads.length} lead(s) available</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline text-sm text-gray-600 dark:text-gray-300">Show</span>
                  <span className={`transform transition-transform ${leadsCollapsed ? '' : 'rotate-180'}`}>
                    {leadsCollapsed ? <ChevronDown className="w-5 h-5 text-gray-600 dark:text-gray-300" /> : <ChevronUp className="w-5 h-5 text-gray-600 dark:text-gray-300" />}
                  </span>
                </div>
              </button>

              {!leadsCollapsed && (
                <div className="p-4 border-t border-yellow-100 dark:border-gray-700">
                  {leadsLoading ? (
                    <LoadingSpinner />
                  ) : leadsError ? (
                    <p className="text-red-600 dark:text-red-400">Error loading leads: {leadsError.message}</p>
                  ) : (
                    <Table
                      data={filteredLeads}
                      columns={leadsColumnsLocal}
                      pageSizeOptions={[5, 10]}
                      noDataMessage="No leads available."
                      className="dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
    {alert && <Alert {...alert} onClose={() => setAlert(null)} />}
    </>
  );
};

export default Customers;