import React, { useState, useContext } from 'react';
import { PortalContext } from './PortalProvider';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';
import {
    LayoutDashboard, Package, ReceiptText, MessageSquare, Star, Settings, LifeBuoy,
} from 'lucide-react';

import DashboardPage from './DashboardPage';
import OrdersPage from './OrdersPage';
import OrderDetailPage from './OrderDetailPage';
import InvoicesPaymentsPage from './InvoicesPaymentsPage';
import MessagesPage from './MessagesPage';
import LoyaltyRewardsPage from './LoyaltyRewardsPage';
import SettingsPage from './SettingsPage';
import HelpSupportPage from './HelpSupportPage';

const PortalLayout = () => {
    const { customerInfo, loading, error, selectedOrderIdForDetail, setSelectedOrderIdForDetail } = useContext(PortalContext);
    const [currentPage, setCurrentPage] = useState('dashboard'); // Default page

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900">
            <LoadingSpinner size="lg" />
            <p className="ml-3 text-lg text-gray-700 dark:text-gray-300">Loading portal data...</p>
        </div>
    );

    if (error) return (
        <div className="flex justify-center items-center h-screen text-red-600 dark:text-red-400 text-xl bg-gray-100 dark:bg-gray-900">
            Error: {error}
        </div>
    );

    const handleNavigationClick = (page) => {
        setCurrentPage(page);
        setSelectedOrderIdForDetail(null); // Reset order detail when navigating away from orders
    };

    const navItems = [
        { name: 'Dashboard', page: 'dashboard', icon: LayoutDashboard },
        { name: 'My Orders', page: 'orders', icon: Package },
        { name: 'Invoices & Payments', page: 'invoices', icon: ReceiptText },
        { name: 'Messages', page: 'messages', icon: MessageSquare },
        { name: 'Loyalty & Rewards', page: 'rewards', icon: Star },
        { name: 'Settings', page: 'settings', icon: Settings },
        { name: 'Help & Support', page: 'help', icon: LifeBuoy },
    ];

    const renderContent = () => {
        if (currentPage === 'orders' && selectedOrderIdForDetail) {
            return <OrderDetailPage orderId={selectedOrderIdForDetail} onBackToList={() => setSelectedOrderIdForDetail(null)} />;
        }
        switch (currentPage) {
            case 'dashboard': return <DashboardPage onNavigate={handleNavigationClick} />;
            case 'orders': return <OrdersPage onSelectOrder={setSelectedOrderIdForDetail} />;
            case 'invoices': return <InvoicesPaymentsPage />;
            case 'messages': return <MessagesPage />;
            case 'rewards': return <LoyaltyRewardsPage />;
            case 'settings': return <SettingsPage />;
            case 'help': return <HelpSupportPage />;
            default: return <DashboardPage onNavigate={handleNavigationClick} />; // Fallback
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
            {/* Sidebar Navigation */}
            <aside className="w-64 bg-white dark:bg-gray-800 shadow-lg p-6 flex flex-col justify-between">
                <div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-8">
                        ERP Customer Portal
                    </div>
                    <nav>
                        <ul>
                            {navItems.map((item) => (
                                <li key={item.name} className="mb-2">
                                    <button
                                        onClick={() => handleNavigationClick(item.page)}
                                        className={`flex items-center p-3 rounded-lg transition-colors duration-200 w-full text-left
                                            ${currentPage === item.page
                                                ? 'bg-blue-100 text-blue-700 font-semibold dark:bg-blue-900 dark:text-blue-100'
                                                : 'text-gray-600 hover:bg-gray-100 hover:text-blue-600 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-blue-400'
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5 mr-3" />
                                        {item.name}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                {/* User/Logout Section */}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                        {customerInfo.name}
                    </p>
                    <Button variant="secondary" className="w-full justify-start mt-2 text-red-600 dark:text-red-400" onClick={() => {
                        alert("Logged out (mock)");
                        // In a real app, clear auth tokens, redirect to login page
                        // For this example, we'll just alert.
                    }}>
                        Logout
                    </Button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-8 overflow-y-auto">
                {renderContent()}
            </main>
        </div>
    );
};

export default PortalLayout;
