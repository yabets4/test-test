import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	useCustomer,
	useCreateCustomer,
	useUpdateCustomer,
} from "../hooks/useCustomers";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Alert from "../../../components/ui/Alert";
import PageWrapper from "../../../components/ui/PageWrapper";

import PhotoUpload from "./formspage/PhotoUpload";
import SectionCustomerType from "./formspage/SectionCustomerType";
import SectionTIN from "./formspage/SectionTIN";
import SectionPersonalInfo from "./formspage/SectionPersonalInfo";
import SectionIndividualDetails from "./formspage/SectionIndividualDetails";
import SectionCompanyContact from "./formspage/SectionCompanyContact";
import SectionAddresses from "./formspage/SectionAddresses";
import ActionButtons from "./formspage/ActionButtons";

export default function CustomerFormPage() {
	const { id: customerId } = useParams();
	const navigate = useNavigate();

	// Queries
	const { data: customer, isLoading, error } = useCustomer(customerId);

	// Mutations
	const createMutation = useCreateCustomer();
	const updateMutation = useUpdateCustomer();

	const defaultFormData = {
		customer_type: "Individual",
		name: "",
		email: "",
		phone: "",
		tin_number: "",
		addresses: { billing: "", shipping: "" },
		photo: null,
		individualDetails: { gender: "", birthday: "" },
		companyContact: { contactName: "", contactNumber: "", contactJobTitle: "" },
		latitude: null,
		longitude: null,
	};

	const [formData, setFormData] = useState(defaultFormData);
	const [alert, setAlert] = useState(null);

	// Populate form for editing
	useEffect(() => {
		if (customer) {
			const c = customer.data || customer; // unwrap frontend
			setFormData({
				...defaultFormData,
				customer_type: c.customer_type || "Individual",
				name: c.name || "",
				email: c.email || "",
				phone: c.phone || "",
				tin_number: c.tin_number || "",
				addresses: {
					billing: c.billing_address || "",
					shipping: c.shipping_address || "",
				},
				individualDetails: {
					gender: c.gender || "",
					birthday: c.birthday || "",
				},
				companyContact: {
					contactName: c.contact_name || "",
					contactNumber: c.contact_phone || "",
					contactJobTitle: c.job_title || "",
				},
				photo: c.photo_url || null,
				latitude: c.latitude || null,
				longitude: c.longitude || null,
			});
		}
	}, [customer]);

	// Generic field change
	const handleChange = (field, value, section = null) => {
		if (section) {
			setFormData((prev) => ({
				...prev,
				[section]: { ...prev[section], [field]: value },
			}));
		} else {
			setFormData((prev) => ({ ...prev, [field]: value }));
		}
	};

	// Save handler
	const handleSave = async (e) => {
		e.preventDefault();

		// Frontend validation: everything required except TIN
		const missing = [];
		if (!formData.customer_type) missing.push("Customer type");
		if (!formData.name || !String(formData.name).trim()) missing.push("Name");
		if (!formData.email || !String(formData.email).trim()) missing.push("Email");
		else {
			// basic email format check
			const re = /^\S+@\S+\.\S+$/;
			if (!re.test(formData.email)) missing.push("Valid Email");
		}
		if (!formData.phone || !String(formData.phone).trim()) missing.push("Phone");
		if (!formData.addresses?.billing || !String(formData.addresses.billing).trim()) missing.push("Billing address");
		if (!formData.addresses?.shipping || !String(formData.addresses.shipping).trim()) missing.push("Shipping address");
		if (!formData.photo) missing.push("Photo");
		if (formData.customer_type === "Individual") {
			if (!formData.individualDetails?.gender || !String(formData.individualDetails.gender).trim()) missing.push("Gender");
			if (!formData.individualDetails?.birthday || !String(formData.individualDetails.birthday).trim()) missing.push("Birthday");
		}
		if (formData.customer_type === "Company") {
			if (!formData.companyContact?.contactName || !String(formData.companyContact.contactName).trim()) missing.push("Company contact name");
			if (!formData.companyContact?.contactNumber || !String(formData.companyContact.contactNumber).trim()) missing.push("Company contact number");
			if (!formData.companyContact?.contactJobTitle || !String(formData.companyContact.contactJobTitle).trim()) missing.push("Company contact job title");
		}

		if (missing.length) {
			setAlert({ type: "error", title: "Validation Error", message: `Please provide: ${missing.join(", ")}.`, autoHide: 7000 });
			return;
		}

		// Build payload
		const payload = {
			customer_type: formData.customer_type,
			name: formData.name || "Unnamed",
			email: formData.email || null,
			phone: formData.phone || null,
			tin_number: formData.tin_number || null,
			billing_address: formData.addresses.billing ?? "", // always string
			shipping_address: formData.addresses.shipping ?? "", // always string
			photo: formData.photo || null,
			gender: formData.individualDetails.gender || null,
			birthday: formData.individualDetails.birthday || null,
			latitude: formData.latitude || null,
			longitude: formData.longitude || null,
		};

		if (formData.customer_type === "Company") {
			payload.contact_name = formData.companyContact.contactName || "N/A";
			payload.contact_phone = formData.companyContact.contactNumber || "N/A";
			payload.job_title = formData.companyContact.contactJobTitle || "N/A";
		}

		// ✅ Log payload to inspect
		console.log("[Payload] Saving customer:", payload);

		try {
			if (customerId) {
				await updateMutation.mutateAsync({ customerId, data: payload });
			} else {
				await createMutation.mutateAsync(payload);
			}
			navigate("/crm/customers");
		} catch (err) {
			console.error("Save failed:", err);
			// show error using Alert component
			const msg = err?.response?.data?.message || err?.message || "Failed to save customer. Check required fields and try again.";
			setAlert({ type: "error", title: "Save Failed", message: String(msg), autoHide: 8000 });
		}
	};

	if (isLoading) return (
		<div className="min-h-screen flex items-center justify-center">
			<LoadingSpinner size="lg" />
		</div>
	);

	if (error) return <div className="p-4 text-red-500 dark:bg-gray-900 min-h-screen">Error: {error.message}</div>;

	return (
		<PageWrapper>
			<div className="min-h-screen bg-[#f8fafc] dark:bg-zinc-950 py-8 px-4 sm:px-6 lg:px-8">
				<div className="max-w-4xl mx-auto">
					{/* Header Section */}
					<div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
						<div>
							<h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
								{customerId ? "Update Customer" : "Add New Customer"}
							</h1>
							<p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
								{customerId
									? "Update existing customer information and details."
									: "Fill in the information below to register a new customer."}
							</p>
						</div>
						<div className="flex items-center gap-3">
							{/* Optional contextual buttons could go here */}
						</div>
					</div>

					<form onSubmit={handleSave} className="space-y-8">
						<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
							{/* Left Column: Photo and Core Type */}
							<div className="lg:col-span-1 space-y-6">
								<div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800">
									<PhotoUpload
										value={formData.photo}
										onChange={(val) => handleChange("photo", val)}
									/>
									<div className="mt-6 border-t border-zinc-100 dark:border-zinc-800 pt-6">
										<SectionCustomerType
											value={formData.customer_type}
											onChange={(val) => handleChange("customer_type", val)}
											disabled={!!customerId}
										/>
									</div>
								</div>
							</div>

							{/* Right Column: Main Form Data */}
							<div className="lg:col-span-2 space-y-6">
								<SectionTIN
									value={formData.tin_number}
									onChange={(val) => handleChange("tin_number", val)}
								/>

								<SectionPersonalInfo
									data={formData}
									onChange={(field, val) => handleChange(field, val)}
								/>

								{formData.customer_type === "Individual" && (
									<SectionIndividualDetails
										data={formData.individualDetails}
										onChange={(field, val) =>
											handleChange(field, val, "individualDetails")
										}
									/>
								)}

								{formData.customer_type === "Company" && (
									<SectionCompanyContact
										data={formData.companyContact}
										onChange={(field, val) =>
											handleChange(field, val, "companyContact")
										}
									/>
								)}

								<SectionAddresses
									addresses={formData.addresses}
									latitude={formData.latitude}
									longitude={formData.longitude}
									onChange={(newAddresses) =>
										setFormData({ ...formData, addresses: newAddresses })
									}
									onLocationChange={(lat, lng) =>
										setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }))
									}
								/>
							</div>
						</div>

						{/* Sticky Action Footer */}
						<div className="sticky bottom-6 z-10">
							<div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md px-6 py-4 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
								<p className="hidden md:block text-xs text-zinc-500 dark:text-zinc-400 italic">
									* All fields except TIN are required
								</p>
								<div className="flex items-center gap-3">
									<ActionButtons
										onSave={handleSave}
										onCancel={() => navigate("/crm/customers")}
										mode={customerId ? "edit" : "create"}
									/>
								</div>
							</div>
						</div>
					</form>
				</div>
			</div>
			{alert && <Alert {...alert} onClose={() => setAlert(null)} />}
		</PageWrapper>
	);
}