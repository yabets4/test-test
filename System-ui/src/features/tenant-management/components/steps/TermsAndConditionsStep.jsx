import React from 'react';
import { Check, Book, Shield } from 'lucide-react';

export default function TermsAndConditionsStep({ formData, handleChange, handleNext, setIsNextDisabled }) {
  React.useEffect(() => {
    // Disable 'Next' button if both checkboxes are not checked
    const isDisabled = !formData.agreedToTerms || !formData.agreedToPrivacy;
    setIsNextDisabled(isDisabled);
  }, [formData.agreedToTerms, formData.agreedToPrivacy, setIsNextDisabled]);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-4xl mx-auto">
      <div className="text-center">
        <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">7. Legal Compliance</h3>
        <p className="mt-2 text-lg text-gray-500">Please review and accept our platform agreements.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* --- Terms of Service --- */}
        <div className="flex flex-col h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-indigo-600">
              <Book size={20} />
              <h4 className="font-bold text-gray-900">ERP Terms of Service</h4>
            </div>
            {formData.agreedToTerms && <Check className="text-emerald-500" size={20} />}
          </div>
          <div className="p-6 flex-1 overflow-y-auto max-h-64 text-sm text-gray-600 leading-relaxed bg-white custom-scrollbar">
            <p className="mb-4 font-bold text-gray-800">1. ERP License Grant</p>
            <p className="mb-4">Subject to these terms, we grant you a non-exclusive, non-transferable license to use the ERP system for your business operations. This includes access to module-specific features as defined in your chosen subscription level.</p>
            <p className="mb-4 font-bold text-gray-800">2. Data Ownership</p>
            <p className="mb-4">You retain all rights, title, and interest in your business data. We process this data solely to provide services and improve system performance.</p>
            <p className="mb-4 font-bold text-gray-800">3. System Availability</p>
            <p className="mb-4">We aim for 99.9% uptime. Scheduled maintenance will be communicated 24 hours in advance. No liability is assumed for downtime caused by upstream infrastructure providers.</p>
            <p className="mb-4 font-bold text-gray-800">4. Account Responsibility</p>
<p className="mb-4">
You are responsible for maintaining the confidentiality of your login credentials and all activities conducted under your account.
Any unauthorized use must be reported immediately. We are not liable for losses caused by compromised credentials.
</p>

<p className="mb-4 font-bold text-gray-800">5. Acceptable Use Policy</p>
<p className="mb-4">
You agree not to misuse the platform, including but not limited to reverse engineering, scraping, probing for vulnerabilities,
or attempting to access other tenants’ data. Abuse results in immediate suspension or termination.
</p>

<p className="mb-4 font-bold text-gray-800">6. Subscription, Billing & Expiry</p>
<p className="mb-4">
Access to paid modules is time-bound based on your subscription plan. Failure to renew may result in restricted access,
read-only mode, or data archival after the grace period.
</p>

<p className="mb-4 font-bold text-gray-800">7. Data Retention & Deletion</p>
<p className="mb-4">
Upon account termination, your data will be retained for a limited recovery window, after which it will be permanently deleted
from active systems and backups according to our retention policy.
</p>

<p className="mb-4 font-bold text-gray-800">8. Limitation of Liability</p>
<p className="mb-4">
The platform is provided “as is.” We are not liable for indirect, incidental, or consequential damages including lost profits,
business interruption, or data loss beyond the scope of paid services.
</p>

<p className="mb-4 font-bold text-gray-800">9. Changes to Terms</p>
<p className="mb-4">
We may update these terms to reflect legal, technical, or operational changes. Continued use of the platform constitutes acceptance
of the revised terms.
</p>

          
          </div>
          <div className="p-4 bg-gray-50 border-t border-gray-100">
            <label className="flex items-center space-x-3 cursor-pointer group">
              <input
                type="checkbox"
                name="agreedToTerms"
                checked={formData.agreedToTerms}
                onChange={handleChange}
                className="w-5 h-5 rounded text-indigo-600 border-gray-300 focus:ring-indigo-500 transition-all cursor-pointer"
              />
              <span className={`text-sm font-bold transition-colors ${formData.agreedToTerms ? 'text-indigo-600' : 'text-gray-500 group-hover:text-gray-700'}`}>
                I accept the ERP Terms of Service
              </span>
            </label>
          </div>
        </div>

        {/* --- Privacy Policy --- */}
        <div className="flex flex-col h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all hover:shadow-md">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-emerald-600">
              <Shield size={20} />
              <h4 className="font-bold text-gray-900">Privacy & Security Policy</h4>
            </div>
            {formData.agreedToPrivacy && <Check className="text-emerald-500" size={20} />}
          </div>
          <div className="p-6 flex-1 overflow-y-auto max-h-64 text-sm text-gray-600 leading-relaxed bg-white custom-scrollbar">
            <p className="mb-4 font-bold text-gray-800">1. Information Collection</p>
            <p className="mb-4">We collect minimal identifiable information required for authentication and billing. This includes name, email, and business registration details.</p>
            <p className="mb-4 font-bold text-gray-800">2. Multi-Tenant Isolation</p>
            <p className="mb-4">Our architecture strictly isolates tenant data at the logical level. Your data is restricted through cryptographic identifiers and row-level security policies.</p>
            <p className="mb-4 font-bold text-gray-800">3. External Sharing</p>
            <p className="mb-4">We do not sell, trade, or share your business analytics or customer lists with third parties. Billing data is shared only with authorized payment processors.</p>
            <p className="mb-4 font-bold text-gray-800">4. Authentication & Session Security</p>
            <p className="mb-4">
            Authentication tokens are secured using HttpOnly cookies and secure transport mechanisms.
            Session activity may be logged to detect abnormal behavior and prevent account compromise.
            </p>

            <p className="mb-4 font-bold text-gray-800">5. Monitoring & Threat Detection</p>
            <p className="mb-4">
            We actively monitor for suspicious activity such as brute-force attempts, abnormal API usage,
            and unauthorized access patterns. Detected threats may trigger automated mitigation actions.
            </p>

            <p className="mb-4 font-bold text-gray-800">6. Encryption Standards</p>
            <p className="mb-4">
            Sensitive data is encrypted in transit using TLS and encrypted at rest using industry-standard algorithms.
            Access to production data is strictly limited and audited.
            </p>

            <p className="mb-4 font-bold text-gray-800">7. Data Access Controls</p>
            <p className="mb-4">
            Access to data is governed by role-based access control (RBAC).
            Users may only access data and features explicitly permitted by their assigned role.
            </p>

            <p className="mb-4 font-bold text-gray-800">8. Incident Response</p>
            <p className="mb-4">
            In the event of a confirmed data breach affecting your tenant, you will be notified in accordance
            with applicable laws and provided with relevant mitigation details.
            </p>

            <p className="mb-4 font-bold text-gray-800">9. Compliance & Jurisdiction</p>
            <p className="mb-4">
            We follow generally accepted security practices and applicable data protection regulations.
            Data may be processed in secure data centers across multiple jurisdictions.
            </p>

          </div>
          <div className="p-4 bg-gray-50 border-t border-gray-100">
            <label className="flex items-center space-x-3 cursor-pointer group">
              <input
                type="checkbox"
                name="agreedToPrivacy"
                checked={formData.agreedToPrivacy}
                onChange={handleChange}
                className="w-5 h-5 rounded text-emerald-600 border-gray-300 focus:ring-emerald-500 transition-all cursor-pointer"
              />
              <span className={`text-sm font-bold transition-colors ${formData.agreedToPrivacy ? 'text-emerald-600' : 'text-gray-500 group-hover:text-gray-700'}`}>
                I agree to the Privacy Policy
              </span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}