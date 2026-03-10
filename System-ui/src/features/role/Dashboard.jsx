import { Shield, Users, ArrowRight, Sparkles } from 'lucide-react';

const Dashboard = ({ rolesCount, usersCount, onNavigateToRoles, onNavigateToUsers }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
    {/* Roles Card with Gradient Border */}
    <div
      onClick={onNavigateToRoles}
      className="group relative overflow-hidden bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2"
    >
      {/* Gradient Border Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl blur-xl"></div>

      {/* Card Content */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center space-x-5">
          {/* Icon with Gradient Background */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
            <div className="relative p-5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <Shield size={36} className="text-white" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                Roles
              </h2>
              <Sparkles size={18} className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-medium">
              Manage <span className="text-blue-600 dark:text-blue-400 font-bold">{rolesCount}</span> defined roles
            </p>
          </div>
        </div>

        <ArrowRight
          size={28}
          className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-2 transition-all duration-300"
        />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-colors"></div>
    </div>

    {/* Users Card with Gradient Border */}
    <div
      onClick={onNavigateToUsers}
      className="group relative overflow-hidden bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2"
    >
      {/* Gradient Border Effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl blur-xl"></div>

      {/* Card Content */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center space-x-5">
          {/* Icon with Gradient Background */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 rounded-2xl blur-md opacity-50 group-hover:opacity-75 transition-opacity"></div>
            <div className="relative p-5 bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <Users size={36} className="text-white" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-400 dark:to-green-400 bg-clip-text text-transparent">
                Users
              </h2>
              <Sparkles size={18} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-slate-600 dark:text-slate-400 font-medium">
              Manage <span className="text-emerald-600 dark:text-emerald-400 font-bold">{usersCount}</span> active users
            </p>
          </div>
        </div>

        <ArrowRight
          size={28}
          className="text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-2 transition-all duration-300"
        />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-green-500/5 rounded-full blur-2xl group-hover:bg-green-500/10 transition-colors"></div>
    </div>
  </div>
);

export default Dashboard;