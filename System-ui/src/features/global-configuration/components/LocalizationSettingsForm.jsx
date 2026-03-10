import React, { useState } from 'react';
import { Languages, Banknote, Globe, Calendar, Save } from 'lucide-react';
import Button from '../../../components/Button';

function LocalizationSettingsForm() {
  const [settings, setSettings] = useState({
    defaultLanguage: 'English',
    defaultCurrency: 'ETB',
    timeZone: 'EAT',
    dateFormat: 'DD/MM/YYYY',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prevSettings => ({
      ...prevSettings,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Saving localization settings:', settings);
  };

  return (
    <div className="glass-panel p-8">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
          <Globe size={22} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Localization Primitives</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
              <Languages size={16} className="mr-2 text-slate-400" />
              Default Language
            </label>
            <select
              name="defaultLanguage"
              value={settings.defaultLanguage}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            >
              <option>English</option>
              <option>Amharic</option>
              <option>Afan Oromo</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
              <Banknote size={16} className="mr-2 text-slate-400" />
              Settlement Currency
            </label>
            <select
              name="defaultCurrency"
              value={settings.defaultCurrency}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            >
              <option>ETB</option>
              <option>USD</option>
              <option>EUR</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
              <Globe size={16} className="mr-2 text-slate-400" />
              Temporal Reference
            </label>
            <select
              name="timeZone"
              value={settings.timeZone}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            >
              <option>EAT (UTC+3)</option>
              <option>UTC (Coordinated)</option>
            </select>
          </div>

          <div>
            <label className="flex items-center text-sm font-bold text-slate-700 mb-2">
              <Calendar size={16} className="mr-2 text-slate-400" />
              ISO Date Schema
            </label>
            <select
              name="dateFormat"
              value={settings.dateFormat}
              onChange={handleChange}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
            >
              <option>DD/MM/YYYY</option>
              <option>MM/DD/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" variant="primary">
            <Save size={18} className="mr-2" />
            Update Primitives
          </Button>
        </div>
      </form>
    </div>
  );
}

export default LocalizationSettingsForm;
