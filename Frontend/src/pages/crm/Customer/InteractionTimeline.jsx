import React from "react";
import {
  Mail,
  PhoneCall,
  CalendarClock,
  ShoppingCart,
  MessageSquare,
  Clock,
  History,
} from "lucide-react";

export default function InteractionTimeline({ interactions }) {
  const typeIcons = {
    email: { icon: Mail, color: "text-blue-600 dark:text-blue-400", bg: "bg-blue-50 dark:bg-blue-500/10" },
    call: { icon: PhoneCall, color: "text-green-600 dark:text-green-400", bg: "bg-green-50 dark:bg-green-500/10" },
    meeting: { icon: CalendarClock, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-500/10" },
    order: { icon: ShoppingCart, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-500/10" },
    chat: { icon: MessageSquare, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
    default: { icon: Clock, color: "text-zinc-600 dark:text-zinc-400", bg: "bg-zinc-50 dark:bg-zinc-500/10" },
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
          <History className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Activity Timeline
        </h2>
      </div>

      <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-zinc-100 dark:before:bg-zinc-800">
        {interactions.length === 0 ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 italic">No activity history recorded yet.</p>
        ) : (
          interactions
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .map((item, i) => {
              const { icon: Icon, color, bg } = typeIcons[item.type] || typeIcons.default;
              const formattedDate = new Date(item.date).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <div key={i} className="relative">
                  <div className={`absolute -left-[31px] top-1 w-6 h-6 rounded-lg ${bg} border-2 border-white dark:border-zinc-950 flex items-center justify-center z-10`}>
                    <Icon className={`w-3 h-3 ${color}`} />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.detail}
                    </p>
                    <time className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap">
                      <Clock className="w-3 h-3" />
                      {formattedDate}
                    </time>
                  </div>
                </div>
              );
            })
        )}
      </div>
    </div>
  );
}
