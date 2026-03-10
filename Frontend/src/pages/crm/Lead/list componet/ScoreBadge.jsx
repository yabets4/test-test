import { Flame, TrendingUp, Snowflake } from "lucide-react";

function ScoreBadge({ score }) {
    // Determine category and styling based on score
    let category = "Cold";
    let bgColor = "bg-gradient-to-r from-slate-400 to-slate-500";
    let textColor = "text-white";
    let Icon = Snowflake;

    if (score >= 80) {
        category = "Hot";
        bgColor = "bg-gradient-to-r from-red-500 to-orange-500";
        Icon = Flame;
    } else if (score >= 50) {
        category = "Warm";
        bgColor = "bg-gradient-to-r from-amber-400 to-yellow-500";
        Icon = TrendingUp;
    }

    const baseStyle = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-lg";

    return (
        <span className={`${baseStyle} ${bgColor} ${textColor}`} title={`${category} Lead - Score: ${score}`}>
            <Icon size={12} className="animate-pulse" />
            <span className="font-mono">{score ?? 0}</span>
            <span className="text-[10px] opacity-90 font-extrabold tracking-wider">{category.toUpperCase()}</span>
        </span>
    );
}

export default ScoreBadge;