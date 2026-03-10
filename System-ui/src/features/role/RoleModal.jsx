import { useState } from 'react';
import {
  X, Settings, User, Database, ShoppingCart, List, CreditCard, Truck, Factory, Layers,
  ShieldCheck, Building2, Activity, Search, Save
} from 'lucide-react';

const RoleModal = ({ role, permissions, onSave, onClose }) => {
  const [roleData, setRoleData] = useState(role || { name: '', description: '', permissions: [] });
  const [searchTerm, setSearchTerm] = useState('');

  const handleCheckboxChange = (permission) => {
    setRoleData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission],
    }));
  };

  const filteredModules = Object.entries(permissions).filter(([moduleName, perms]) =>
    moduleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    perms.some(perm => perm.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const moduleIcons = {
    'Identity & Access': ShieldCheck,
    'Tenant Management': Building2,
    'Pricing Architecture': CreditCard,
    'Data Operations': Database,
    'System Monitoring': Activity,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700 animate-slideUp">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-purple-500/10 to-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                {role ? 'Edit Role' : 'Create New Role'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Configure role details and permissions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="group p-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        {/* Form Fields */}
        <div className="relative z-10 space-y-6">
          {/* Role Name */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
              Role Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400"
              value={roleData.name}
              onChange={(e) => setRoleData({ ...roleData, name: e.target.value })}
              placeholder="e.g., Sales Manager"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400 resize-none"
              rows="3"
              value={roleData.description}
              onChange={(e) => setRoleData({ ...roleData, description: e.target.value })}
              placeholder="A brief description of this role's responsibilities."
            />
          </div>

          {/* Permissions Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                Permissions
              </h4>
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg">
                {roleData.permissions.length} selected
              </span>
            </div>

            {/* Search Box */}
            <div className="relative mb-4">
              <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 focus:border-blue-500 dark:focus:border-blue-500 focus:outline-none transition-all text-slate-900 dark:text-slate-100 placeholder-slate-400"
                placeholder="Search for permissions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Permission Modules */}
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
              {filteredModules.map(([module, perms]) => {
                const Icon = moduleIcons[module] || Layers;
                const selectedCount = perms.filter(p => roleData.permissions.includes(p)).length;

                return (
                  <div
                    key={module}
                    className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-600 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                          <Icon size={16} />
                        </div>
                        <span>{module}</span>
                      </div>
                      {selectedCount > 0 && (
                        <span className="px-2 py-1 bg-blue-500 text-white text-xs font-bold rounded-md">
                          {selectedCount}/{perms.length}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {perms.map(perm => (
                        <label
                          key={perm}
                          className="group flex items-center cursor-pointer p-3 rounded-xl hover:bg-white dark:hover:bg-slate-700 transition-all duration-200"
                        >
                          <input
                            type="checkbox"
                            className="w-5 h-5 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-600 cursor-pointer"
                            checked={roleData.permissions.includes(perm)}
                            onChange={() => handleCheckboxChange(perm)}
                          />
                          <span className="ml-3 text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {perm}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex justify-end gap-3 mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-300 font-medium shadow-md hover:shadow-lg"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(roleData)}
            className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Save size={18} className="group-hover:rotate-12 transition-transform" />
            <span>Save Role</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleModal;