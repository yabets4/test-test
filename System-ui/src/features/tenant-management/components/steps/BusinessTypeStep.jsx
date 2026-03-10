import React from 'react';
import {
  Factory,
  Tractor,
  Palette,
  Check
} from 'lucide-react';

export default function BusinessTypeStep({ formData, handleChange, handleNext, isSubmitting }) {
  const handleStepChange = (e) => {
    handleChange({
      target: { name: e.target.name, value: e.target.value }
    });
  };

  const businessModels = [
    { name: 'Custom', icon: Palette, description: 'Products are made-to-order based on customer specifications.' },
    { name: 'Mass Production', icon: Factory, description: 'Standardized products are produced in large volumes.' },
    { name: 'Mixed', icon: Tractor, description: 'A hybrid model of both custom and mass-produced goods.' },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-1.5 bg-purple-100 dark:bg-purple-950/50 rounded-full mb-4">
          <span className="text-sm font-bold text-purple-700 dark:text-purple-300">Step 2 of 8</span>
        </div>
        <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100">Business Type & Focus</h3>
        <p className="mt-3 text-slate-600 dark:text-slate-400 font-medium">Select the industry and business model that best fits your company</p>
      </div>

      <div className="space-y-8">
        {/* Industry */}
        <div className="glass-panel p-8 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <label htmlFor="industry" className="block text-lg font-bold text-slate-900 dark:text-slate-100">Industry</label>
          <div className="relative">
            <select
              id="industry"
              name="industry"
              value={formData.industry || ''}
              onChange={handleStepChange}
              className="block w-full pl-4 pr-10 py-3 text-base border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent rounded-xl appearance-none bg-white dark:bg-slate-900 border text-slate-900 dark:text-slate-100 font-medium shadow-sm"
            >
              <option value="">Select Industry</option>
              <option value="Furniture Manufacturing">Furniture Manufacturing</option>
              <option value="Retail">Retail</option>
              <option value="Interior Design">Interior Design</option>
              <option value="Wholesale">Wholesale</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 dark:text-slate-400">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        {/* Business Model */}
        <div className="space-y-4">
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">Primary Business Model</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {businessModels.map((model) => (
              <div
                key={model.name}
                onClick={() => handleChange({ target: { name: 'businessModel', value: model.name } })}
                className={`
                  relative p-6 rounded-xl border-2 transition-all duration-300 cursor-pointer animate-in fade-in slide-in-from-bottom-2 duration-500
                  ${formData.businessModel === model.name
                    ? 'border-indigo-600 dark:border-indigo-400 glass-panel ring-2 ring-indigo-500 dark:ring-indigo-400 shadow-xl shadow-indigo-200 dark:shadow-indigo-900/50'
                    : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 bg-white dark:bg-slate-900/50'
                  }
                `}
              >
                <div className="flex items-center mb-4">
                  {React.createElement(model.icon, {
                    className: `h-8 w-8 transition-colors duration-300 ${formData.businessModel === model.name ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`
                  })}
                  <h5 className="ml-4 text-lg font-bold text-slate-900 dark:text-slate-100">{model.name}</h5>
                  {formData.businessModel === model.name && (
                    <Check className="h-5 w-5 text-indigo-600 dark:text-indigo-400 absolute top-6 right-6" />
                  )}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{model.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}