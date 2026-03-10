import { useState } from 'react';
import { Settings, Users, Shield, LayoutDashboard } from 'lucide-react';
import Dashboard from './role/Dashboard';
import RoleList from './role/RoleList';
import UserList from './role/UserList';
import RoleModal from './role/RoleModal';
import UserRoleModal from './role/UserRoleModal';
import { useAdminUsers } from '../hooks/useAdminUser';

const RoleSetting = () => {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [isUserRoleModalOpen, setIsUserRoleModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const {
    usersQuery,
    rolesQuery,
    createRole,
    updateRole,
    deleteRole,
    assignRoles,
  } = useAdminUsers();

  const modulePermissions = {
    'Identity & Access': [
      'super_admin',
    ],
    'Tenant Management': [
      'delete_company',
    ],
    'Pricing Architecture': [
      'create_pricing_feature',
      'read_pricing_feature',
      'update_pricing_feature',
      'delete_pricing_feature',
      'create_pricing_plan',
      'read_pricing_plan',
      'update_pricing_plan',
      'delete_pricing_plan',
    ],
    'Data Operations': [
      'backups.create',
      'backups.read',
      'backups.download',
      'tenant.export',
    ],
    'System Monitoring': [
      'monitoring.read',
      'security.read',
      'logs.read',
    ],
  };

  const handleSaveRole = (role) => {
    if (editingRole) {
      updateRole.mutate({ id: role.id, data: role });
    } else {
      createRole.mutate(role);
    }
    setIsRoleModalOpen(false);
    setEditingRole(null);
  };

  const handleDeleteRole = (roleId) => {
    deleteRole.mutate(roleId);
  };

  const handleSaveUserRoles = (userId, newRoleIds) => {
    assignRoles.mutate({ userId, roles: newRoleIds });
    setIsUserRoleModalOpen(false);
    setSelectedUser(null);
  };

  const renderView = () => {
    if (rolesQuery.isLoading || usersQuery.isLoading) {
      return <div className="text-center py-10">Loading...</div>;
    }

    if (rolesQuery.isError) {
      return <div className="text-center py-10 text-red-500">Error loading roles: {rolesQuery.error.message}</div>;
    }

    if (usersQuery.isError) {
      return <div className="text-center py-10 text-red-500">Error loading users: {usersQuery.error.message}</div>;
    }

    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard
            rolesCount={rolesQuery.data?.length || 0}
            usersCount={usersQuery.data?.length || 0}
            onNavigateToRoles={() => setCurrentView('roles')}
            onNavigateToUsers={() => setCurrentView('users')}
          />
        );

      case 'roles':
        return (
          <RoleList
            roles={rolesQuery.data || []}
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
            users={usersQuery.data || []}
            roles={rolesQuery.data || []}
            getUserRoles={(user) => user.roles?.join(', ') || ''}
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-900 dark:text-slate-100 font-sans p-4 sm:p-8">
      {/* Premium Gradient Header with Glassmorphism */}
      <header className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-blue-700 dark:via-indigo-700 dark:to-purple-700 rounded-3xl shadow-2xl mb-8 p-6 sm:p-8">
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl shadow-lg">
              <Settings size={36} className="text-white drop-shadow-lg" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white drop-shadow-lg">
                Role & Permission Settings
              </h1>
              <p className="text-blue-100 text-sm mt-1">Manage access control and user permissions</p>
            </div>
          </div>

          {/* Glassmorphism Navigation Tabs */}
          <nav className="flex flex-wrap gap-2 w-full sm:w-auto">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`group flex items-center px-5 py-3 rounded-xl font-medium transition-all duration-300 ${currentView === 'dashboard'
                  ? 'bg-white text-blue-600 shadow-xl scale-105'
                  : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 hover:scale-105'
                }`}
            >
              <LayoutDashboard size={20} className="mr-2 transition-transform group-hover:rotate-12" />
              <span>Dashboard</span>
            </button>
            <button
              onClick={() => setCurrentView('roles')}
              className={`group flex items-center px-5 py-3 rounded-xl font-medium transition-all duration-300 ${currentView === 'roles'
                  ? 'bg-white text-indigo-600 shadow-xl scale-105'
                  : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 hover:scale-105'
                }`}
            >
              <Shield size={20} className="mr-2 transition-transform group-hover:rotate-12" />
              <span>Roles</span>
            </button>
            <button
              onClick={() => setCurrentView('users')}
              className={`group flex items-center px-5 py-3 rounded-xl font-medium transition-all duration-300 ${currentView === 'users'
                  ? 'bg-white text-purple-600 shadow-xl scale-105'
                  : 'bg-white/10 backdrop-blur-md text-white hover:bg-white/20 hover:scale-105'
                }`}
            >
              <Users size={20} className="mr-2 transition-transform group-hover:rotate-12" />
              <span>Users</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="container mx-auto max-w-7xl">{renderView()}</main>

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
          roles={rolesQuery.data || []}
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
