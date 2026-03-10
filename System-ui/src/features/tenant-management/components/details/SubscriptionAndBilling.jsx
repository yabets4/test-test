import { Package, User, Mail, CreditCard, Banknote, Building2, Check } from 'lucide-react';
import { SectionCard } from './CommonComponents';

const InfoCard = ({ icon: Icon, title, value, subtitle, iconColor }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all duration-300 group">
    <div className={`p-3 rounded-xl ${iconColor} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
      <Icon className="h-5 w-5 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-0.5">{title}</h5>
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{value}</p>
      {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{subtitle}</p>}
    </div>
  </div>
);

const SubscriptionAndBilling = ({ subscription, paymentSetup }) => {
  const isCreditCard = paymentSetup.preferredPaymentMethod === 'Credit Card';
  const isBankTransfer = paymentSetup.preferredPaymentMethod === 'Bank Transfer';

  return (
    <div className="lg:col-span-2">
      <SectionCard title="Subscription & Billing">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Subscription Plan Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center">
              <Package className="h-5 w-5 mr-2 text-indigo-600 dark:text-indigo-400" />
              Your Plan
            </h3>
            <div className="glass-panel p-6 space-y-4 animate-in fade-in slide-in-from-left-2 duration-500">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-gradient-to-br from-indigo-600 to-violet-700 dark:from-indigo-500 dark:to-violet-600 rounded-xl shadow-lg">
                  <Package className="h-6 w-6 text-white" />
                </div>
                <h4 className="text-2xl font-black text-slate-900 dark:text-slate-100">{subscription.pricingTier}</h4>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <Check size={16} className="text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Features</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{subscription.includedFeatures.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Check size={16} className="text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Users</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">{subscription.limits.users}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Billing and Payment Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center">
              <CreditCard className="h-5 w-5 mr-2 text-emerald-600 dark:text-emerald-400" />
              Billing Information
            </h3>
            <div className="grid gap-4">
              <InfoCard
                icon={User}
                title="Billing Contact"
                value={paymentSetup.billingContactName}
                iconColor="bg-gradient-to-br from-blue-600 to-cyan-700 dark:from-blue-500 dark:to-cyan-600"
              />

              <InfoCard
                icon={Mail}
                title="Billing Email"
                value={paymentSetup.billingEmail}
                iconColor="bg-gradient-to-br from-purple-600 to-pink-700 dark:from-purple-500 dark:to-pink-600"
              />

              <InfoCard
                icon={isCreditCard ? CreditCard : isBankTransfer ? Banknote : Building2}
                title="Payment Method"
                value={paymentSetup.preferredPaymentMethod}
                subtitle={paymentSetup.paymentDetails}
                iconColor="bg-gradient-to-br from-emerald-600 to-teal-700 dark:from-emerald-500 dark:to-teal-600"
              />
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default SubscriptionAndBilling;