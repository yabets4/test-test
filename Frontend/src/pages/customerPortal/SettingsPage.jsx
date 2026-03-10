import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import { Settings } from 'lucide-react';

const SettingsPage = () => {
    const [name, setName] = useState('John Doe');
    const [email, setEmail] = useState('john.doe@example.com');
    const [phone, setPhone] = useState('+251912345678');
    const [address, setAddress] = useState('123 Main St, Addis Ababa');
    const [notificationPrefs, setNotificationPrefs] = useState({
        sms: true,
        email: true,
        telegram: false,
    });

    const handleSaveSettings = (e) => {
        e.preventDefault();
        alert('Settings saved!');
        // In a real app, send data to API
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
                <Settings className="w-8 h-8 mr-2 text-blue-600" /> Account Settings
            </h1>
            <Card className="p-6">
                <form onSubmit={handleSaveSettings} className="space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-3">Profile Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                <Input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                <Input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                            </div>
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                                <Input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
                            </div>
                            <div>
                                <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                                <Input type="text" id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold mb-3 mt-6">Notification Preferences</h2>
                        <div className="space-y-2">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="sms-notif"
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                    checked={notificationPrefs.sms}
                                    onChange={(e) => setNotificationPrefs({ ...notificationPrefs, sms: e.target.checked })}
                                />
                                <label htmlFor="sms-notif" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Receive SMS notifications</label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="email-notif"
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                    checked={notificationPrefs.email}
                                    onChange={(e) => setNotificationPrefs({ ...notificationPrefs, email: e.target.checked })}
                                />
                                <label htmlFor="email-notif" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Receive Email notifications</label>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="telegram-notif"
                                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                                    checked={notificationPrefs.telegram}
                                    onChange={(e) => setNotificationPrefs({ ...notificationPrefs, telegram: e.target.checked })}
                                />
                                <label htmlFor="telegram-notif" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">Receive Telegram notifications</label>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                        <Button type="submit" variant="primary">
                            Save Settings
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default SettingsPage;
