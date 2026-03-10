import { Check, Sparkles, Users, UserCheck, TrendingUp, Zap, Box, Layers, ShieldCheck, ChevronRight, Info, Minus, Plus } from 'lucide-react';
import React from 'react';
export default function SubscriptionSelectionStep({ formData, handleChange, tiers }) {
  if (!tiers || !tiers.length) {
    return (
      <div className="flex flex-col justify-center items-center py-40">
        <div className="w-12 h-12 border-2 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Synchronizing Architecture</p>
      </div>
    );
  }

  // Extract all unique modules and their sub-modules for the comparison matrix
  const moduleMap = {};
  tiers.forEach(tier => {
    const modules = typeof tier.modules === 'string' ? JSON.parse(tier.modules) : (tier.modules || []);
    modules.forEach(mod => {
      if (!moduleMap[mod.id]) {
        moduleMap[mod.id] = { name: mod.name, subModules: new Set() };
      }
      mod.subModules?.forEach(sub => {
        moduleMap[mod.id].subModules.add(typeof sub === 'string' ? sub : sub.id);
      });
    });
  });

  const categories = Object.keys(moduleMap).map(id => ({
    id,
    name: moduleMap[id].name,
    subModules: Array.from(moduleMap[id].subModules)
  }));

  const coreMetrics = [
    { label: 'Personnel Licenses', key: 'included_users', icon: Users },
    { label: 'Client Database Capacity', key: 'total_customer', icon: UserCheck },
    { label: 'Lead Management Ceiling', key: 'total_leads', icon: TrendingUp },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 pb-20">
      {/* Structural Header */}
      <div className="mb-20">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
          <div className="px-4 py-2 border-2 border-slate-900 dark:border-white rounded-full text-[10px] font-black uppercase tracking-[0.3em] dark:text-white">
            Architecture Selection
          </div>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
        </div>
        <h2 className="text-5xl md:text-7xl font-black text-slate-900 dark:text-white tracking-tighter text-center leading-none">
          Compare <span className="text-indigo-600 dark:text-indigo-400">Structural</span> Depth
        </h2>
        <p className="mt-8 text-center text-lg text-slate-500 font-medium max-w-2xl mx-auto">
          Audit the capabilities of each tier. Our matrix provides total transparency into the modules and sub-systems powering your enterprise.
        </p>
      </div>

      {/* Comparison Matrix */}
      <div className="relative overflow-x-auto lg:overflow-visible custom-scrollbar">
        <table className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              {/* Feature info column */}
              <th className="sticky left-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl p-8 text-left min-w-[300px] border-b border-slate-100 dark:border-slate-800 rounded-tl-[2rem]">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Master Blueprint</p>
                <p className="text-xl font-black text-slate-900 dark:text-white">System Modules</p>
              </th>

              {/* Tier columns */}
              {tiers.map((tier) => {
                const isSelected = formData.pricingTier === tier.tier_id;
                return (
                  <th
                    key={tier.tier_id}
                    onClick={() => handleChange({ target: { name: 'pricingTier', value: tier.tier_id } })}
                    className={`
                      relative p-8 min-w-[240px] cursor-pointer transition-all duration-500 border-b border-slate-100 dark:border-slate-800
                      ${isSelected ? 'bg-indigo-50 dark:bg-indigo-950/20' : 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-900/40'}
                    `}
                  >
                    <div className="flex flex-col items-center gap-4 relative z-10">
                      <p className={`text-[10px] font-black uppercase tracking-widest ${isSelected ? 'text-indigo-600' : 'text-slate-400'}`}>
                        {tier.name}
                      </p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">
                          {tier.monthly_price}
                        </span>
                        <span className="text-sm font-bold text-slate-400 uppercase mb-1">ETB</span>
                      </div>
                      <div className={`
                        w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500
                        ${isSelected
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl scale-110'
                          : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-300'
                        }
                      `}>
                        {isSelected ? <Check className="w-6 h-6 stroke-[3]" /> : <ChevronRight className="w-5 h-5" />}
                      </div>
                    </div>
                    {isSelected && <div className="absolute inset-x-0 top-0 h-1.5 bg-indigo-600 dark:bg-indigo-400 rounded-t-full"></div>}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {/* Core Metrics Group */}
            <tr>
              <td colSpan={tiers.length + 1} className="p-4 bg-slate-50 dark:bg-slate-900/50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Core Scale Metrics</span>
              </td>
            </tr>
            {coreMetrics.map((metric) => (
              <tr key={metric.key} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                <td className="sticky left-0 z-20 bg-white dark:bg-slate-950 p-6 flex items-center gap-4 border-r border-slate-50 dark:border-slate-900">
                  <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-900">
                    <metric.icon className="w-4 h-4 text-slate-500" />
                  </div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{metric.label}</span>
                </td>
                {tiers.map((tier) => {
                  const isSelected = formData.pricingTier === tier.tier_id;
                  const value = tier[metric.key];
                  return (
                    <td
                      key={tier.tier_id}
                      className={`p-6 text-center ${isSelected ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}`}
                    >
                      <span className={`text-lg font-black ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>
                        {value === -1 ? '∞' : value.toLocaleString()}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Module Groups */}
            {categories.map((category) => {
              const moduleItems = tiers.map(t => {
                const mods = typeof t.modules === 'string' ? JSON.parse(t.modules) : (t.modules || []);
                return mods.find(m => m.id === category.id);
              });

              return (
                <React.Fragment key={category.id}>
                  <tr className="bg-slate-50 dark:bg-slate-900/50">
                    <td className="sticky left-0 z-20 bg-slate-50 dark:bg-slate-900/50 p-4 pl-8">
                      <span className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1 h-3 bg-indigo-500 rounded-full"></div>
                        {category.name}
                      </span>
                    </td>
                    {tiers.map(t => (
                      <td key={t.tier_id} className={`p-4 ${formData.pricingTier === t.tier_id ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}`}></td>
                    ))}
                  </tr>

                  {/* Sub-modules for this category */}
                  {category.subModules.map((sub, sIdx) => (
                    <tr key={sub} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-colors">
                      <td className="sticky left-0 z-20 bg-white dark:bg-slate-950 p-4 pl-12 border-r border-slate-50 dark:border-slate-900">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 capitalize">{sub.replace(/_/g, ' ')}</span>
                      </td>
                      {tiers.map((tier, tIdx) => {
                        const isSelected = formData.pricingTier === tier.tier_id;
                        const mod = moduleItems[tIdx];
                        const hasSub = mod?.subModules?.some(s => (typeof s === 'string' ? s : s.id) === sub);

                        return (
                          <td
                            key={tier.tier_id}
                            className={`p-4 text-center ${isSelected ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}`}
                          >
                            {hasSub ? (
                              <div className="flex justify-center">
                                <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${isSelected ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400' : 'bg-slate-100 text-slate-400'}`}>
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                              </div>
                            ) : (
                              <Minus className="w-4 h-4 text-slate-200 dark:text-slate-800 mx-auto" strokeWidth={3} />
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Persistence Controls */}
      <div className="mt-12 p-8 rounded-[2.5rem] bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex flex-col md:flex-row items-center justify-between gap-8 animate-in fade-in slide-in-from-bottom-5 duration-700">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-3xl bg-white/10 dark:bg-slate-900/5 flex items-center justify-center">
            <ShieldCheck className="w-8 h-8 text-indigo-400 dark:text-indigo-600" />
          </div>
          <div>
            <h4 className="text-xl font-black tracking-tight">Ecosystem Deployment Hook</h4>
            <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">Your selection is cryptographically secured for the next phase.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden md:block">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Active Architecture</p>
            <p className="text-lg font-black tracking-tight">{tiers.find(t => t.tier_id === formData.pricingTier)?.name || 'Pending Selection'}</p>
          </div>
          <Zap className="w-6 h-6 text-yellow-400 fill-yellow-400 animate-pulse" />
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
        }
      `}</style>
    </div>
  );
}
