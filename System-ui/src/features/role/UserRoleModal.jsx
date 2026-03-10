import { useState, useEffect } from 'react';
import { X, UserCog, Shield, Save } from 'lucide-react';

const UserRoleModal = ({ user, roles = [], onSave, onClose }) => {
  const [selectedRoleNames, setSelectedRoleNames] = useState([]);

  useEffect(() => {
    if (!user) return;
    setSelectedRoleNames(Array.isArray(user.roles) ? user.roles : []);
  }, [user]);

  if (!user) return null;

  const handleCheckboxChange = (roleName) => {
    setSelectedRoleNames(prev =>
      prev.includes(roleName) ? prev.filter(name => name !== roleName) : [...prev, roleName]
    );
  };

  const handleSave = () => {
    onSave(user.user_id || user.id, selectedRoleNames);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-slate-200 dark:border-slate-700 animate-slideUp">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-lg">
              <UserCog size={24} className="text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-400 dark:to-green-400 bg-clip-text text-transparent">
                Assign Roles
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {user.name}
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

        {/* Roles Selection */}
        <div className="relative z-10 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Available Roles
            </h4>
            <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-lg">
              {selectedRoleNames.length} selected
            </span>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
            {roles.map((role, index) => {
              const isSelected = selectedRoleNames.includes(role.name);

              return (
                <label
                  key={role.id}
                  className={`group flex items-center cursor-pointer p-4 rounded-xl transition-all duration-300 border-2 ${isSelected
                      ? 'bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-500 dark:border-emerald-600 shadow-md'
                      : 'bg-slate-50 dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-md'
                    }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center flex-1 gap-3">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleCheckboxChange(role.name)}
                      className="w-5 h-5 text-emerald-600 bg-slate-100 border-slate-300 rounded focus:ring-2 focus:ring-emerald-500 dark:bg-slate-800 dark:border-slate-600 cursor-pointer"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Shield size={16} className={isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} />
                        <span className={`font-semibold ${isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                          {role.name}
                        </span>
                      </div>
                      {role.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 ml-6">
                          {role.description}
                        </p>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <div className="ml-2 w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  )}
                </label>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-700">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-300 font-medium shadow-md hover:shadow-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="group flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl transition-all duration-300 font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Save size={18} className="group-hover:rotate-12 transition-transform" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserRoleModal;
