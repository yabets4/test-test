import React, { useState, useMemo, useContext } from 'react';
import { PortalContext } from './PortalProvider';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import ModalWithForm from '../../components/ui/modal';
import { MessageSquare } from 'lucide-react';

const MessagesPage = () => {
    const { messages, markMessageAsRead } = useContext(PortalContext);
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [isMessageDetailModalOpen, setIsMessageDetailModalOpen] = useState(false);

    const openMessageDetail = (message) => {
        setSelectedMessage(message);
        setIsMessageDetailModalOpen(true);
        if (!message.read) {
            markMessageAsRead(message.id);
        }
    };

    const sortedMessages = useMemo(() => {
        return [...messages].sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [messages]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
                <MessageSquare className="w-8 h-8 mr-2 text-blue-600" /> My Messages
            </h1>
            <Card className="p-6">
                {sortedMessages.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">No messages found.</p>
                ) : (
                    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                        {sortedMessages.map(msg => (
                            <li
                                key={msg.id}
                                className={`flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-150 ${!msg.read ? 'bg-blue-50 dark:bg-blue-900/20 font-semibold' : ''}`}
                                onClick={() => openMessageDetail(msg)}
                            >
                                <div className="flex-1">
                                    <h3 className={`text-lg ${!msg.read ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-gray-100'}`}>
                                        {msg.subject}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 truncate w-full md:w-3/4">{msg.content}</p>
                                </div>
                                <div className="text-right flex-shrink-0 ml-4">
                                    <span className="text-sm text-gray-500 dark:text-gray-400 block">{msg.date}</span>
                                    {!msg.read && <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full mt-1">New</span>}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            {/* Message Detail Modal */}
            <ModalWithForm
                isOpen={isMessageDetailModalOpen}
                onClose={() => setIsMessageDetailModalOpen(false)}
                title={selectedMessage?.subject || 'Message Details'}
            >
                {selectedMessage && (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Date: {selectedMessage.date}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Type: {selectedMessage.type}</p>
                        <hr className="border-gray-200 dark:border-gray-700" />
                        <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{selectedMessage.content}</p>
                        <div className="flex justify-end mt-6">
                            <Button variant="secondary" onClick={() => setIsMessageDetailModalOpen(false)}>
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </ModalWithForm>
        </div>
    );
};

export default MessagesPage;
