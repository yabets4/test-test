// src/features/tenant-management/pages/OnboardingWizardPage.jsx

import React from 'react';
import OnboardingForm from '../components/OnboardingForm';

/**
 * The main page component for the tenant onboarding wizard.
 * It acts as a container for the multi-step onboarding form.
 */
export default function OnboardingWizardPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-indigo-400/10 to-purple-400/10 dark:from-indigo-600/5 dark:to-purple-600/5 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-tr from-violet-400/10 to-fuchsia-400/10 dark:from-violet-600/5 dark:to-fuchsia-600/5 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-cyan-400/5 to-blue-400/5 dark:from-cyan-600/3 dark:to-blue-600/3 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl">
        <OnboardingForm />
      </div>
    </div>
  );
}
