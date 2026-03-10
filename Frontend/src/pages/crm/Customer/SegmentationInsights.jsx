import React from "react";
import {
  Gauge,
  Users,
  Activity,
  Smile,
  Frown,
  Meh,
  TrendingUp,
  TrendingDown,
  Lightbulb,
} from "lucide-react";
import Card, { CardContent } from "../../../components/ui/Card";

export default function SegmentationInsights({ customer }) {
  const InsightCard = ({ title, value, icon: Icon, colorClass, description }) => (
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

  let sentimentIcon = Smile;
  let sentimentColor = "bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900/20";
  if (customer.sentiment?.toLowerCase().includes("negative")) {
    sentimentIcon = Frown;
    sentimentColor = "bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/20";
  } else if (customer.sentiment?.toLowerCase().includes("neutral")) {
    sentimentIcon = Meh;
    sentimentColor = "bg-amber-50/50 dark:bg-amber-900/10 border-amber-100 dark:border-amber-900/20";
  }

  let activityIcon = Activity;
  let activityColor = "bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/20";
  if (customer.activity?.toLowerCase().includes("inactive")) {
    activityIcon = TrendingDown;
    activityColor = "bg-zinc-100 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700";
  } else if (customer.activity?.toLowerCase().includes("active")) {
    activityIcon = TrendingUp;
    activityColor = "bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/20";
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/10">
          <Lightbulb className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Strategic Insights
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <InsightCard
          title="Lead Score"
          value={customer.leadScore || 'N/A'}
          icon={Gauge}
          description="Growth Potential"
        />
        <InsightCard
          title="Classification"
          value={customer.customer_type || 'N/A'}
          icon={Users}
          description="Segment Category"
        />
        <InsightCard
          title="Engagement"
          value={customer.activity || 'N/A'}
          icon={activityIcon}
          colorClass={activityColor}
          description="Current Activity"
        />
        <InsightCard
          title="Sentiment"
          value={customer.sentiment || 'N/A'}
          icon={sentimentIcon}
          colorClass={sentimentColor}
          description="Customer Health"
        />
      </div>
    </div>
  );
}
