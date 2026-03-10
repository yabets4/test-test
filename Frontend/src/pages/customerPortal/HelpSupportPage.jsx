import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import { LifeBuoy } from 'lucide-react';

const HelpSupportPage = () => {
    const [feedbackSubject, setFeedbackSubject] = useState('');
    const [feedbackOrderId, setFeedbackOrderId] = useState('');
    const [feedbackDescription, setFeedbackDescription] = useState('');
    const [feedbackFile, setFeedbackFile] = useState(null);

    const handleSubmitFeedback = (e) => {
        e.preventDefault();
        alert('Feedback/Complaint submitted! We will get back to you soon.');
        // In a real app, send to API, potentially creating NC report
        setFeedbackSubject('');
        setFeedbackOrderId('');
        setFeedbackDescription('');
        setFeedbackFile(null);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 flex items-center">
                <LifeBuoy className="w-8 h-8 mr-2 text-blue-600" /> Help & Support
            </h1>
            <Card className="p-6">
                <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions (FAQs)</h2>
                <div className="space-y-4 text-gray-700 dark:text-gray-300">
                    <details className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <summary className="font-medium cursor-pointer text-gray-900 dark:text-gray-100">How do I track my order?</summary>
                        <p className="mt-2 text-sm">Navigate to "My Orders" from the sidebar. Click on an order ID to view its detailed timeline and delivery status.</p>
                    </details>
                    <details className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <summary className="font-medium cursor-pointer text-gray-900 dark:text-gray-100">What payment methods are available?</summary>
                        <p className="mt-2 text-sm">We accept payments via Telebirr, CBE Birr, bank transfers, and major credit cards.</p>
                    </details>
                    <details className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                        <summary className="font-medium cursor-pointer text-gray-900 dark:text-gray-100">How can I request a change to my order?</summary>
                        <p className="mt-2 text-sm">Go to "My Orders," select the order, and click "Request Change/Cancel." Fill out the form with your desired modifications.</p>
                    </details>
                </div>

                <hr className="my-8 border-gray-200 dark:border-gray-700" />

                <h2 className="text-xl font-semibold mb-4">Submit Feedback or Complaint</h2>
                <form onSubmit={handleSubmitFeedback} className="space-y-4">
                    <div>
                        <label htmlFor="feedbackSubject" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                        <select
                            id="feedbackSubject"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            value={feedbackSubject}
                            onChange={(e) => setFeedbackSubject(e.target.value)}
                            required
                        >
                            <option value="">Select a subject</option>
                            <option value="Product Quality">Product Quality</option>
                            <option value="Delivery Issue">Delivery Issue</option>
                            <option value="General Feedback">General Feedback</option>
                            <option value="Billing Issue">Billing Issue</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="feedbackOrderId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Related Order ID (Optional)</label>
                        <Input
                            type="text"
                            id="feedbackOrderId"
                            value={feedbackOrderId}
                            onChange={(e) => setFeedbackOrderId(e.target.value)}
                            placeholder="e.g., ORD001"
                        />
                    </div>
                    <div>
                        <label htmlFor="feedbackDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                        <textarea
                            id="feedbackDescription"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            rows="5"
                            value={feedbackDescription}
                            onChange={(e) => setFeedbackDescription(e.target.value)}
                            placeholder="Please provide details about your feedback or complaint."
                            required
                        ></textarea>
                    </div>
                    <div>
                        <label htmlFor="feedback-file-upload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attach File (Optional)</label>
                        <Input
                            type="file"
                            id="feedback-file-upload"
                            onChange={(e) => setFeedbackFile(e.target.files[0])}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-900 dark:file:text-blue-300 dark:hover:file:bg-blue-800"
                        />
                        {feedbackFile && <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Selected: {feedbackFile.name}</p>}
                    </div>
                    <div className="flex justify-end pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                        <Button type="submit" variant="primary">
                            Submit
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default HelpSupportPage;
