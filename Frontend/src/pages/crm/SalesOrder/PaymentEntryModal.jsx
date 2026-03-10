import React, { useState, useEffect } from 'react';
import Button from '../../../components/ui/Button'; // Assuming your Button component
import {
	X, // Close icon
	DollarSign, // Amount icon
	CreditCard, // Payment method icon
	Hash, // Reference/Tx ID icon
	CalendarDays, // Payment Date icon
	PlusCircle, // Add Payment button icon
} from 'lucide-react';
import { useAddOrderPayment } from '../hooks/useOrders';

export default function PaymentEntryModal({ onClose, onAddPayment, orderId }) {
	// Get today's date in YYYY-MM-DD format
	const getTodayDate = () => {
		const today = new Date();
		const year = today.getFullYear();
		const month = String(today.getMonth() + 1).padStart(2, '0');
		const day = String(today.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	};

	const [paymentData, setPaymentData] = useState({
		amount: '',
		paymentMethod: 'Telebirr', // Default to a common method
		reference: '',
		paymentDate: getTodayDate(), // Default to today's date
	});

	const addPaymentMutation = useAddOrderPayment();

	// Reset form when modal opens or component mounts (useful if modal state persists)
	useEffect(() => {
		setPaymentData({
			amount: '',
			paymentMethod: 'Telebirr',
			reference: '',
			paymentDate: getTodayDate(),
		});
	}, [onClose]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setPaymentData((prevData) => ({
			...prevData,
			[name]: value,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		// Basic validation
		if (!paymentData.amount || paymentData.amount <= 0) {
			alert("Please enter a valid amount.");
			return;
		}
		if (!paymentData.paymentMethod) {
			alert("Please select a payment method.");
			return;
		}
		if (!paymentData.paymentDate) {
			alert("Please select a payment date.");
			return;
		}

		try {
			await addPaymentMutation.mutateAsync({
				orderId,
				paymentData: {
					...paymentData,
					amount: parseFloat(paymentData.amount)
				}
			});
			onAddPayment(paymentData);
			onClose(); // Close the modal after submission
		} catch (err) {
			alert(`Failed to add payment: ${err.message}`);
		}
	};

	const paymentMethods = ["Telebirr", "Santim Pay", "Cash", "Bank Transfer", "CBE Birr"]; // Added more options

	return (
		<div className="fixed inset-0 bg-black/75 dark:bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in">
			<div className="bg-white dark:bg-gray-800 w-full max-w-md p-6 sm:p-8 rounded-xl shadow-2xl space-y-6 transform animate-slide-up-modal">
				{/* Modal Header */}
				<div className="flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-700">
					<h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
						<PlusCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
						Add Payment Entry
					</h2>
					<Button
						onClick={onClose}
						variant="secondary"
						size="sm"
						icon={X}
						className="text-gray-500 hover:text-red-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-red-400 p-1 rounded-full transition-colors"
						iconOnly
						aria-label="Close modal"
					/>

				</div>

				{/* Payment Form */}
				<form onSubmit={handleSubmit} className="space-y-5">
					{/* Amount */}
					<div>
						<label htmlFor="amount" className=" text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
							<DollarSign className="w-4 h-4 text-blue-500 dark:text-blue-400" /> Amount (ETB) <span className="text-red-500">*</span>
						</label>
						<input
							type="number"
							id="amount"
							name="amount"
							value={paymentData.amount}
							onChange={handleChange}
							placeholder="e.g., 5000"
							required
							min="0"
							step="0.01"
							className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-800 transition duration-200 ease-in-out dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:ring-blue-400 dark:focus:border-blue-400"
						/>
					</div>

					{/* Payment Method */}
					<div>
						<label htmlFor="paymentMethod" className=" text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
							<CreditCard className="w-4 h-4 text-blue-500 dark:text-blue-400" /> Payment Method <span className="text-red-500">*</span>
						</label>
						<div className="relative">
							<select
								id="paymentMethod"
								name="paymentMethod"
								value={paymentData.paymentMethod}
								onChange={handleChange}
								required
								className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-10 transition duration-200 ease-in-out dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:focus:ring-blue-400 dark:focus:border-blue-400"
							>
								{paymentMethods.map((method) => (
									<option key={method} value={method}>{method}</option>
								))}
							</select>
							<div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
								<svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 6.464 7.293 5.05 8.707 9.293 12.95z" /></svg>
							</div>
						</div>
					</div>

					{/* Reference / Tx ID */}
					<div>
						<label htmlFor="reference" className=" text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
							<Hash className="w-4 h-4 text-blue-500 dark:text-blue-400" /> Reference / Tx ID (Optional)
						</label>
						<input
							type="text"
							id="reference"
							name="reference"
							value={paymentData.reference}
							onChange={handleChange}
							placeholder="e.g., TX-00391, Bank Ref: 123456"
							className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-400 text-gray-800 transition duration-200 ease-in-out dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:placeholder-gray-400 dark:focus:ring-blue-400 dark:focus:border-blue-400"
						/>
					</div>

					{/* Payment Date */}
					<div>
						<label htmlFor="paymentDate" className=" text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 flex items-center gap-2">
							<CalendarDays className="w-4 h-4 text-blue-500 dark:text-blue-400" /> Payment Date <span className="text-red-500">*</span>
						</label>
						<input
							type="date"
							id="paymentDate"
							name="paymentDate"
							value={paymentData.paymentDate}
							onChange={handleChange}
							required
							className="w-full px-4 py-2.5 rounded-lg border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-800 transition duration-200 ease-in-out dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100 dark:focus:ring-blue-400 dark:focus:border-blue-400"
						/>
					</div>

					{/* Buttons */}
					<div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
						{/* Assuming Button component handles dark mode for variant="secondary" */}
						<Button
							type="button"
							onClick={onClose}
							variant="secondary"
							size="md"
						>
							Cancel
						</Button>
						{/* Assuming Button component handles dark mode for variant="primary" */}
						<Button
							type="submit"
							variant="primary"
							size="md"
							icon={PlusCircle}
							loading={addPaymentMutation.isPending}
						>
							Add Payment
						</Button>
					</div>
				</form>
			</div>
		</div>
	);
}