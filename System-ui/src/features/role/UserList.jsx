import { ArrowLeft, Users, UserCog, Mail, Shield } from 'lucide-react';

const UserList = ({ users, getUserRoles, onAssignRoles, onBack }) => {
  // Generate consistent avatar colors based on user name
  const getAvatarColor = (name) => {
    const colors = [
      'from-blue-500 to-indigo-600',
      'from-emerald-500 to-green-600',
      'from-purple-500 to-pink-600',
      'from-orange-500 to-red-600',
      'from-cyan-500 to-blue-600',
      'from-violet-500 to-purple-600',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Get user initials for avatar
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="relative overflow-hidden bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-white/20 dark:border-slate-700/50">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-blue-500/10 to-cyan-500/10 rounded-full blur-3xl"></div>

      {/* Header Section */}
      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-lg">
            <Users size={28} className="text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-400 dark:to-green-400 bg-clip-text text-transparent">
              Manage Users
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Assign roles and manage user permissions
            </p>
          </div>
        </div>

        <button
          onClick={onBack}
          className="group flex items-center px-5 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-300 shadow-md hover:shadow-lg font-medium"
        >
          <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>
      </div>

      {/* Users Grid */}
      <div className="relative z-10 space-y-4">
        {users.map((user, index) => {
          const roles = getUserRoles(user);
          const roleArray = roles ? roles.split(', ').filter(Boolean) : [];

          return (
            <div
              key={user.id}
              className="group relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between p-6 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700/50 dark:to-slate-800/50 backdrop-blur-sm rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-slate-200/50 dark:border-slate-600/50 hover:border-emerald-300 dark:hover:border-emerald-600"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Hover Gradient Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-green-500/0 to-teal-500/0 group-hover:from-emerald-500/5 group-hover:via-green-500/5 group-hover:to-teal-500/5 transition-all duration-500 rounded-2xl"></div>

              <div className="relative z-10 flex items-start gap-4 flex-1 min-w-0">
                {/* User Avatar */}
                <div className="relative flex-shrink-0">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${getAvatarColor(user.name)} shadow-lg flex items-center justify-center text-white font-bold text-lg transform group-hover:scale-110 transition-transform duration-300`}>
                    {getInitials(user.name)}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800 shadow-md"></div>
                </div>

                {/* User Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-1 truncate">
                    {user.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mb-3">
                    <Mail size={14} />
                    <span className="truncate">{user.email}</span>
                  </div>

                  {/* Role Badges */}
                  {roleArray.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {roleArray.map((role, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold rounded-lg border border-blue-200 dark:border-blue-800"
                        >
                          <Shield size={12} />
                          {role}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-xs font-medium rounded-lg">
                      No roles assigned
                    </span>
                  )}
                </div>
              </div>

              {/* Action Button */}
              <div className="relative z-10 flex-shrink-0 mt-4 md:mt-0 md:ml-6 w-full md:w-auto">
                <button
                  onClick={() => onAssignRoles(user)}
                  className="group/btn w-full md:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 font-medium"
                >
                  <UserCog size={18} className="group-hover/btn:rotate-12 transition-transform" />
                  <span>Assign Roles</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UserList;
