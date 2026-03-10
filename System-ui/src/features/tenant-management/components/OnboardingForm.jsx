import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronsRight, ChevronsLeft, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import Button from '../../../components/Button';
import AlertWindow from '../../../components/AlertWindow';

// Step components
import CompanyProfileStep from './steps/CompanyProfileStep';
import BusinessTypeStep from './steps/BusinessTypeStep';
import LocationSetupStep from './steps/LocationSetupStep';
import UserCreationStep from './steps/UserCreationStep';
import SubscriptionSelectionStep from './steps/SubscriptionSelectionStep';
import PaymentSetupStep from './steps/PaymentSetupStep';
import TermsAndConditionsStep from './steps/TermsAndConditionsStep';
import ProvisioningStep from './steps/ProvisioningStep';

// Hooks
import { usePricingTiers } from '../../../hooks/usePricingTiers';
import { useOnboardingForm } from '../../../hooks/useOnboardingForm';

const steps = [
  'Company Profile',
  'Business Type & Focus',
  'Location Setup',
  'Initial User Creation',
  'Subscription Selection',
  'Payment Setup',
  'Terms & Conditions',
  'Provisioning & Activation',
];

export default function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [numLocations, setNumLocations] = useState(1);
  const [alert, setAlert] = useState(null);
  const [isNextDisabled, setIsNextDisabled] = useState(false);

  const [formData, setFormData] = useState({
    companyName: '', legalName: '', regNumber: '', physicalAddress: '',
    companyLogo: null, tinDocument: null, businessLicense: null, tradeLicense: null,
    defaultCurrency: 'ETB',
    industry: 'Furniture Manufacturing', businessModel: 'Mixed',
    locations: [{ name: '', address: '', contact: '', operational_hours: '', lat: '', lon: '' }],
    ownerName: '', ownerEmail: '', ownerPhone: '', ownerPassword: '',
    subAdminName: '', subAdminEmail: '', subAdminPhone: '', subAdminPassword: '',
    pricingTier: 'Basic',
    billingContactName: '', billingEmail: '', billingAddress: '',
    paymentMethod: 'Bank Transfer', paymentDetails: '',
    agreedToTerms: false, agreedToPrivacy: false,
  });

  // ---------------- Hooks ----------------
  const { data: tiers = [], isLoading: loadingTiers, error: tiersError } = usePricingTiers();
  console.log(tiers);

  // Removed duplicate hook call

  // ---------------- Handlers ----------------
  const [companyId, setCompanyId] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false); // Add success state
  const navigate = useNavigate();

  // Handlers for inputs
  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value,
    }));
  };

  const handleLocationChange = (index, e) => {
    const { name, value } = e.target;
    const newLocations = [...formData.locations];
    newLocations[index][name] = value;
    setFormData((prev) => ({ ...prev, locations: newLocations }));
  };

  const handleNumLocationsChange = (e) => {
    const value = parseInt(e.target.value, 10);
    const newNum = isNaN(value) || value < 1 ? 1 : value;
    setNumLocations(newNum);
    setFormData((prev) => {
      const currentLocations = [...prev.locations];
      const newLocations = Array.from({ length: newNum }, (_, i) =>
        currentLocations[i] || { name: '', address: '', contact: '', operational_hours: '', lat: '', lon: '' }
      );
      return { ...prev, locations: newLocations };
    });
  };

  // State Machine Logic
  // Destructure hook methods
  const {
    startOnboarding, updateProfile, saveLocations,
    createUsers, selectPlan, initiatePayment, finalizeOnboarding,
    isSubmitting, error
  } = useOnboardingForm();

  const handleNext = async () => {
    setAlert(null);
    try {
      // Perform save based on CURRENT step (before moving to next)
      if (currentStep === 1) { // Company Profile
        // Start or Update
        if (!companyId) {
          if (!formData.companyName) throw new Error("Company Name is required");
          const res = await startOnboarding(formData.companyName);
          setCompanyId(res.company_id);
          // Also update profile details immediately (or can be done in Step 2 if split, but UI suggests Step 1 is Profile)
          // Step 1 component has inputs for legalName etc.
          await updateProfile({ companyId: res.company_id, formData });
        } else {
          await updateProfile({ companyId, formData });
        }
      }
      else if (currentStep === 2) { // Business Type
        // Assume part of profile update? Or separate? 
        // updateProfile accepts industry, business_model
        await updateProfile({ companyId, formData });
      }
      else if (currentStep === 3) { // Locations
        await saveLocations({ companyId, locations: formData.locations });
      }
      else if (currentStep === 4) { // Users
        const owner = {
          name: formData.ownerName, email: formData.ownerEmail,
          phone: formData.ownerPhone, password: formData.ownerPassword
        };
        const subAdmin = {
          name: formData.subAdminName, email: formData.subAdminEmail,
          phone: formData.subAdminPhone, password: formData.subAdminPassword
        };
        await createUsers({ companyId, owner, subAdmin });
      }
      else if (currentStep === 5) { // Subscription
        await selectPlan({ companyId, pricingTier: formData.pricingTier });
      }
      else if (currentStep === 6) { // Payment Setup
        // Just initiate to record intent. The actual external payment might happen later or we return data here.
        const paymentData = {
          billing_contact_name: formData.billingContactName,
          billing_email: formData.billingEmail,
          billing_address: formData.billingAddress,
          payment_method: formData.paymentMethod,
          pricing_tier_id: formData.pricingTier,
          // Add other details
          paymentProof: formData.paymentProof,
        };
        await initiatePayment({ companyId, paymentData });
      }
      else if (currentStep === 7) { // T&C
        // Just local validation
        if (!formData.agreedToTerms) throw new Error("You must agree to the terms.");
      }

      // Move Next
      setCurrentStep((prev) => Math.min(prev + 1, steps.length));
    } catch (err) {
      console.error(err);
      setAlert({ type: 'error', message: err.message || "Failed to save step." });
    }
  };

  const handleBack = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setAlert(null);

    try {
      if (!companyId) throw new Error("No company ID found. Please go back.");

      const result = await finalizeOnboarding(companyId);

      setIsSuccess(true);
      setAlert({
        type: 'success',
        message: `Onboarding completed successfully! Redirecting to login...`,
      });

      // Redirect after a short delay to let user see the success message
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      setAlert({
        type: 'error',
        message: err.message || 'Something went wrong during finalization.',
      });
    }
  };

  const handleCloseAlert = () => setAlert(null);

  // No changes to renderStep logic except using loading states potentially
  // ... rest of renderStep
  const renderStep = () => {
    const commonProps = { formData, handleChange };

    if (loadingTiers && currentStep === 5)
      return <div className="text-center text-slate-500 dark:text-slate-400 py-10 animate-pulse">Loading subscription tiers...</div>;
    if (tiersError && currentStep === 5)
      return <div className="text-center text-rose-600 dark:text-rose-400 py-10">Error loading tiers: {tiersError.message}</div>;

    switch (currentStep) {
      case 1: return <CompanyProfileStep {...commonProps} />;
      case 2: return <BusinessTypeStep {...commonProps} />;
      case 3:
        return (
          <LocationSetupStep
            {...commonProps}
            numLocations={numLocations}
            handleNumLocationsChange={handleNumLocationsChange}
            handleLocationChange={handleLocationChange}
          />
        );
      case 4: return <UserCreationStep {...commonProps} />;
      case 5: return <SubscriptionSelectionStep {...commonProps} tiers={tiers} />;
      case 6: return <PaymentSetupStep {...commonProps} />;
      case 7: return <TermsAndConditionsStep {...commonProps} setIsNextDisabled={setIsNextDisabled} />;
      case 8:
        // Pass companyId to provisioning step if needed to check status
        return <ProvisioningStep {...commonProps} isSubmitting={isSubmitting} handleSubmit={handleSubmit} />;
      default: return null;
    }
  };

  const progressPercentage = ((currentStep - 1) / (steps.length - 1)) * 100;

  return (
    <div className="flex flex-col items-center w-full min-h-screen py-12 px-4">
      {/* Header Section */}
      <div className="text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="inline-flex items-center space-x-2 mb-4 px-4 py-2 glass-panel rounded-full">
          <Sparkles size={16} className="text-indigo-600 dark:text-indigo-400" />
          <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">Premium Onboarding Experience</span>
        </div>
        <h2 className="text-5xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 dark:from-indigo-400 dark:via-purple-400 dark:to-violet-500 bg-clip-text text-transparent tracking-tight mb-3">
          Tenant Onboarding Wizard
        </h2>
        <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">Welcome to the streamlined tenant onboarding process</p>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-6xl glass-panel p-10 animate-in fade-in slide-in-from-bottom-4 duration-700 animation-delay-200">
        {/* Progress Section */}
        <div className="mb-10">
          <div className="flex items-center justify-between text-sm font-medium mb-4">
            <div className="flex items-center space-x-3">
              <span className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 text-white rounded-lg font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50">
                Step {currentStep}
              </span>
              <span className="text-slate-400 dark:text-slate-600">/</span>
              <span className="text-slate-600 dark:text-slate-400">{steps.length}</span>
            </div>
            <div className="flex items-center space-x-2 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 rounded-lg border border-indigo-200 dark:border-indigo-800">
              <CheckCircle2 size={16} className="text-indigo-600 dark:text-indigo-400" />
              <span className="text-indigo-700 dark:text-indigo-300 font-bold">{steps[currentStep - 1]}</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative w-full bg-slate-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 dark:from-indigo-500 dark:via-purple-500 dark:to-violet-600 rounded-full transition-all duration-700 ease-out shadow-lg shadow-indigo-300 dark:shadow-indigo-900/50"
              style={{ width: `${progressPercentage}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </div>
          </div>

          {/* Step Indicators */}
          <div className="flex justify-between mt-4">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center space-y-2">
                <div
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${index < currentStep
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-700 dark:from-indigo-400 dark:to-violet-500 shadow-lg shadow-indigo-300 dark:shadow-indigo-900/50'
                    : index === currentStep - 1
                      ? 'bg-indigo-600 dark:bg-indigo-400 scale-150 shadow-lg shadow-indigo-300 dark:shadow-indigo-900/50'
                      : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Alert */}
        {alert && (
          <div className="mb-8 animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertWindow type={alert.type} message={alert.message} onClose={handleCloseAlert} />
          </div>
        )}

        {/* Step Content */}
        <div className="animate-in fade-in slide-in-from-right-4 duration-500 key={currentStep}">
          {renderStep()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-10 pt-8 border-t border-slate-200 dark:border-slate-800">
          <Button
            onClick={handleBack}
            disabled={currentStep === 1}
            variant="secondary"
            icon={<ChevronsLeft size={20} />}
            className="px-6 py-3 font-bold"
          >
            Back
          </Button>

          {currentStep < steps.length ? (
            <Button
              onClick={handleNext}
              disabled={isNextDisabled}
              icon={<ChevronsRight size={20} />}
              className="px-6 py-3 font-bold"
            >
              Next Step
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-8 py-3 font-bold bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 dark:from-emerald-500 dark:to-teal-600"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <Loader2 size={18} className="mr-2 animate-spin" />
                  Finalizing Setup...
                </span>
              ) : (
                <span className="flex items-center">
                  <CheckCircle2 size={18} className="mr-2" />
                  Complete Onboarding
                </span>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
