import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Users, Shield, LayoutDashboard, Sparkles, ShieldCheck, UserCog, Activity } from 'lucide-react';
import Dashboard from './role/Dashboard';
import RoleList from './role/RoleList';
import UserList from './role/UserList';
import RoleModal from './role/RoleModal';
import UserRoleModal from './role/UserRoleModal';
import useRole from './useRole';
import useUsers from './useUsers';

const RoleSetting = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const { roles, createRole, updateRole, deleteRole, assignRolesToUser, fetchRoles } = useRole();
  const { users, fetchUsers, refetch: refetchUsers } = useUsers();
  const [roleFilters, setRoleFilters] = useState({ limit: 50, offset: 0 });
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [isUserRoleModalOpen, setIsUserRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const modulePermissions = {
    'System & Admin': [
      'tenant.read.all', 'tenant.update.all', 'users.read.all', 'users.update.all', 'users.delete.all', 'roles.read.all', 'roles.update.all', 'roles.delete.all'
    ],
    CRM: [
      // Leads
      'leads.read.all', 'leads.read.own_only', 'leads.create', 'leads.update.all', 'leads.update.own_only', 'leads.delete.all', 'leads.delete.own_only',
      // Customers
      'customers.read.all', 'customers.read.own_only', 'customers.create', 'customers.update.all', 'customers.update.own_only', 'customers.delete.all', 'customers.delete.own_only'
    ],
    Inventory: ['inventory.read.all', 'inventory.create', 'inventory.update', 'inventory.delete'],
    Sales: [
      // Quotes
      'quotes.read.all', 'quotes.read.own_only', 'quotes.create', 'quotes.update.all', 'quotes.update.own_only', 'quotes.delete.all', 'quotes.delete.own_only',
      // Orders
      'orders.read.all', 'orders.read.own_only', 'orders.create', 'orders.update.all', 'orders.update.own_only', 'orders.delete.all', 'orders.delete.own_only'
    ],
    'Project Management': [
      'projects.read.all', 'projects.create', 'projects.update', 'projects.delete', 'tasks.read.all', 'tasks.create', 'tasks.update', 'tasks.delete'
    ],
    Finance: [
      // General
      'finance.read.all', 'finance.create', 'finance.update', 'finance.delete',
      // COA
      'finance.coa.read.all', 'finance.coa.create', 'finance.coa.update', 'finance.coa.delete',
      // Journal
      'finance.journal.read.all', 'finance.journal.create', 'finance.journal.update', 'finance.journal.delete',
      // AP (Accounts Payable)
      'finance.ap.read.all', 'finance.ap.create', 'finance.ap.update', 'finance.ap.delete',
      // AR (Accounts Receivable)
      'finance.ar.read.all', 'finance.ar.create', 'finance.ar.update', 'finance.ar.delete',
      // Assets
      'finance.assets.read.all', 'finance.assets.create', 'finance.assets.update', 'finance.assets.delete',
      // Budget
      'finance.budget.read.all', 'finance.budget.create', 'finance.budget.update', 'finance.budget.delete',
      // Payroll
      'finance.payroll.read.all', 'finance.payroll.create', 'finance.payroll.update', 'finance.payroll.delete',
      // Tax
      'finance.tax.read.all', 'finance.tax.create', 'finance.tax.update', 'finance.tax.delete',
      // Loans
      'finance.loans.read.all', 'finance.loans.create', 'finance.loans.update', 'finance.loans.delete',
      // Currency
      'finance.currency.read.all', 'finance.currency.create', 'finance.currency.update', 'finance.currency.delete',
      // Forecasting
      'finance.forecasting.read.all', 'finance.forecasting.create', 'finance.forecasting.update', 'finance.forecasting.delete',
      // Variance
      'finance.variance.read.all', 'finance.variance.create', 'finance.variance.update', 'finance.variance.delete',
      // Financial Periods
      'finance.periods.read.all', 'finance.periods.create', 'finance.periods.update', 'finance.periods.delete'
    ],
    HR: [
      // Employees
      'hr.employees.read.all', 'hr.employees.read.own_only', 'hr.employees.create', 'hr.employees.update.all', 'hr.employees.update.own_only', 'hr.employees.delete.all',
      // Attendance
      'hr.attendance.read.all', 'hr.attendance.read.own_only', 'hr.attendance.create', 'hr.attendance.update.all', 'hr.attendance.update.own_only', 'hr.attendance.delete.all',
      // Leaves
      'hr.leaves.read.all', 'hr.leaves.read.own_only', 'hr.leaves.create', 'hr.leaves.update.all', 'hr.leaves.update.own_only', 'hr.leaves.delete.all',
      // Departments
      'hr.departments.read.all', 'hr.departments.create', 'hr.departments.update', 'hr.departments.delete',
      // Shifts
      'hr.shifts.read.all', 'hr.shifts.create', 'hr.shifts.update', 'hr.shifts.delete',
      // Onboarding/Offboarding
      'hr.onboarding.read.all', 'hr.onboarding.create', 'hr.onboarding.update', 'hr.onboarding.delete',
      'hr.offboarding.read.all', 'hr.offboarding.create', 'hr.offboarding.update', 'hr.offboarding.delete',
      // Performance
      'hr.performance.read.all', 'hr.performance.read.own_only', 'hr.performance.create', 'hr.performance.update', 'hr.performance.delete',
      // Tools
      'hr.tools.read.all', 'hr.tools.create', 'hr.tools.update', 'hr.tools.delete',
      // Reports
      'hr.reports.read.all',
      // Payroll (HR side)
      'hr.payroll.read.all', 'hr.payroll.read.own_only', 'hr.payroll.create', 'hr.payroll.update', 'hr.payroll.delete'
    ],
    // Payroll (HR side)

    Inventory: [
      // Raw Materials
      'inventory.raw_materials.read.all', 'inventory.raw_materials.create', 'inventory.raw_materials.update', 'inventory.raw_materials.delete',
      // Raw Material Movements
      'inventory.movements.read.all', 'inventory.movements.create', 'inventory.movements.update', 'inventory.movements.delete',
      // Fixed Assets (Inventory view)
      'inventory.assets.read.all', 'inventory.assets.create', 'inventory.assets.update', 'inventory.assets.delete',
      // Suppliers
      'inventory.suppliers.read.all', 'inventory.suppliers.create', 'inventory.suppliers.update', 'inventory.suppliers.delete',
      // Tools & Machinery
      'inventory.tools.read.all', 'inventory.tools.create', 'inventory.tools.update', 'inventory.tools.delete',
      // Categories
      'inventory.categories.read.all', 'inventory.categories.create', 'inventory.categories.update', 'inventory.categories.delete',
      // Maintenance
      'inventory.maintenance.read.all', 'inventory.maintenance.create', 'inventory.maintenance.update', 'inventory.maintenance.delete',
      // Finished Products
      'inventory.finished_products.read.all', 'inventory.finished_products.create', 'inventory.finished_products.update', 'inventory.finished_products.delete'
    ],
    'Product Design & Engineering': [
      // Products (Core)
      'product.products.read.all', 'product.products.create', 'product.products.update', 'product.products.delete',
      // Designs
      'product.designs.read.all', 'product.designs.create', 'product.designs.update', 'product.designs.delete', 'product.designs.approve',
      // BOMs
      'product.boms.read.all', 'product.boms.create', 'product.boms.update', 'product.boms.delete',
      // Costing
      'product.costing.read.all', 'product.costing.create', 'product.costing.update', 'product.costing.delete',
      // Advanced (Attributes/Config)
      'product.advanced.read.all', 'product.advanced.create', 'product.advanced.update', 'product.advanced.delete'
    ],
    'Project Management': [
      // Projects
      'project.projects.read.all', 'project.projects.read.own_only', 'project.projects.create', 'project.projects.update', 'project.projects.delete',
      // Project Tasks
      'project.tasks.read.all', 'project.tasks.read.own_only', 'project.tasks.create', 'project.tasks.update', 'project.tasks.delete',
      // Tool Assignments
      'project.tool_assignments.read.all', 'project.tool_assignments.create', 'project.tool_assignments.update', 'project.tool_assignments.delete'
    ],
    'Shipping & Logistics': ['shipping.read.all', 'shipping.create', 'shipping.update', 'shipping.delete'],
    Manufacturing: ['manufacturing.read.all', 'manufacturing.create', 'manufacturing.update', 'manufacturing.delete'],
  };

  useEffect(() => {
    fetchRoles(roleFilters).catch((e) => console.warn('fetchRoles failed', e));
    fetchUsers().catch((e) => console.warn('fetchUsers failed', e));
  }, []);

  const getUserRoles = (user) => {
    if (!Array.isArray(user.roles)) return '';
    return user.roles.join(', ');
  };

  const handleSaveRole = async (role) => {
    try {
      const isEditing = Boolean(editingRole);
      const saved = isEditing ? await updateRole(role.id, role) : await createRole(role);
      if (!saved) throw new Error('Invalid role response');
      setIsRoleModalOpen(false);
      setEditingRole(null);
    } catch (err) {
      console.error('Failed to save role', err);
    }
  };

  const handleDeleteRole = async (roleId) => {
    try {
      await deleteRole(roleId);
    } catch (err) {
      console.error('Failed to delete role', err);
    }
  };

  const handleSaveUserRoles = async (userId, newRoleIds) => {
    try {
      const updatedUser = await assignRolesToUser(userId, newRoleIds);
      if (!updatedUser) throw new Error('Invalid user update response');
      await refetchUsers();
      setIsUserRoleModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      console.error('Failed to update user roles', err);
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            rolesCount={roles.length}
            usersCount={users.length}
            onNavigateToRoles={() => setCurrentView('roles')}
            onNavigateToUsers={() => setCurrentView('users')}
          />
        );
      case 'roles':
        return (
          <RoleList
            roles={roles}
            onEdit={(role) => {
              setEditingRole(role);
              setIsRoleModalOpen(true);
            }}
            onDelete={handleDeleteRole}
            onAdd={() => setIsRoleModalOpen(true)}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      case 'users':
        return (
          <UserList
            users={Array.isArray(users) ? users : []}
            roles={roles}
            getUserRoles={getUserRoles}
            onAssignRoles={(user) => {
              setSelectedUser(user);
              setIsUserRoleModalOpen(true);
            }}
            onBack={() => setCurrentView('dashboard')}
          />
        );
      default:
        return null;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, color: 'text-indigo-500' },
    { id: 'roles', label: 'Manage Roles', icon: Shield, color: 'text-emerald-500' },
    { id: 'users', label: 'Manage Users', icon: Users, color: 'text-blue-500' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-outfit p-4 sm:p-8 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] -ml-40 -mb-40" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-10">
        <header className="flex flex-col lg:flex-row items-center justify-between gap-6 p-6 md:p-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-[2.5rem] border border-slate-200/60 dark:border-slate-800/60 shadow-2xl shadow-slate-200/40 dark:shadow-none">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl blur opacity-25 group-hover:opacity-100 transition duration-500" />
              <div className="relative p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-xl ring-1 ring-slate-200/50 dark:ring-slate-700">
                <ShieldCheck size={32} className="text-indigo-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-500 text-[10px] font-black uppercase tracking-widest">Administrator</span>
                <Sparkles size={12} className="text-yellow-400" />
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase">Governance Hub</h1>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Security & Permissions Control</p>
            </div>
          </div>

          <nav className="flex items-center gap-2 p-1.5 bg-slate-100 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 ring-1 ring-slate-200/20 dark:ring-white/5 shadow-inner">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`relative flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-black transition-all duration-300 ${currentView === item.id
                  ? 'text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
              >
                {currentView === item.id && (
                  <motion.div
                    layoutId="nav-bg"
                    className="absolute inset-0 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon size={18} className={`relative z-10 ${currentView === item.id ? 'text-white' : item.color}`} />
                <span className="relative z-10 uppercase tracking-tighter">{item.label}</span>
              </button>
            ))}
          </nav>
        </header>

        <main className="relative min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: "circOut" }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modals with enhanced animation wrappers if needed, otherwise rely on their own internal logic */}
      {isRoleModalOpen && (
        <RoleModal
          role={editingRole}
          permissions={modulePermissions}
          onSave={handleSaveRole}
          onClose={() => {
            setIsRoleModalOpen(false);
            setEditingRole(null);
          }}
        />
      )}

      {isUserRoleModalOpen && selectedUser && (
        <UserRoleModal
          user={selectedUser}
          roles={roles}
          onSave={handleSaveUserRoles}
          onClose={() => {
            setIsUserRoleModalOpen(false);
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
};

export default RoleSetting;
