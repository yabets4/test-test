import { Edit, DollarSign, Users, Package, TrendingUp, Sparkles, ChevronRight, Eye } from 'lucide-react';

const TierList = ({ tiers, onEdit, onCreate, onView }) => {
  return (
    <div className="space-y-4">
      {tiers.map((tier, index) => (
        <div
          key={tier.tier_id}
          onClick={() => onView && onView(tier)}
          className="group relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 hover:shadow-2xl hover:shadow-indigo-200/30 dark:hover:shadow-indigo-900/30 transition-all duration-500 hover:border-indigo-200 dark:hover:border-indigo-700 cursor-pointer"
          style={{
            animation: `fadeInUp 0.5s ease-out ${index * 0.1}s both`
          }}
        >
          {/* Gradient Accent */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

          {/* View Indicator */}
          <div className="absolute top-4 right-4 p-2 rounded-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-indigo-200 dark:border-indigo-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>

          <div className="p-6 md:p-8">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <div className="relative p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">{tier.name}</h3>
                    <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Version {tier.version}</p>
                  </div>
                </div>

                {/* Pricing Section */}
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border border-indigo-100 dark:border-indigo-800">
                    <DollarSign className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <div>
                      <span className="text-2xl font-black text-indigo-600 dark:text-indigo-300">{tier.monthly_price}</span>
                      <span className="text-xs font-semibold text-indigo-500 dark:text-indigo-400 ml-1">ETB/mo</span>
                    </div>
                  </div>

                  {tier.annual_price > 0 && (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 border border-emerald-100 dark:border-emerald-800">
                      <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <span className="text-2xl font-black text-emerald-600 dark:text-emerald-300">{tier.annual_price}</span>
                        <span className="text-xs font-semibold text-emerald-500 dark:text-emerald-400 ml-1">ETB/yr</span>
                      </div>
                      <div className="ml-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                        SAVE {Math.round((1 - (tier.annual_price / (tier.monthly_price * 12))) * 100)}%
                      </div>
                    </div>
                  )}
                </div>

                {/* Resource Limits */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">Users</p>
                      <p className="text-sm font-black text-slate-700 dark:text-slate-200">{tier.included_users}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">Customers</p>
                      <p className="text-sm font-black text-slate-700 dark:text-slate-200">{tier.total_customer}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <TrendingUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">Leads</p>
                      <p className="text-sm font-black text-slate-700 dark:text-slate-200">{tier.total_leads}</p>
                    </div>
                  </div>
                </div>

                {/* Modules Section */}
                {tier.modules && tier.modules.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">Enabled Modules</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {tier.modules.map(mod => (
                        <div
                          key={mod.id}
                          className="group/module relative px-3 py-2 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 border border-indigo-200 dark:border-indigo-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-200/50 dark:hover:shadow-indigo-900/50"
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                            <div>
                              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">{mod.name}</p>
                              {mod.subModules && mod.subModules.length > 0 && (
                                <p className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400">
                                  {mod.subModules.length} feature{mod.subModules.length !== 1 ? 's' : ''}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(tier);
                }}
                className="group/btn shrink-0 px-5 py-3 rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-700 border border-slate-200 dark:border-slate-600 hover:from-indigo-50 hover:to-purple-50 dark:hover:from-indigo-950 dark:hover:to-purple-950 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-md hover:shadow-xl hover:shadow-indigo-200/50 dark:hover:shadow-indigo-900/50 transition-all duration-300 flex items-center gap-2"
              >
                <Edit className="w-4 h-4 text-slate-600 dark:text-slate-300 group-hover/btn:text-indigo-600 dark:group-hover/btn:text-indigo-400 transition-colors" />
                <span className="font-bold text-sm text-slate-700 dark:text-slate-200 group-hover/btn:text-indigo-600 dark:group-hover/btn:text-indigo-400 transition-colors">Quick Edit</span>
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TierList;