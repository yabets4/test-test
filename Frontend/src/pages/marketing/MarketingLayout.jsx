import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Megaphone,
    Users,
    Zap,
    Share2,
    Ticket,
    FileText
} from 'lucide-react';

const MarketingLayout = () => {
    return (
        <div className="flex flex-col h-full bg-slate-950 text-white">
            <div className="flex-1 overflow-auto p-6">
                <Outlet />
            </div>
        </div>
    );
};

export default MarketingLayout;
