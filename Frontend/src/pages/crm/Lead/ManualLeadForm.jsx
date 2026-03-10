// src/pages/crm/Lead/ManualLeadForm.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useLead, useCreateLead, useUpdateLead, useLeadInfo } from "../hooks/useLeads";

import LeadTypeSelector from "./manual component/LeadTypeSelector";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Alert from "../../../components/ui/Alert";
import ContactInformationSection from "./manual component/ContactInformationSection";
import LeadDetailsSection from "./manual component/LeadDetailsSection";
import InquiryDetailsSection from "./manual component/InquiryDetailsSection";
import FormActions from "./manual component/FormActions";
import Button from "../../../components/ui/Button";
import { initialLeadState } from "./manual component/mockData";

export default function ManualLeadForm() {
	const { id: leadId } = useParams();
	const navigate = useNavigate();
	const isEditMode = Boolean(leadId);

	const { data: leadToEdit, isLoading: isLeadLoading, isError: isLeadError } = useLead(leadId);
	const { data: leadInfoResponse, isLoading: isInfoLoading } = useLeadInfo();
	const createLeadMutation = useCreateLead();
	const updateLeadMutation = useUpdateLead();

	const leadInfo = leadInfoResponse || {};
	const products = leadInfo.products || [];
	const employees = leadInfo.employees || [];

	const [lead, setLead] = useState(initialLeadState);
	const [errorModalOpen, setErrorModalOpen] = useState(false);
	const [errorModalMessage, setErrorModalMessage] = useState("");
	const [alert, setAlert] = useState(null);

	// ------------------------------
	// Populate form in edit mode
	// ------------------------------
	useEffect(() => {
		if (isEditMode && leadToEdit) {
			const d = leadToEdit;
			setLead({
				...initialLeadState,
				...d,
				leadType: d.lead_type?.toLowerCase() || "individual",
				name: d.name,
				companyName: d.name,
				phonePrimary: d.primary_phone,
				assignedTo: d.assigned_to || "",
				leadSource: d.lead_source || "",
				status: d.status || "",
				priority: d.priority || "",
				serviceRequested: d.service_requested || "",
				referredBy: d.referred_by || "",
				companyContactName: d.contact_person_name,
				companyContactNumber: d.contact_person_number,
				companyContactJobTitle: d.contact_person_job,
				email: d.email,
				billing_address: d.billing_address || "",
				shipping_address: d.shipping_address || "",
				latitude: d.latitude || "",
				longitude: d.longitude || "",
				inquiry: d.notes,
			});
		}
	}, [isEditMode, leadToEdit]);

	// ------------------------------
	// Handle input changes
	// ------------------------------
	const handleChange = e => {
		const { name, value } = e.target;

		if (name === "leadType") {
			setLead({ ...initialLeadState, leadType: value });
		} else {
			setLead(prev => ({ ...prev, [name]: value }));
		}
	};

	// ------------------------------
	// Handle form submit
	// ------------------------------
	const handleSubmit = async e => {
		e.preventDefault();

		const getFinalLeadType = () => lead.leadType;
		const validationMessage = (() => {
			if (!lead.leadType) return "Please select a lead type.";
			const finalLeadType = getFinalLeadType();
			if (finalLeadType === "individual") {
				if (!lead.name || !String(lead.name).trim()) return "Please enter the contact name.";
				if (!lead.phonePrimary || !String(lead.phonePrimary).trim()) return "Please enter the phone number.";
			}
			if (finalLeadType === "company") {
				if (!lead.companyName || !String(lead.companyName).trim()) return "Please enter the company name.";
				if (!lead.phonePrimary || !String(lead.phonePrimary).trim()) return "Please enter the company phone number.";
			}

			if (!lead.serviceRequested || !String(lead.serviceRequested).trim()) return "Please select the service requested.";
			if (!lead.leadSource) return "Please select the acquisition source.";
			return null;
		})();

		if (validationMessage) {
			setAlert({ type: "error", title: "Validation Error", message: validationMessage, autoHide: 6000 });
			return;
		}

		const finalLeadType = getFinalLeadType();
		const finalName = finalLeadType === "individual" ? lead.name : lead.companyName;

		const dataToSend = {
			lead_type: finalLeadType.charAt(0).toUpperCase() + finalLeadType.slice(1),
			name: finalName,
			primary_phone: lead.phonePrimary,
			email: lead.email || null,
			billing_address: lead.billing_address || null,
			shipping_address: lead.shipping_address || null,
			latitude: lead.latitude ? Number(lead.latitude) : null,
			longitude: lead.longitude ? Number(lead.longitude) : null,
			contact_person_name: lead.companyContactName || null,
			contact_person_number: lead.companyContactNumber || null,
			contact_person_job: lead.companyContactJobTitle || null,
			assigned_to: lead.assignedTo,
			lead_source: lead.leadSource,
			referred_by: lead.referredBy || null,
			status: lead.status || "New",
			priority: lead.priority || "Medium",
			service_requested: lead.serviceRequested,
			notes: lead.inquiry || null,
		};

		try {
			if (isEditMode) {
				await updateLeadMutation.mutateAsync({ leadId, data: dataToSend });
				setAlert({ type: "success", title: "Success", message: `Lead ${leadId} updated successfully!`, autoHide: 1200 });
				setTimeout(() => navigate("/crm/leads"), 800);
			} else {
				await createLeadMutation.mutateAsync(dataToSend);
				setAlert({ type: "success", title: "Success", message: "New lead created successfully!", autoHide: 1200 });
				setLead(initialLeadState);
				setTimeout(() => navigate("/crm/leads"), 800);
			}
		} catch (err) {
			console.error("ManualLeadForm submit error:", err);
			const serverMessage = err?.response?.data?.message || err?.message || String(err);

			if (String(serverMessage).toLowerCase().includes("already exists")) {
				setErrorModalMessage(`Lead already exists.`);
				setErrorModalOpen(true);
			} else {
				setAlert({ type: "error", title: "Save Failed", message: String(serverMessage), autoHide: 6000 });
			}
		}
	};

	if ((isEditMode && isLeadLoading) || isInfoLoading)
		return (
			<div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
				<LoadingSpinner size="lg" />
			</div>
		);

	if (isEditMode && isLeadError) return <div className="dark:text-red-400 p-8 text-center">Error loading lead.</div>;

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20">
			{/* Decorative Background */}
			<div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
			<div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-indigo-100 dark:bg-indigo-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0"></div>
			<div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-100 dark:bg-blue-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

			<main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-5xl">
				<header className="mb-10 animate-fade-in-down">
					<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
						<div>
							<div className="flex items-center gap-2 mb-2">
								<Link to="/crm/leads" className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1 text-sm font-medium">
									<ArrowLeft size={16} /> Back to Leads
								</Link>
							</div>
							<motion.h1
								initial={{ opacity: 0, y: -20 }}
								animate={{ opacity: 1, y: 0 }}
								className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
							>
								<span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
									{isEditMode ? "Update Lead Details" : "New Lead Entry"}
								</span>
							</motion.h1>
							<motion.p
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 0.1 }}
								className="text-slate-500 dark:text-slate-400 mt-2 text-lg"
							>
								{isEditMode ? `Modifying profile for lead ID: ${leadId}` : "Capture new prospect information and inquiry details."}
							</motion.p>
						</div>
						{!isEditMode && (
							<div className="flex items-center gap-2 px-4 py-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
								<Sparkles size={18} className="text-amber-500" />
								<span className="text-sm font-semibold text-slate-600 dark:text-slate-300">New Potential</span>
							</div>
						)}
					</div>
				</header>

				<motion.form
					onSubmit={handleSubmit}
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
					className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-2xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-[2.5rem] overflow-hidden p-6 md:p-10 space-y-12"
				>
					<LeadTypeSelector
						lead={lead}
						handleChange={handleChange}
						isEditMode={isEditMode}
					/>

					<ContactInformationSection lead={lead} handleChange={handleChange} />

					<LeadDetailsSection lead={lead} handleChange={handleChange} employees={employees} />

					<InquiryDetailsSection lead={lead} handleChange={handleChange} products={products} />

					<div className="pt-6 border-t border-slate-100 dark:border-slate-700">
						<FormActions
							isEditMode={isEditMode}
							leadType={lead.leadType}
							isLoading={createLeadMutation.isPending || updateLeadMutation.isPending}
						/>
					</div>
				</motion.form>
			</main>

			<AnimatePresence>
				{errorModalOpen && (
					<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
						<motion.div
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
							onClick={() => setErrorModalOpen(false)}
						/>
						<motion.div
							initial={{ opacity: 0, scale: 0.9, y: 20 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.9, y: 20 }}
							className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl z-10 max-w-md w-full p-8 border border-white/20"
						>
							<h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Duplicate Entry Detected</h3>
							<p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">{errorModalMessage}</p>
							<div className="flex justify-end">
								<Button onClick={() => setErrorModalOpen(false)} className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white rounded-xl px-6 py-2 font-semibold">
									Understood
								</Button>
							</div>
						</motion.div>
					</div>
				)}
			</AnimatePresence>

			{alert && (
				<Alert {...alert} onClose={() => setAlert(null)} />
			)}
		</div>
	);
}
