import { useMemo } from 'react';
import Table from '../../../components/ui/Table';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Button from '../../../components/ui/Button';
import { FileText, Edit, Trash2, User, ClipboardCheck, Truck, DollarSign, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// import your orders hook here
// import { useOrders, useDeleteOrder } from '../hooks/useOrders';

const Orders = () => {
  const navigate = useNavigate();
  // Replace with your actual hook
  // const { data: orders = [], isLoading, isError, error } = useOrders();
  // const deleteOrderMutation = useDeleteOrder();

  // Dummy data for structure
  const orders = [
    {
      order_id: 'ORD-001',
      quote_id: 'QUO-001',
      customer_id: 'CUS-001',
      status: 'Pending',
      order_date: '2025-09-30',
      delivery_date: '2025-10-05',
      total_amount: 1200.00
    }
  ];
  const isLoading = false;
  const isError = false;
  const error = null;

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      // deleteOrderMutation.mutate({ orderId: id });
    }
  };

  const redirectToEditPage = (orderId) => {
    navigate(`/crm/orders/edit/${orderId}`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      case 'Pending':
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const columns = useMemo(() => [
    { header: 'Order ID', accessor: 'order_id', sortable: true },
    { header: 'Quote ID', accessor: 'quote_id', sortable: true },
    { header: 'Customer ID', accessor: 'customer_id', sortable: true },
    { header: <span className="flex items-center gap-2"><ClipboardCheck className="w-4 h-4" /> Status</span>,
      accessor: 'status',
      sortable: true,
      render: (order) => (
        <div className="text-center">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(order.status)}`}>
            {order.status}
          </span>
        </div>
      )
    },
    { header: <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Order Date</span>, accessor: 'order_date', sortable: true },
    { header: <span className="flex items-center gap-2"><Truck className="w-4 h-4" /> Delivery Date</span>, accessor: 'delivery_date', sortable: true },
    { header: <span className="flex items-center gap-2"><DollarSign className="w-4 h-4" /> Total</span>, accessor: 'total_amount', sortable: true },
    {
      header: 'Actions',
      render: (order) => (
        <div className="flex justify-center items-center gap-2">
          <Button
            onClick={() => redirectToEditPage(order.order_id)}
            variant="secondary"
            size="sm"
            icon={Edit}
            className="text-blue-600 hover:bg-blue-100"
            iconOnly
            aria-label="Edit order"
          />
          <Button
            onClick={() => handleDelete(order.order_id)}
            variant="secondary"
            size="sm"
            icon={Trash2}
            className="text-red-600 hover:bg-red-100"
            iconOnly
            aria-label="Delete order"
          />
        </div>
      )
    }
  ], [handleDelete, redirectToEditPage, getStatusBadge]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }
  if (isError) {
    return <div className="min-h-screen flex items-center justify-center text-red-600">Error: {error.message}</div>;
  }
  if (!orders || (Array.isArray(orders) && orders.length === 0)) {
    console.warn('No orders data received:', orders);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
          <FileText className="w-8 h-8 text-indigo-600" />
          Order Management
        </h1>
      </div>
      <Table columns={columns} data={orders} onRowDoubleClick={(order) => redirectToEditPage(order.order_id)} />
    </div>
  );
};

export default Orders;