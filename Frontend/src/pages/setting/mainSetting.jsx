import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, DollarSign, Bell, Link, Shield, FileCheck, Globe, ArrowLeft, Save, Sparkles, CheckCircle2, Info, Layout, Loader2 } from 'lucide-react';
import { API_BASE, fetcher, getAuthHeaders } from '../../baseApi';

// Refined Section Header with Onboarding-style typography.
const SectionHeader = ({ title, description, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    className="mb-8 relative"
  >
    <div className="flex items-center gap-4 mb-3">
      {Icon && (
        <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-500 shadow-sm border border-indigo-500/10">
          <Icon size={20} />
        </div>
      )}
      <h2 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400">
          {title}
        </span>
      </h2>
    </div>
    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed italic border-l-2 border-indigo-500/20 pl-4">
      {description}
    </p>
  </motion.div>
);

// Modernized Input Field with glassmorphism and focus effects.
const InputField = ({ label, type = 'text', value, onChange, placeholder, className = '', name, icon: Icon }) => (
  <div className="space-y-2 group">
    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 ml-1">
      {Icon && <Icon size={12} className="text-indigo-500/60" />}
      {label}
    </label>
    <div className="relative">
      <input
        type={type}
        value={value}
        onChange={onChange}
        name={name}
        placeholder={placeholder}
        className={`w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-700 group-hover:bg-white dark:group-hover:bg-slate-900 ${className}`}
      />
    </div>
  </div>
);

const MainSetting = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [formData, setFormData] = useState({
    legalName: 'Acme Corp',
    tradingName: 'Acme',
    address: '123 Main St, Anytown, USA',
    contactEmail: 'info@acme.com',
    workingHours: '9am - 5pm, Mon-Fri',
    vatRate: 20,
    pensionRate: 5,
    paymentTerms: 30,
    brandingLogo: '',
    invoiceColor: '#3b82f6',
    reportColor: '#10b981',
    emailColor: '#ef4444',
    language: 'en-US',
    holidays: 'US Holidays',
    emailNotifications: true,
    smsNotifications: false,
    inAppNotifications: true,
    openAiKey: '',
    anthropicKey: '',
    geminiKey: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchAiConfig();
  }, []);

  const fetchAiConfig = async () => {
    setIsLoading(true);
    try {
      const res = await fetcher(`${API_BASE}/system/ai-config`, {
        headers: getAuthHeaders()
      });
      if (res && res.data) {
        setFormData(prev => ({
          ...prev,
          geminiKey: res.data.gemini_api_key || '',
          openAiKey: res.data.openai_api_key || '',
          anthropicKey: res.data.anthropic_api_key || '',
        }));
      }
    } catch (err) {
      console.error('Failed to fetch AI configuration:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Save AI keys
      await fetcher(`${API_BASE}/system/ai-config`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          gemini_api_key: formData.geminiKey,
          openai_api_key: formData.openAiKey,
          anthropic_api_key: formData.anthropicKey,
        })
      });

      // Show success notification or logic
      alert('Framework Shifts Committed Successfully');
    } catch (err) {
      console.error('Failed to save settings:', err);
      alert('Failed to commit framework shifts');
    } finally {
      setIsSaving(false);
    }
  };

  const navItems = [
    { id: 'general', label: 'General', icon: Home, color: 'from-blue-500 to-indigo-500' },
    { id: 'finance', label: 'Finance', icon: DollarSign, color: 'from-emerald-500 to-teal-500' },
    { id: 'notifications', label: 'Alerts', icon: Bell, color: 'from-amber-500 to-orange-500' },
    { id: 'integrations', label: 'Mesh', icon: Link, color: 'from-purple-500 to-pink-500' },
    { id: 'security', label: 'Shield', icon: Shield, color: 'from-rose-500 to-red-500' },
    { id: 'approvals', label: 'Workflows', icon: FileCheck, color: 'from-indigo-500 to-sky-500' },
    { id: 'localization', label: 'Global', icon: Globe, color: 'from-teal-500 to-cyan-500' },
    { id: 'ai', label: 'AI Engines', icon: Sparkles, color: 'from-fuchsia-500 to-purple-500' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="md:col-span-2">
              <SectionHeader
                title="Company Architecture"
                description="Synchronize your organization's legal identity and communication relay parameters."
                icon={Home}
              />
            </div>
            <InputField label="Legal Designation" name="legalName" value={formData.legalName} onChange={handleInputChange} placeholder="Full legal name" icon={Layout} />
            <InputField label="Operational Alias" name="tradingName" value={formData.tradingName} onChange={handleInputChange} placeholder="Trading alias" />
            <InputField label="Primary Coordinates" name="address" value={formData.address} onChange={handleInputChange} placeholder="Global headquarters" />
            <InputField label="Communication Node" name="contactEmail" value={formData.contactEmail} onChange={handleInputChange} placeholder="Secure contact email" />
            <div className="md:col-span-2">
              <InputField label="Operational Lifecycle" name="workingHours" value={formData.workingHours} onChange={handleInputChange} placeholder="e.g., 24/7 Operations" />
            </div>
          </div>
        );
      case 'finance':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="md:col-span-2">
              <SectionHeader
                title="Fiscal Matrix"
                description="Calibrate tax algorithms, pension contributions, and liquidity windows."
                icon={DollarSign}
              />
            </div>
            <InputField label="VAT Coefficient (%)" type="number" name="vatRate" value={formData.vatRate} onChange={handleInputChange} />
            <InputField label="Pension Flux (%)" type="number" name="pensionRate" value={formData.pensionRate} onChange={handleInputChange} />
            <div className="md:col-span-2">
              <InputField label="Settlement Window (Days)" type="number" name="paymentTerms" value={formData.paymentTerms} onChange={handleInputChange} />
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-10">
            <SectionHeader
              title="Telemetry Alerts"
              description="Configure the direct communication channels for high-priority system broadcasts."
              icon={Bell}
            />
            <div className="grid grid-cols-1 gap-4">
              {[
                { id: 'email-notifications', name: 'emailNotifications', label: 'Neural Email Mesh', sub: 'Receive encrypted reports via global SMTP relays.' },
                { id: 'sms-notifications', name: 'smsNotifications', label: 'Direct SMS Relay', sub: 'High-velocity alerts delivered to authenticated hardware.' },
                { id: 'in-app-notifications', name: 'inAppNotifications', label: 'HUD Notifications', sub: 'Real-time telemetry updates within the command interface.' },
              ].map((item) => (
                <label key={item.id} className="group cursor-pointer flex items-center justify-between p-6 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl hover:bg-white dark:hover:bg-slate-900 hover:border-indigo-500/30 transition-all duration-300">
                  <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{item.label}</span>
                    <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1 italic">{item.sub}</span>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      id={item.id}
                      name={item.name}
                      checked={formData[item.name]}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-12 h-6 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:bg-indigo-600 transition-all relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-6 shadow-inner"></div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      case 'integrations':
        return (
          <div className="space-y-10">
            <SectionHeader
              title="Infrastructure Mesh"
              description="Bridge the core mainframe with third-party intelligence modules and global CDNs."
              icon={Link}
            />
            <div className="p-14 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] text-center bg-slate-50/30 dark:bg-slate-900/10">
              <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center mx-auto mb-8 animate-pulse">
                <Link className="w-8 h-8 text-slate-200 dark:text-slate-700" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">API Interface Pending</h3>
              <p className="text-slate-400 dark:text-slate-500 max-w-sm mx-auto text-sm font-medium italic">Synchronize external neural networks to streamline cross-node workflows.</p>
            </div>
          </div>
        );
      case 'security':
        return (
          <div className="space-y-10">
            <SectionHeader
              title="Shield Protocols"
              description="Force-encrypt data streams and mandate biometric authentication factors."
              icon={Shield}
            />
            <div className="p-14 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] text-center bg-slate-50/30 dark:bg-slate-900/10">
              <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center mx-auto mb-8">
                <Shield className="w-8 h-8 text-indigo-500/50" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight">Security Vault Locked</h3>
              <p className="text-slate-400 dark:text-slate-500 max-w-sm mx-auto text-sm font-medium italic">Deploying Multi-Factor Authentication and RSA-4096 encryption matrices.</p>
            </div>
          </div>
        );
      case 'approvals':
        return (
          <div className="space-y-10">
            <SectionHeader
              title="Workflow Logic"
              description="Define the algorithmic chain of command for critical resource approvals."
              icon={FileCheck}
            />
            <div className="grid gap-6">
              {[
                { title: 'Purchase Orders', desc: 'Financial commitment logic chains.', icon: DollarSign, color: 'text-emerald-500' },
                { title: 'Leave Requests', desc: 'Resource availability arbitration.', icon: Home, color: 'text-blue-500' },
                { title: 'Expense Claims', desc: 'Fiscal reimbursement verification.', icon: Sparkles, color: 'text-amber-500' },
              ].map((app, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ x: 10 }}
                  className="p-6 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-6 group cursor-pointer"
                >
                  <div className="p-4 bg-white dark:bg-slate-800 rounded-2xl shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                    <app.icon size={24} className={app.color + " group-hover:text-white transition-colors"} />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{app.title}</h3>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest italic">{app.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        );
      case 'localization':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="md:col-span-2">
              <SectionHeader
                title="Global Sync"
                description="Adapt the command interface for regional specificities and localized calendars."
                icon={Globe}
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 italic">Neural Linguistics</label>
              <select
                name="language"
                value={formData.language}
                onChange={handleInputChange}
                className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all dark:text-white group-hover:bg-white dark:group-hover:bg-slate-900 appearance-none cursor-pointer"
              >
                <option value="en-US">English (Standard)</option>
                <option value="en-GB">English (Oxford)</option>
                <option value="es-ES">Spanish (Castilian)</option>
                <option value="fr-FR">French (Metropolitan)</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2 italic">Solar Cycle Calibration</label>
              <select
                name="holidays"
                value={formData.holidays}
                onChange={handleInputChange}
                className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl px-6 py-4 text-sm font-bold focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none transition-all dark:text-white group-hover:bg-white dark:group-hover:bg-slate-900 appearance-none cursor-pointer"
              >
                <option value="US Holidays">US Orbital Log</option>
                <option value="UK Holidays">UK Royal Registry</option>
                <option value="ES Holidays">Spanish Fiesta Node</option>
              </select>
            </div>
          </div>
        );
      case 'ai':
        return (
          <div className="space-y-10">
            <SectionHeader
              title="AI Engines"
              description="Configure API keys for neural networks and generative AI integrations."
              icon={Sparkles}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="md:col-span-2">
                <InputField
                  label="OpenAI API Key"
                  type="password"
                  name="openAiKey"
                  value={formData.openAiKey}
                  onChange={handleInputChange}
                  placeholder="sk-..."
                  icon={Shield}
                />
              </div>
              <div className="md:col-span-2">
                <InputField
                  label="Anthropic API Key"
                  type="password"
                  name="anthropicKey"
                  value={formData.anthropicKey}
                  onChange={handleInputChange}
                  placeholder="sk-ant-..."
                  icon={Shield}
                />
              </div>
              <div className="md:col-span-2">
                <InputField
                  label="Gemini API Key"
                  type="password"
                  name="geminiKey"
                  value={formData.geminiKey}
                  onChange={handleInputChange}
                  placeholder="AIzaSy..."
                  icon={Sparkles}
                />
              </div>
            </div>
            <div className="p-8 border-2 border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
              <h3 className="text-sm font-black text-slate-900 dark:text-white mb-2 uppercase tracking-tight flex items-center gap-2">
                <Info size={16} className="text-indigo-500" /> API Key Security
              </h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 italic leading-relaxed">
                Your API keys are encrypted at rest using AES-256 before being stored in the central vault. They are only decrypted temporarily during inference requests.
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans relative overflow-hidden transition-colors duration-500">
      {/* Decorative Background Patterns */}
      <div className="absolute top-0 left-0 w-full h-[50vh] bg-gradient-to-b from-indigo-500/10 dark:from-indigo-600/10 to-transparent pointer-events-none z-0"></div>
      <div className="absolute -top-[10%] -right-[5%] w-[50%] h-[50%] rounded-full bg-blue-500/10 dark:bg-blue-600/5 blur-[120px] animate-pulse pointer-events-none z-0"></div>
      <div className="absolute bottom-[10%] -left-[5%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 dark:bg-indigo-600/5 blur-[100px] animate-pulse pointer-events-none z-0" style={{ animationDelay: '3s' }}></div>

      <main className="relative z-10 max-w-6xl mx-auto p-6 md:p-12 lg:p-20">
        {/* Header Navigation Dock */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/40 dark:bg-slate-900/40 backdrop-blur-3xl p-8 rounded-[3.5rem] shadow-2xl shadow-indigo-500/10 dark:shadow-none border border-white/50 dark:border-slate-800/50 mb-12 flex flex-col md:flex-row items-center justify-between gap-8 group"
        >
          <div className="flex items-center gap-6">
            <button className="p-4 bg-white dark:bg-slate-800 rounded-[2rem] shadow-lg border border-slate-100 dark:border-slate-700 hover:bg-slate-900 hover:text-white dark:hover:bg-white dark:hover:text-black transition-all group-hover:scale-105 duration-500 active:scale-95">
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter flex items-center gap-3">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-blue-600 dark:from-indigo-400 dark:to-blue-400 uppercase">
                  CENTRAL HUB
                </span>
                <div className="px-3 py-1 bg-indigo-600 text-[10px] text-white rounded-full uppercase tracking-widest animate-pulse font-black shadow-lg shadow-indigo-600/40">Syncing</div>
              </h1>
              <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mt-1 space-x-2">
                <span>Infrastructure Control Mesh</span>
                <span className="opacity-20">|</span>
                <span className="text-indigo-500">v4.0.2-Relay</span>
              </p>
            </div>
          </div>

          <nav className="p-2 bg-slate-900/5 dark:bg-slate-100/5 rounded-[2.5rem] flex flex-wrap justify-center gap-3">
            {navItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative p-4 rounded-full transition-all duration-500 group/nav ${isActive ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'text-slate-500 hover:bg-white dark:hover:bg-slate-800 hover:text-indigo-600 hover:shadow-lg'
                    }`}
                  title={item.label}
                >
                  <IconComponent className={`w-6 h-6 transition-transform duration-500 ${isActive ? 'scale-110' : 'group-hover/nav:scale-110'}`} />
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 bg-white/10 rounded-full blur-md animate-pulse"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </motion.div>

        {/* Content Canvas */}
        <div className="relative group/canvas">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-[4rem] blur opacity-[0.03] group-hover/canvas:opacity-[0.08] transition duration-1000"></div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -10 }}
            transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            className="relative bg-white/60 dark:bg-slate-900/60 backdrop-blur-3xl p-10 md:p-16 lg:p-20 rounded-[4rem] border border-white dark:border-slate-800 shadow-3xl shadow-indigo-500/5 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[100px] -mr-48 -mt-48 pointer-events-none"></div>

            {renderContent()}

            <div className="mt-20 pt-12 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Atomic Sync Ready</span>
              </div>
              <button
                type="submit"
                onClick={handleSave}
                disabled={isSaving}
                className="group relative flex items-center justify-center px-16 py-6 bg-slate-900 dark:bg-indigo-600 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-600 dark:hover:bg-indigo-700 hover:shadow-2xl hover:shadow-indigo-500/50 transition-all duration-500 active:scale-95 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
                {isSaving ? (
                  <Loader2 size={20} className="mr-3 animate-spin" />
                ) : (
                  <CheckCircle2 size={20} className="mr-3 text-emerald-400 group-hover:scale-110 transition-transform" />
                )}
                {isSaving ? 'Synchronizing...' : 'Commit Framework Shifts'}
              </button>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default MainSetting;
