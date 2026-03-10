import { useMemo, useContext } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Wallet, MessageSquare, HeartHandshake, Package, Eye, Edit } from 'lucide-react';
import { PortalContext } from './PortalProvider';

// The DashboardPage component with responsiveness and dark mode added
const DashboardPage = ({ onNavigate, onShowAlert }) => {
    const { customerInfo, orders, invoices, messages, loading } = useContext(PortalContext);

    // Filter and slice data using useMemo for performance
    const recentOrders = useMemo(() => (orders || []).slice(0, 3), [orders]);
    const pendingInvoices = useMemo(() => (invoices || []).filter(inv => inv.status === 'Pending'), [invoices]);
    const unreadMessagesCount = useMemo(() => (messages || []).filter(msg => !msg.read).length, [messages]);

    if (loading || !customerInfo) {
        return (
            <div className="text-center p-6 text-gray-600 dark:text-gray-400">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-gray-50 mb-6 transition-colors duration-300">
                Welcome, {customerInfo.name}!
            </h1>

            {/* Responsive grid for the main action cards: 1 column on mobile, 2 on medium, 3 on large */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {/* Pending Actions Card */}
                <Card className="p-6 bg-blue-50 dark:bg-blue-950 border-l-4 border-blue-500 dark:border-blue-700">
                    <h3 className="text-xl font-semibold text-blue-700 dark:text-blue-200 mb-2 transition-colors duration-300">
                        Pending Actions
                    </h3>
                    <p className="text-3xl font-bold text-blue-900 dark:text-blue-100 transition-colors duration-300">
                        {pendingInvoices.length} Payments, {unreadMessagesCount} Messages
                    </p>
                    {/* Responsive button group: stacked on mobile, side-by-side on larger screens */}
                    <div className="mt-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        {pendingInvoices.length > 0 && (
                            <Button size="sm" onClick={() => onNavigate('invoices')} variant="primary">
                                <Wallet className="w-4 h-4 mr-2" /> Make Payments
                            </Button>
                        )}
                        {unreadMessagesCount > 0 && (
                            <Button size="sm" onClick={() => onNavigate('messages')} variant="secondary">
                                <MessageSquare className="w-4 h-4 mr-2" /> View Messages
                            </Button>
                        )}
                    </div>
                </Card>
                
                {/* Loyalty Points Card */}
                <Card className="p-6 bg-green-50 dark:bg-green-950 border-l-4 border-green-500 dark:border-green-700">
                    <h3 className="text-xl font-semibold text-green-700 dark:text-green-200 mb-2 transition-colors duration-300">
                        Loyalty Points
                    </h3>
                    <p className="text-4xl font-bold text-green-900 dark:text-green-100 transition-colors duration-300">
                        {customerInfo.loyaltyPoints}
                    </p>
                    <Button className="mt-4" onClick={() => onNavigate('rewards')} variant="success">
                        <HeartHandshake className="w-5 h-5 mr-2" /> Redeem Rewards
                    </Button>
                </Card>
                
                {/* Quick Actions Card */}
                <Card className="p-6 bg-purple-50 dark:bg-purple-950 border-l-4 border-purple-500 dark:border-purple-700">
                    <h3 className="text-xl font-semibold text-purple-700 dark:text-purple-200 mb-2 transition-colors duration-300">
                        Quick Actions
                    </h3>
                    <div className="flex flex-col space-y-3 mt-4">
                        {/* Note: Replaced alert() with a new onShowAlert prop to handle messages without blocking */}
                        <Button onClick={() => onShowAlert('Navigate to new order form (not implemented)')} variant="primary">
                            <Package className="w-5 h-5 mr-2" /> Place New Order
                        </Button>
                        <Button onClick={() => onNavigate('orders')} variant="secondary">
                            <Package className="w-5 h-5 mr-2" /> Track Orders
                        </Button>
                    </div>
                </Card>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4 transition-colors duration-300">
                Your Recent Orders
            </h2>
            {recentOrders.length === 0 ? (
                <Card className="p-6 text-center text-gray-500 dark:text-gray-400">
                    No recent orders found.
                    <Button onClick={() => onShowAlert('Start new order form (not implemented)')} className="mt-4 sm:ml-4" variant="primary">
                        Start New Order
                    </Button>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recentOrders.map(order => (
                        <Card key={order.id} className="p-5 flex flex-col justify-between h-full">
                            <div>
                                <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-300 transition-colors duration-300">
                                    {order.name}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 transition-colors duration-300">ID: {order.id}</p>
                                <p className="text-md font-medium mt-2 text-gray-800 dark:text-gray-200 transition-colors duration-300">
                                    Status: <span className={`font-semibold ${order.status === 'Shipped' || order.status === 'Delivered' ? 'text-green-600' : 'text-yellow-600 dark:text-yellow-400'}`}>{order.status}</span>
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-300">Est. Delivery: {order.estimatedDelivery}</p>
                            </div>
                            {/* Responsive button group */}
                            <div className="mt-4 flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                                <Button size="sm" variant="info" onClick={() => onNavigate('orders', order.id)}>
                                    <Eye className="w-4 h-4 mr-1" /> View Details
                                </Button>
                                <Button size="sm" variant="secondary" onClick={() => onShowAlert('Request change for ' + order.id)}>
                                    <Edit className="w-4 h-4 mr-1" /> Request Change
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DashboardPage;
