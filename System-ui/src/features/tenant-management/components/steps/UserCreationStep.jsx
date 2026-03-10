import React from 'react';
import Input from '../../../../components/Input';
import { User, Mail, Phone, Lock, UserCog, Shield } from 'lucide-react';

export default function UserCreationStep({ formData, handleChange }) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-1.5 bg-emerald-100 dark:bg-emerald-950/50 rounded-full mb-4">
          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Step 4 of 8</span>
        </div>
        <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100">Initial User Creation</h3>
        <p className="mt-3 text-slate-600 dark:text-slate-400 font-medium">
          Create the primary Owner and a Sub-Admin for the account
        </p>
      </div>

      {/* --- Owner Section --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-950/50 dark:to-purple-950/50 rounded-xl">
            <Shield size={24} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Primary Owner</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">Full administrative access</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Full Name" id="ownerName" name="ownerName" value={formData.ownerName} onChange={handleChange} placeholder="Full name of the owner" icon={<User size={20} />} />
          <Input label="Email" id="ownerEmail" name="ownerEmail" type="email" value={formData.ownerEmail} onChange={handleChange} placeholder="Email address for login" icon={<Mail size={20} />} />
          <Input label="Phone" id="ownerPhone" name="ownerPhone" type="tel" value={formData.ownerPhone} onChange={handleChange} placeholder="Phone number" icon={<Phone size={20} />} />
          <Input label="Initial Password" id="ownerPassword" name="ownerPassword" type="password" value={formData.ownerPassword} onChange={handleChange} placeholder="Initial password for this user" icon={<Lock size={20} />} />
        </div>
      </div>

      {/* --- Sub-Admin Section --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 animation-delay-100">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-950/50 dark:to-cyan-950/50 rounded-xl">
            <UserCog size={24} className="text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Sub-Admin</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400">Secondary administrative user</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Full Name" id="subAdminName" name="subAdminName" value={formData.subAdminName} onChange={handleChange} placeholder="Full name of the sub-admin" icon={<User size={20} />} />
          <Input label="Email" id="subAdminEmail" name="subAdminEmail" type="email" value={formData.subAdminEmail} onChange={handleChange} placeholder="Email address for login" icon={<Mail size={20} />} />
          <Input label="Phone" id="subAdminPhone" name="subAdminPhone" type="tel" value={formData.subAdminPhone} onChange={handleChange} placeholder="Phone number" icon={<Phone size={20} />} />
          <Input label="Initial Password" id="subAdminPassword" name="subAdminPassword" type="password" value={formData.subAdminPassword} onChange={handleChange} placeholder="Initial password for this user" icon={<Lock size={20} />} />
        </div>
      </div>
    </div>
  );
}