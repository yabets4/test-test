// src/layouts/Sidebar.jsx

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../hooks/useAdminAuth';
import {
  LayoutDashboard,
  Building2,
  UserPlus,
  ClipboardList,
  DollarSign,
  Shield,
  Monitor,
  Database,
  LogOut,
  ChevronDown,
  FilePen,
  ShieldAlert,
} from 'lucide-react';

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={20} />, permission: null },
  { to: "/user", label: "Create Admin User", icon: <UserPlus size={20} />, permission: 'super_admin' },
  {
    label: "Tenant Management",
    icon: <Building2 size={20} />,
    permission: 'super_admin',
    children: [
      { to: "/tenants", label: "Tenants List", icon: <Building2 size={20} />, permission: 'super_admin' },
      { to: "/tenants/onboarding", label: "Onboarding", icon: <UserPlus size={20} />, permission: 'super_admin' },
    ]
  },
  {
    label: "Billing",
    icon: <DollarSign size={20} />,
    permission: ['read_pricing_plan', 'read_pricing_tier'],
    children: [
      { to: "/billing/tiers", label: "Billing Tiers", icon: <ClipboardList size={20} />, permission: 'read_pricing_tier' },
      { to: "/billing/operations", label: "Billing Operations", icon: <DollarSign size={20} />, permission: 'read_pricing_plan' },
      { to: "/billing/payments", label: "Billing Payments", icon: <DollarSign size={20} />, permission: 'read_pricing_plan' },
    ]
  },
  {
    label: "System",
    icon: <Monitor size={20} />,
    permission: ['monitoring.read', 'security.read', 'logs.read', 'backups.read', 'tenant.export'],
    children: [
      { to: "/configuration/security", label: "Security", icon: <Shield size={20} />, permission: 'security.read' },
      { to: "/configuration/security-insights", label: "Security Insights", icon: <ShieldAlert size={20} />, permission: 'security.read' },
      { to: "/monitoring", label: "Monitoring", icon: <Monitor size={20} />, permission: 'monitoring.read' },
      { to: "/data/migration", label: "Data Migration", icon: <Database size={20} />, permission: ['backups.read', 'tenant.export'] },
      { to: "/data/tenant", label: "Tenant Data Migration", icon: <Database size={20} />, permission: 'tenant.export' },
      { to: "/RoleSetting", label: "Role Settings", icon: <FilePen size={20} />, permission: 'super_admin' },
      { to: "/usage-metrics", label: "Usage Metrics", icon: <FilePen size={20} />, permission: 'monitoring.read' },
    ]
  },
];

const NavItemComponent = ({ item }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  if (item.children) {
    return (
      <div className="mb-1">
        <div
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-300 group ${isOpen ? 'bg-slate-100 dark:bg-slate-800' : 'hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
            }`}
        >
          <div className="flex items-center">
            <div className={`mr-3 transition-colors duration-300 ${isOpen ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400'}`}>
              {item.icon}
            </div>
            <span className={`text-sm font-semibold transition-colors duration-300 ${isOpen ? 'text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100'}`}>
              {item.label}
            </span>
          </div>
          <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}>
            <ChevronDown size={14} />
          </div>
        </div>
        {isOpen && (
          <div className="pl-11 mt-1 space-y-1 relative before:absolute before:left-[1.35rem] before:top-0 before:bottom-2 before:w-[1.5px] before:bg-slate-200 dark:before:bg-slate-700">
            {item.children.map((child, index) => (
              <NavLink
                key={index}
                to={child.to}
                end={child.to === '/tenants'}
                className={({ isActive }) =>
                  `flex items-center py-2 px-3 rounded-lg transition-all duration-300 text-sm font-medium ${isActive
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-slate-800/50'
                  }`
                }
              >
                {child.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        `flex items-center p-3 rounded-xl transition-all duration-300 group mb-1 ${isActive
          ? "bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50"
          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div
            className={`mr-3 transition-colors duration-300 ${isActive ? "text-white" : "text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400"
              }`}
          >
            {item.icon}
          </div>
          <span className="text-sm font-semibold">{item.label}</span>
        </>
      )}
    </NavLink>
  );
};

export function Sidebar() {
  const navigate = useNavigate();
  const { hasPermission } = useAdminAuth();

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminPermissions");
    localStorage.removeItem("adminRoles");
    navigate('/');
  };

  const filteredNavItems = navItems.filter(item => {
    if (!item.permission) return true;
    if (hasPermission(item.permission)) return true;

    // If it's a folder, check if any children are visible
    if (item.children) {
      return item.children.some(child => !child.permission || hasPermission(child.permission));
    }

    return false;
  }).map(item => {
    if (item.children) {
      return {
        ...item,
        children: item.children.filter(child => !child.permission || hasPermission(child.permission))
      };
    }
    return item;
  });

  return (
    <aside className="w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl flex flex-col justify-between border-r border-slate-200/50 dark:border-slate-800/50 shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-[4px_0_24px_rgba(0,0,0,0.3)] z-50">
      <div className="p-8">
        <div className="mb-10 flex items-center space-x-3 px-2">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50">
            <Building2 size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-400 dark:to-violet-500 bg-clip-text text-transparent">
            ERP Admin
          </span>
        </div>

        <nav className="space-y-1">
          {filteredNavItems.map((item, index) => (
            <NavItemComponent key={index} item={item} />
          ))}
        </nav>
      </div>

      <div className="p-8 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center p-3.5 rounded-xl text-sm font-bold text-rose-600 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-950/30 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 transition-all duration-300 group"
        >
          <LogOut size={18} className="mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}