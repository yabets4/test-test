import React, { useState } from 'react';
import { User, Mail, MapPin, CreditCard, Banknote, Smartphone, Check } from 'lucide-react';
import Input from '../../../../components/Input';
import { usePricingTiers } from '../../../../hooks/usePricingTiers';

// A modern card for payment method selection
const PaymentCard = ({ name, icon, isSelected, onClick }) => (
  <div
    onClick={onClick}
    className={`
`}
  >
    <div className="flex items-center space-x-4">
      <div className={`p - 3 rounded - xl ${isSelected ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'} `}>
        {icon}
      </div>
      <span className="font-bold text-slate-900 dark:text-slate-100">{name}</span>
    </div>
    {isSelected && <Check className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />}
  </div>
);

export default function PaymentSetupStep({ formData, handleChange }) {
  const { data: tiers } = usePricingTiers();

  const handlePaymentMethodClick = (method) => {
    handleChange({
      target: { name: 'paymentMethod', value: method }
    });
  };

  const getPaymentDetailsPlaceholder = (method) => {
    switch (method) {
      case 'Bank Transfer': return 'Enter account name and number';
      case 'Card': return 'Enter card number and expiry date';
      case 'Telebirr': return 'Enter Telebirr phone number';
      default: return 'e.g., Account number, card details';
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center px-4 py-1.5 bg-cyan-100 dark:bg-cyan-950/50 rounded-full mb-4">
          <span className="text-sm font-bold text-cyan-700 dark:text-cyan-300">Step 6 of 8</span>
        </div>
        <h3 className="text-3xl font-black text-slate-900 dark:text-slate-100">Payment Setup</h3>
        <p className="mt-3 text-slate-600 dark:text-slate-400 font-medium">Provide the billing and payment information</p>
      </div>

      {/* --- Billing Information Section --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/50 rounded-lg">
            <MapPin size={24} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Billing Information</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input label="Billing Contact Name" id="billingContactName" name="billingContactName" value={formData.billingContactName} onChange={handleChange} placeholder="Full name of billing contact" icon={<User size={20} />} />
          <Input label="Billing Email" id="billingEmail" name="billingEmail" type="email" value={formData.billingEmail} onChange={handleChange} placeholder="Billing email address" icon={<Mail size={20} />} />
          <div className="md:col-span-2">
            <Input label="Billing Address" id="billingAddress" name="billingAddress" value={formData.billingAddress} onChange={handleChange} placeholder="Full billing address" icon={<MapPin size={20} />} />
          </div>
        </div>
      </div>

      {/* --- Payment Method Section --- */}
      <div className="glass-panel p-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 animation-delay-100">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-950/50 rounded-lg">
            <CreditCard size={24} className="text-emerald-600 dark:text-emerald-400" />
          </div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-slate-100">Payment Method</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <PaymentCard
            name="Telebirr"
            icon={<Smartphone size={24} />}
            isSelected={formData.paymentMethod === 'Telebirr'}
            onClick={() => handlePaymentMethodClick('Telebirr')}
          />
          <PaymentCard
            name="Bank Transfer"
            icon={<Banknote size={24} />}
            isSelected={formData.paymentMethod === 'Bank Transfer'}
            onClick={() => handlePaymentMethodClick('Bank Transfer')}
          />
        </div>

        {/* Bank Transfer Evidence Upload */}
        {formData.paymentMethod === 'Bank Transfer' && (
          <div className="animate-in fade-in zoom-in duration-300">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Upload Payment Proof (Screenshot/Receipt)
            </label>
            <input
              type="file"
              name="paymentProof"
              accept="image/*,.pdf"
              onChange={handleChange}
              className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-indigo-50 file:text-indigo-700
                        hover:file:bg-indigo-100
                        dark:file:bg-indigo-900/50 dark:file:text-indigo-400
                    "
            />
          </div>
        )}

        {/* Additional Details Input */}
        <Input
          label="Payment Details / Account Info"
          id="paymentDetails"
          name="paymentDetails"
          value={formData.paymentDetails}
          onChange={handleChange}
          placeholder={getPaymentDetailsPlaceholder(formData.paymentMethod)}
          icon={<CreditCard size={20} />}
        />

        <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded text-sm text-slate-600 dark:text-slate-400">
          Payment will be initiated after you complete the onboarding process.
        </div>
      </div>
    </div>
  );
}
