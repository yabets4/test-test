import { Plus, X, Pencil, ArrowLeft, Shield } from 'lucide-react';

const RoleList = ({ roles, onEdit, onDelete, onAdd, onBack }) => (
  <div className="relative overflow-hidden bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50">
    {/* Decorative Background Elements */}
    <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
    <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 rounded-full blur-3xl"></div>

    {/* Header Section */}
    <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
          <Shield size={28} className="text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
            Manage Roles
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Configure role permissions and access levels
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto">
        <button
          onClick={onBack}
          className="group flex items-center px-5 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
        >
          <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>
        <button
          onClick={onAdd}
          className="group flex-1 sm:flex-none flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-medium"
        >
          <Plus size={20} className="mr-2 group-hover:rotate-90 transition-transform" />
          <span>Add New Role</span>
        </button>
      </div>
    </div>

    {/* Roles Grid */}
    <div className="relative z-10 space-y-4">
      {roles.map((role, index) => (
        <div
          key={role.id}
          className="group relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800/50 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-slate-200/50 dark:border-slate-600/50 hover:border-blue-300 dark:hover:border-blue-600"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          {/* Hover Gradient Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-indigo-500/0 to-purple-500/0 group-hover:from-blue-500/5 group-hover:via-indigo-500/5 group-hover:to-purple-500/5 transition-all duration-500 rounded-2xl"></div>

          <div className="relative z-10 flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 dark:from-blue-500/20 dark:to-indigo-500/20 rounded-lg">
                <Shield size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 truncate">
                {role.name}
              </h3>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm ml-11 line-clamp-2">
              {role.description}
            </p>
          </div>

          <div className="relative z-10 flex-shrink-0 mt-4 md:mt-0 md:ml-6 flex items-center gap-3">
            <button
              onClick={() => onEdit(role)}
              className="group/btn p-3 rounded-xl bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-900/50 dark:to-yellow-900/50 text-amber-700 dark:text-amber-300 hover:from-amber-200 hover:to-yellow-200 dark:hover:from-amber-800 dark:hover:to-yellow-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110"
              title="Edit Role"
            >
              <Pencil size={18} className="group-hover/btn:rotate-12 transition-transform" />
            </button>
            <button
              onClick={() => onDelete(role.id)}
              className="group/btn p-3 rounded-xl bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/50 dark:to-rose-900/50 text-red-700 dark:text-red-300 hover:from-red-200 hover:to-rose-200 dark:hover:from-red-800 dark:hover:to-rose-800 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-110"
              title="Delete Role"
            >
              <X size={18} className="group-hover/btn:rotate-90 transition-transform" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default RoleList;