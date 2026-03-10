import { Building2, FileText, MapPin, DollarSign, Upload, Check } from 'lucide-react';
import Input from '../../../../components/Input';

// A custom component for file uploads with better UI
const FileUploader = ({ label, id, name, onChange, selectedFile, icon }) => {
  return (
    <div className="space-y-2 w-full">
      <label htmlFor={id} className="block text-sm font-bold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="mt-1 flex justify-center px-6 pt-6 pb-6 border-2 border-slate-300 dark:border-slate-700 border-dashed rounded-xl cursor-pointer hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30">
        <label htmlFor={id} className="text-center w-full cursor-pointer">
          <div className="space-y-2">
            <div className="mx-auto h-12 w-12 text-slate-400 dark:text-slate-600 flex items-center justify-center">
              {icon}
            </div>
            <div className="flex text-sm text-slate-600 dark:text-slate-400 justify-center">
              {selectedFile ? (
                <p className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300">
                  {selectedFile.name}
                </p>
              ) : (
                <p className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300">
                  Click to upload
                </p>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              PNG, JPG, PDF up to 10MB
            </p>
          </div>
          <input id={id} name={name} type="file" className="sr-only" onChange={onChange} />
        </label>
      </div>
      {selectedFile && (
        <div className="flex items-center text-sm text-slate-600 dark:text-slate-400 mt-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg border border-emerald-200 dark:border-emerald-800">
          <Check size={16} className="text-emerald-600 dark:text-emerald-400 mr-2 flex-shrink-0" />
          <span className="truncate font-medium">{selectedFile.name}</span>
        </div>
      )}
    </div>
  );
};

// Main component
export default function CompanyProfileStep({ formData, handleChange }) {
  return (
    <div className="w-full space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-1.5 bg-indigo-100 dark:bg-indigo-950/50 rounded-full mb-4">
          <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">Step 1 of 8</span>
        </div>
        <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100">Company Profile</h3>
        <p className="mt-3 text-slate-600 dark:text-slate-400 font-medium">Provide the basic details and required documents for the company</p>
      </div>

      {/* --- Company Information --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg">
            <Building2 size={24} />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Company Information</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Company Name" id="companyName" name="companyName" value={formData.companyName} onChange={handleChange} placeholder="Enter company's display name" icon={<Building2 size={20} />} />
          <Input label="Legal Name" id="legalName" name="legalName" value={formData.legalName} onChange={handleChange} placeholder="Enter company's legal name" icon={<Building2 size={20} />} />
          <Input label="Business Registration Number" id="regNumber" name="regNumber" value={formData.regNumber} onChange={handleChange} placeholder="Enter registration number" icon={<FileText size={20} />} />
          <Input label="Physical Address" id="physicalAddress" name="physicalAddress" value={formData.physicalAddress} onChange={handleChange} placeholder="Full physical address" icon={<MapPin size={20} />} />
          <Input label="Default Currency" id="defaultCurrency" name="defaultCurrency" value={formData.defaultCurrency} onChange={handleChange} placeholder="e.g., ETB" icon={<DollarSign size={20} />} disabled />
        </div>
      </div>

      {/* --- Required Documents --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 animation-delay-100">
        <div className="flex items-center space-x-3 text-indigo-600 dark:text-indigo-400">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg">
            <FileText size={24} />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Required Documents</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FileUploader label="Company Logo" id="companyLogo" name="companyLogo" onChange={handleChange} selectedFile={formData.companyLogo} icon={<Upload size={28} />} />
          <FileUploader label="TIN Number Document" id="tinDocument" name="tinDocument" onChange={handleChange} selectedFile={formData.tinDocument} icon={<Upload size={28} />} />
          <FileUploader label="Business License" id="businessLicense" name="businessLicense" onChange={handleChange} selectedFile={formData.businessLicense} icon={<Upload size={28} />} />
          <FileUploader label="Trade License" id="tradeLicense" name="tradeLicense" onChange={handleChange} selectedFile={formData.tradeLicense} icon={<Upload size={28} />} />
        </div>
      </div>
    </div>
  );
}