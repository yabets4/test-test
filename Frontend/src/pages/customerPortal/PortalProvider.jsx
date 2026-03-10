import React, { useState, useEffect, createContext } from 'react';

// --- Mock Data (Replace with API calls in a real app) ---
const mockCustomerData = {
    name: "John Doe",
    loyaltyPoints: 1250,
    pendingPayments: 2,
    unreadMessages: 1,
};

let mockOrders = [
    {
        id: 'ORD001', productId: 'PROD101', name: 'Custom Office Desk', date: '2025-06-15',
        status: 'In Production', estimatedDelivery: '2025-07-25',
        timeline: [
            { stage: 'Order Placed', date: '2025-06-15', notes: 'Confirmation received.' },
            { stage: 'Design Confirmed', date: '2025-06-18', notes: 'Customer approved design.' },
            { stage: 'In Production', date: '2025-06-20', notes: 'Wood cutting in progress.' },
        ],
        delivery: { carrier: 'SwiftDeliver', tracking: 'SWD56789', lastLocation: 'Addis Ababa Hub' },
        documents: [{ name: 'Desk Design.pdf', url: '/docs/desk-design.pdf' }],
        changes: []
    },
    {
        id: 'ORD002', productId: 'PROD105', name: 'Warehouse Shelving', date: '2025-05-01',
        status: 'Shipped', estimatedDelivery: '2025-07-05', // Past date for example
        timeline: [
            { stage: 'Order Placed', date: '2025-05-01', notes: '' },
            { stage: 'Production Complete', date: '2025-06-20', notes: '' },
            { stage: 'Shipped', date: '2025-07-01', notes: 'Left our warehouse.' },
        ],
        delivery: { carrier: 'CargoExpress', tracking: 'CEX12345', lastLocation: 'Customer Site' },
        documents: [],
        changes: []
    },
    {
        id: 'ORD003', productId: 'PROD203', name: 'Factory Machine Part', date: '2025-07-10',
        status: 'Pending Approval', estimatedDelivery: '2025-08-10',
        timeline: [{ stage: 'Order Placed', date: '2025-07-10', notes: 'Awaiting material approval.' }],
        delivery: {},
        documents: [{ name: 'Machine Part Spec.dwg', url: '/docs/machine-part-spec.dwg' }],
        changes: [{ type: 'Change', status: 'Pending', description: 'Request for material change to steel.', date: '2025-07-12' }]
    },
];

let mockInvoices = [
    { id: 'INV001', orderId: 'ORD001', dateIssued: '2025-06-16', totalAmount: 150000.00, status: 'Pending', payments: [], currency: 'ETB' },
    { id: 'INV002', orderId: 'ORD002', dateIssued: '2025-05-02', totalAmount: 75000.00, status: 'Paid', payments: [{ date: '2025-05-10', amount: 75000.00, method: 'CBE Birr' }], currency: 'ETB' },
    { id: 'INV003', orderId: 'ORD003', dateIssued: '2025-07-11', totalAmount: 50000.00, status: 'Pending', payments: [], currency: 'ETB' },
];

let mockQuotations = [
    { id: 'QUO001', orderId: 'ORD001', dateIssued: '2025-06-14', totalAmount: 150000.00, status: 'Approved', currency: 'ETB' },
    { id: 'QUO002', dateIssued: '2025-07-01', totalAmount: 25000.00, status: 'Pending', currency: 'ETB' },
];

let mockMessages = [
    { id: 'MSG001', type: 'Order Update', subject: 'ORD001: Production Update', content: 'Your Custom Office Desk is now in the final assembly stage.', date: '2025-07-18', read: false },
    { id: 'MSG002', type: 'Payment Reminder', subject: 'Reminder: Invoice INV001 Due Soon', content: 'Your invoice INV001 for ORD001 is due on 2025-07-20.', date: '2025-07-15', read: false },
    { id: 'MSG003', type: 'Promotional', subject: 'New Loyalty Program Benefits!', content: 'Check out our exciting new rewards!', date: '2025-07-01', read: true },
];

let mockLoyaltyRewards = [
    { id: 'REW001', name: '10% Off Next Order', pointsCost: 1000, description: 'Get 10% off your next purchase up to 5000 ETB.' },
    { id: 'REW002', name: 'Free Delivery', pointsCost: 500, description: 'Enjoy free delivery on any order.' },
];

// --- Context for Portal Data (Simulates global state/API calls) ---
export const PortalContext = createContext(null);

const PortalProvider = ({ children }) => {
    const [customerInfo, setCustomerInfo] = useState(mockCustomerData);
    const [orders, setOrders] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [quotations, setQuotations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loyaltyRewards, setLoyaltyRewards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedOrderIdForDetail, setSelectedOrderIdForDetail] = useState(null); // New state for order detail

    // Simulate API calls
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network delay
                setOrders([...mockOrders]);
                setInvoices([...mockInvoices]);
                setQuotations([...mockQuotations]);
                setMessages([...mockMessages]);
                setLoyaltyRewards([...mockLoyaltyRewards]);
                setCustomerInfo({ ...mockCustomerData }); // Ensure customerInfo is set
            } catch (err) {
                setError("Failed to load portal data. Please try again.");
                console.error("Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Mock functions for actions (in a real app, these would be API calls)
    const updateOrder = (updatedOrder) => {
        setOrders(prev => prev.map(order => order.id === updatedOrder.id ? updatedOrder : order));
        // In real app, make API call here and handle success/error
    };

    const addChangeRequest = (orderId, request) => {
        setOrders(prev => prev.map(order =>
            order.id === orderId
                ? { ...order, changes: [...order.changes, { ...request, id: `CR${Date.now()}` }] }
                : order
        ));
        // In real app, make API call here
    };

    const markMessageAsRead = (messageId) => {
        setMessages(prev => prev.map(msg =>
            msg.id === messageId ? { ...msg, read: true } : msg
        ));
        setCustomerInfo(prev => ({ ...prev, unreadMessages: prev.unreadMessages > 0 ? prev.unreadMessages - 1 : 0 }));
    };

    const makePayment = async (invoiceId, amount, method) => {
        setLoading(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate payment processing
            setInvoices(prev => prev.map(inv => {
                if (inv.id === invoiceId) {
                    const newPayments = [...inv.payments, { date: new Date().toISOString().split('T')[0], amount, method }];
                    const remaining = inv.totalAmount - newPayments.reduce((sum, p) => sum + p.amount, 0);
                    return { ...inv, payments: newPayments, status: remaining <= 0 ? 'Paid' : 'Partial Payment' };
                }
                return inv;
            }));
            setCustomerInfo(prev => ({ ...prev, pendingPayments: prev.pendingPayments > 0 ? prev.pendingPayments - 1 : 0 }));
            alert("Payment successful!");
        } catch (err) {
            setError("Payment failed. Please try again.");
            console.error("Payment error:", err);
        } finally {
            setLoading(false);
        }
    };


    const value = {
        customerInfo, orders, invoices, quotations, messages, loyaltyRewards,
        loading, error,
        updateOrder, addChangeRequest, markMessageAsRead, makePayment,
        selectedOrderIdForDetail, setSelectedOrderIdForDetail, // Expose setter for order detail
        // Add other update functions as needed
    };

    return (
        <PortalContext.Provider value={value}>
            {children}
        </PortalContext.Provider>
    );
};

export default PortalProvider