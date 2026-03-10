import React, { useState, useMemo, useContext } from 'react';
import { PortalContext } from './PortalProvider';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import ModalWithForm from '../../components/ui/modal';
import { Package, ClipboardList, Truck, FileText, Download, History, Edit, MessageSquare, Send } from 'lucide-react';

const OrderDetailPage = ({ orderId, onBackToList }) => {
    const { orders, addChangeRequest } = useContext(PortalContext);
    const order = useMemo(() => orders.find(o => o.id === orderId), [orders, orderId]);

    const [isChangeRequestModalOpen, setIsChangeRequestModalOpen] = useState(false);
    const [requestType, setRequestType] = useState('Change');
    const [requestDescription, setRequestDescription] = useState('');
    const [requestFile, setRequestFile] = useState(null);

    const handleSubmitChangeRequest = (e) => {
        e.preventDefault();
        if (order) {
            addChangeRequest(order.id, { type: requestType, description: requestDescription, file: requestFile?.name, status: 'Pending', date: new Date().toISOString().split('T')[0] });
            alert('Request submitted for ' + order.id);
            setIsChangeRequestModalOpen(false);
            setRequestDescription('');
            setRequestFile(null);
        }
    };

    if (!order) {
        return <div className="text-center text-gray-500 dark:text-gray-400 text-lg py-8">Order not found.</div>;
    }

    return (
        <div>
            <Button onClick={onBackToList} variant="secondary" className="mb-4">
                ← Back to Orders
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
                <Package className="w-8 h-8 mr-2 text-blue-600" /> Order Details: {order.id}
            </h1>
            <Card className="p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-3">Order Information</h2>
                        <p><strong>Product:</strong> {order.name}</p>
                        <p><strong>Order Date:</strong> {order.date}</p>
                        <p><strong>Status:</strong> <span className={`font-semibold ${order.status === 'Shipped' || order.status === 'Delivered' ? 'text-green-600' : 'text-yellow-600'}`}>{order.status}</span></p>
                        <p><strong>Estimated Delivery:</strong> {order.estimatedDelivery}</p>

                        {order.delivery?.carrier && (
                            <div className="mt-4">
                                <h3 className="font-semibold flex items-center mb-1"><Truck className="w-5 h-5 mr-2" /> Delivery Details</h3>
                                <p><strong>Carrier:</strong> {order.delivery.carrier}</p>
                                <p><strong>Tracking:</strong> {order.delivery.tracking || 'N/A'}</p>
                                <p><strong>Last Location:</strong> {order.delivery.lastLocation || 'N/A'}</p>
                            </div>
                        )}
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold mb-3 flex items-center"><ClipboardList className="w-6 h-6 mr-2" /> Order Timeline</h2>
                        <ol className="relative border-l border-gray-200 dark:border-gray-700 ml-2">
                            {order.timeline.map((event, index) => (
                                <li key={index} className="mb-6 ml-6">
                                    <span className="absolute flex items-center justify-center w-3 h-3 bg-blue-100 rounded-full -left-1.5 ring-8 ring-white dark:ring-gray-900 dark:bg-blue-900"></span>
                                    <h3 className="flex items-center mb-1 text-lg font-semibold text-gray-900 dark:text-white">
                                        {event.stage} <span className="bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded ml-3 dark:bg-blue-900 dark:text-blue-300">{event.date}</span>
                                    </h3>
                                    <p className="block text-sm font-normal leading-none text-gray-400 dark:text-gray-500">{event.notes}</p>
                                </li>
                            ))}
                        </ol>

                        {order.documents && order.documents.length > 0 && (
                            <div className="mt-6">
                                <h3 className="font-semibold flex items-center mb-1"><FileText className="w-5 h-5 mr-2" /> Associated Documents</h3>
                                <ul>
                                    {order.documents.map((doc, index) => (
                                        <li key={index} className="flex items-center text-blue-600 dark:text-blue-400 hover:underline">
                                            <Download className="w-4 h-4 mr-2" />
                                            <a href={doc.url} target="_blank" rel="noopener noreferrer">{doc.name}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                         {order.changes && order.changes.length > 0 && (
                            <div className="mt-6">
                                <h3 className="font-semibold flex items-center mb-1"><History className="w-5 h-5 mr-2" /> Change/Cancellation Requests</h3>
                                <ul>
                                    {order.changes.map((change, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                                            <span className="font-medium">{change.type} Request:</span> {change.description} (<span className={`font-semibold ${change.status === 'Pending' ? 'text-yellow-600' : 'text-green-600'}`}>{change.status}</span>)
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
                <div className="mt-8 flex justify-end space-x-3">
                    <Button variant="secondary" onClick={() => setIsChangeRequestModalOpen(true)}>
                        <Edit className="w-5 h-5 mr-2" /> Request Change/Cancel
                    </Button>
                    <Button variant="info" onClick={() => alert('Submit feedback for ' + order.id)}>
                        <MessageSquare className="w-5 h-5 mr-2" /> Submit Feedback
                    </Button>
                </div>
            </Card>

            {/* Change/Cancellation Request Modal */}
            <ModalWithForm
                isOpen={isChangeRequestModalOpen}
                onClose={() => setIsChangeRequestModalOpen(false)}
                title={`Submit ${requestType} Request for ${order.id}`}
            >
                <form onSubmit={handleSubmitChangeRequest} className="space-y-4">
                    <div>
                        <label htmlFor="requestType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Request Type</label>
                        <select
                            id="requestType"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            value={requestType}
                            onChange={(e) => setRequestType(e.target.value)}
                            required
                        >
                            <option value="Change">Change Order</option>
                            <option value="Cancellation">Cancel Order</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Details / Justification</label>
                        <textarea
                            id="description"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            rows="4"
                            value={requestDescription}
                            onChange={(e) => setRequestDescription(e.target.value)}
                            placeholder="Describe your request in detail..."
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Upload Documents (Optional)</label>
                        <Input
                            type="file"
                            id="file-upload"
                            onChange={(e) => setRequestFile(e.target.files[0])}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300 dark:hover:file:bg-blue-800"
                        />
                        {requestFile && <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Selected: {requestFile.name}</p>}
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                        <Button type="button" variant="secondary" onClick={() => setIsChangeRequestModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            <Send className="w-4 h-4 mr-2" /> Submit Request
                        </Button>
                    </div>
                </form>
            </ModalWithForm>
        </div>
    );
};

export default OrderDetailPage;
