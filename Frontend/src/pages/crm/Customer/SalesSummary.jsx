import React from "react";
import {
  ShoppingBag,
  TrendingUp,
  CalendarCheck,
  AlertCircle,
  Clock,
  DollarSign,
} from "lucide-react";
import Card, { CardContent } from "../../../components/ui/Card";

export default function SalesSummary({ customer }) {
  const formatETB = (amt) => {
    if (amt == null) return "N/A";
    return `ETB ${parseFloat(amt).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const MetricCard = ({ title, value, icon: Icon, colorClass, description }) => (
    <Card className={`border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all duration-300 hover:scale-[1.02] ${colorClass}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800">
            <Icon className="w-5 h-5 text-zinc-500 dark:text-zinc-400" />
          </div>
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{title}</span>
        </div>
        <div className="space-y-1">
          <p className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{value}</p>
          {description && <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium uppercase tracking-wider">{description}</p>}
        </div>
      </CardContent>
    </Card>
  );

  const ar60DaysAmount = customer.arAging?.["31-60 days"] || 0;
  const ar90PlusAmount = customer.arAging?.["90+ days"] || 0;
  const totalOverdue = ar60DaysAmount + ar90PlusAmount;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-green-50 dark:bg-green-500/10">
          <DollarSign className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Performance Summary
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Orders"
          value={customer.totalOrders?.toLocaleString() || '0'}
          icon={ShoppingBag}
          description="Lifetime Transactions"
        />
        <MetricCard
          title="Revenue"
          value={formatETB(customer.totalRevenue)}
          icon={TrendingUp}
          description="Gross Billing"
        />
        <MetricCard
          title="Last Active"
          value={customer.lastPayment || 'N/A'}
          icon={CalendarCheck}
          description="Recent Payment"
        />
        <MetricCard
          title="Overdue"
          value={formatETB(totalOverdue)}
          icon={totalOverdue > 0 ? AlertCircle : Clock}
          colorClass={totalOverdue > 0 ? "bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20" : ""}
          description={totalOverdue > 0 ? "Requires Attention" : "Clear Records"}
        />
      </div>
    </div>
  );
}
