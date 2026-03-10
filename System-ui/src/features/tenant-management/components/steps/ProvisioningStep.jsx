import React from 'react';
import Button from '../../../../components/Button';
import { Rocket, CheckCircle, Loader2, Sparkles } from 'lucide-react';

export default function ProvisioningStep({ isSubmitting, handleSubmit }) {
  return (
    <div className="flex flex-col items-center justify-center text-center space-y-10 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 dark:from-emerald-600 dark:to-teal-600 rounded-full blur-2xl opacity-20 animate-pulse"></div>
        <div className="relative p-8 rounded-3xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-950/50 dark:to-teal-950/50 shadow-2xl shadow-emerald-200 dark:shadow-emerald-900/50">
          <Rocket size={64} className="text-emerald-600 dark:text-emerald-400" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="inline-flex items-center px-4 py-1.5 bg-emerald-100 dark:bg-emerald-950/50 rounded-full mb-2">
          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">Final Step 8 of 8</span>
        </div>
        <h3 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-500 bg-clip-text text-transparent tracking-tight">
          Provisioning & Activation
        </h3>
        <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">
          You're all set! Click the button below to finalize your account setup and launch your platform.
        </p>
      </div>

      <div className="glass-panel p-8 w-full space-y-6">
        <div className="flex items-center justify-between py-3 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Company Profile</span>
          <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex items-center justify-between py-3 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Business Configuration</span>
          <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex items-center justify-between py-3 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">User Accounts</span>
          <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="flex items-center justify-between py-3 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Subscription & Billing</span>
          <CheckCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
        </div>
      </div>

      <div className="pt-4 w-full">
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full px-10 py-4 text-lg font-black bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 dark:from-emerald-500 dark:to-teal-600 shadow-2xl shadow-emerald-300 dark:shadow-emerald-900/50 hover:scale-105 transition-transform"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center">
              <Loader2 size={24} className="mr-3 animate-spin" />
              Provisioning Your Platform...
            </span>
          ) : (
            <span className="flex items-center justify-center">
              <Sparkles size={24} className="mr-3" />
              Finalize & Activate Now
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}