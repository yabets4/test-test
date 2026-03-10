// pages/InventoryManagement/RawMaterialFormPage.jsx

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import LoadingSpinner from "../../../components/ui/LoadingSpinner";
import Alert from '../../../components/ui/Alert';
import { Save, XCircle, Package, ArrowLeft, Cpu, Activity, ShieldCheck, Zap } from "lucide-react";

import CoreDetailsSection from "./components/CoreDetailsSection";
import StockAndPricingSection from "./components/StockAndPricingSection";
import LogisticsAndSpecsSection from "./components/LogisticsAndSpecsSection";
import DescriptionAndImageSection from "./components/DescriptionAndImageSection";
import VariantsManagerSection from "./components/VariantsManagerSection";

import {
	useRawMaterial,
	useCreateRawMaterial,
	useUpdateRawMaterial,
	useRawMaterialLocations,
} from "../hooks/useRawMaterials";

const RawMaterialFormPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const isEditing = !!id;

	const { data: rawMaterialRes, isLoading, isError, error } = useRawMaterial(id);
	const rawMaterial = rawMaterialRes?.data || rawMaterialRes;
	const createMutation = useCreateRawMaterial();
	const updateMutation = useUpdateRawMaterial();
	const { data: locationsData } = useRawMaterialLocations();

	const uoms = (locationsData?.data?.uoms || []).map((u) => {
		if (!u) return { value: '', label: '' };
		const value = u.uom_id ?? u.id ?? u.value ?? u.name ?? String(u);
		const label = u.name ?? u.label ?? u.value ?? String(u);
		return { value, label };
	});

	const [formData, setFormData] = useState({
		name: "",
		description: "",
		category_id: "",
		uom: "",
		supplier_id: "",
		reorder_point: 0,
		reorder_quantity: 0,
		current_stock: 0, // Read-only but kept in state for display
		specifications: "",
		image_url: "",
	});

	const formatDateForInput = (val) => {
		if (!val) return "";
		try {
			const d = new Date(val);
			if (isNaN(d)) return "";
			return d.toISOString().slice(0, 10);
		} catch (err) {
			return "";
		}
	};

	const [errors, setErrors] = useState({});
	const [modalOpen, setModalOpen] = useState(false);
	const [modalContent, setModalContent] = useState({ title: "", message: "", type: "" });
	const [submitting, setSubmitting] = useState(false);

	const categories = locationsData?.data?.categories || [];
	const suppliersRaw = locationsData?.data?.suppliers || [];
	const suppliers = suppliersRaw.map((sup) => ({
		value: sup.supplier_id ?? sup.id ?? sup.supplierId ?? sup.value ?? String(sup),
		label: sup.name ?? sup.company_name ?? sup.label ?? String(sup),
	}));

	const locations = locationsData?.data?.locations || [];

	useEffect(() => {
		if (isEditing && rawMaterial) {
			setFormData({
				name: rawMaterial.name || "",
				description: rawMaterial.profile?.description || rawMaterial.description || "",
				category_id: rawMaterial.category_id || "",
				uom: rawMaterial.uom || "",
				supplier_id: rawMaterial.supplier_id || "",
				reorder_point: parseFloat(rawMaterial.reorder_point || 0),
				reorder_quantity: parseFloat(rawMaterial.reorder_quantity || 0),
				current_stock: parseFloat(rawMaterial.current_stock || 0),
				specifications: rawMaterial.profile?.specifications || rawMaterial.specifications || "",
				image_url: rawMaterial.profile?.image_url || rawMaterial.image_url || "",
			});
		}
	}, [rawMaterial, isEditing]);

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: type === "checkbox" ? checked : (type === "number" ? parseFloat(value) : value),
		}));
		if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
	};

	const handleSelectChange = (name, selectedOption) => {
		let value = "";
		if (Array.isArray(selectedOption)) {
			const first = selectedOption[0];
			value = first?.value ?? first ?? "";
		} else if (selectedOption && typeof selectedOption === 'object') {
			value = selectedOption.value ?? "";
		} else {
			value = selectedOption ?? "";
		}

		setFormData((prev) => ({ ...prev, [name]: value }));
		if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
	};

	const validateForm = () => {
		const newErrors = {};

		if (!formData.name.trim()) newErrors.name = "Raw material designation is required.";
		if (!formData.category_id) newErrors.category_id = "Category classification is required.";
		if (formData.reorder_point < 0) newErrors.reorder_point = "Reorder point must be non-negative.";

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validateForm()) {
			setModalContent({ title: "Validation Failure", message: "Correct terminal parameter errors.", type: "error" });
			setModalOpen(true);
			return;
		}

		setSubmitting(true);
		try {
			let payload;
			const imageFile = formData.image_url instanceof File ? formData.image_url : null;

			if (imageFile) {
				const fd = new FormData();
				fd.append('name', formData.name);
				fd.append('description', formData.description || '');
				fd.append('category_id', formData.category_id || '');
				fd.append('uom', formData.uom || '');
				fd.append('supplier_id', formData.supplier_id || '');
				fd.append('reorder_point', formData.reorder_point || 0);
				fd.append('reorder_quantity', formData.reorder_quantity || 0);
				fd.append('specifications', formData.specifications || '');
				fd.append('image', imageFile);
				payload = fd;
			} else {
				payload = {
					name: formData.name,
					description: formData.description,
					category_id: formData.category_id,
					uom: formData.uom,
					supplier_id: formData.supplier_id,
					reorder_point: formData.reorder_point,
					reorder_quantity: formData.reorder_quantity,
					specifications: formData.specifications,
				};
			}

			if (isEditing) {
				await updateMutation.mutateAsync({ id, data: payload });
				setModalContent({ title: "Protocol Success", message: "Material registry updated.", type: "success" });
			} else {
				await createMutation.mutateAsync(payload);
				setModalContent({ title: "Protocol Success", message: "New material deployed.", type: "success" });
			}

			setModalOpen(true);
			setTimeout(() => {
				setModalOpen(false);
				navigate("/inventory/raw-materials");
			}, 1500);
		} catch (err) {
			setModalContent({ title: "Protocol Error", message: err.message || "Matrix sync failed.", type: "error" });
			setModalOpen(true);
		} finally {
			setSubmitting(false);
		}
	};

	if (isLoading) {
		return (
			<div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950">
				<div className="relative mb-6">
					<div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
					<Cpu className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 animate-pulse" />
				</div>
				<p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Initiating Data Flux...</p>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500 font-inter">
			{/* Background Orbs */}
			<div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
				<div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
				<div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
			</div>

			<div className="relative z-10 max-w-[1200px] mx-auto">
				{/* Header Section */}
				<header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
					<motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
						<div className="flex items-center gap-4 mb-4">
							<div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
								<Package className="w-8 h-8 text-blue-600 dark:text-blue-400" />
							</div>
							<h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
								{isEditing ? 'Reconfig' : 'Deploy'} <span className="text-blue-600 dark:text-blue-400">Material</span>
							</h1>
						</div>
						<p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
							<Activity size={14} className="text-blue-500" /> Defining Structural Properties & Logistics
						</p>
					</motion.div>

					<motion.button
						whileHover={{ scale: 1.02 }}
						whileTap={{ scale: 0.98 }}
						onClick={() => navigate("/inventory/raw-materials")}
						className="w-full lg:w-auto px-8 py-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-900 dark:text-white font-black uppercase text-[10px] tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
					>
						<ArrowLeft size={18} className="text-blue-500" /> Registry Return
					</motion.button>
				</header>

				<form onSubmit={handleSubmit}>
					<motion.div
						initial={{ opacity: 0, y: 30 }}
						animate={{ opacity: 1, y: 0 }}
						className="space-y-8"
					>
						{/* Form Sections Wrapped in high-fidelity cards */}
						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-visible">
							<CoreDetailsSection
								formData={formData}
								handleChange={handleChange}
								handleSelectChange={handleSelectChange}
								errors={errors}
								uoms={uoms}
								categories={categories}
								suppliers={suppliers}
								isEditing={isEditing}
							/>
						</Card>

						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-visible">
							<StockAndPricingSection
								formData={formData}
								handleChange={handleChange}
								errors={errors}
								isEditing={isEditing}
								uoms={uoms}
							/>
						</Card>

						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-visible">
							<LogisticsAndSpecsSection
								formData={formData}
								handleChange={handleChange}
								errors={errors}
							/>
						</Card>

						<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-visible">
							<DescriptionAndImageSection
								formData={formData}
								handleChange={handleChange}
							/>
						</Card>

						{isEditing && (
							<Card className="p-10 bg-white/40 dark:bg-slate-800/40 backdrop-blur-3xl rounded-[3rem] border border-white dark:border-slate-700/50 shadow-2xl overflow-visible">
								<VariantsManagerSection
									rawMaterialId={id}
									variants={rawMaterial.variants || []}
								/>
							</Card>
						)}

						{/* Action Bar */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							className="flex flex-col sm:flex-row justify-end items-center gap-6 pt-12"
						>
							<motion.button
								type="button"
								whileHover={{ scale: 1.02 }}
								whileTap={{ scale: 0.98 }}
								onClick={() => navigate("/inventory/raw-materials")}
								className="w-full sm:w-auto px-10 py-5 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl text-slate-500 dark:text-slate-400 font-black uppercase text-xs tracking-widest italic rounded-2xl border border-white dark:border-slate-700 shadow-xl flex items-center justify-center gap-3"
							>
								<XCircle size={18} /> Abort Deployment
							</motion.button>

							<motion.button
								type="submit"
								disabled={submitting}
								whileHover={{ scale: 1.05, y: -2 }}
								whileTap={{ scale: 0.95 }}
								className="w-full sm:w-auto px-12 py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-4 group disabled:opacity-50"
							>
								{submitting ? (
									<>
										<div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
										Synchronizing...
									</>
								) : (
									<>
										<ShieldCheck size={20} className="group-hover:rotate-12 transition-transform" />
										{isEditing ? "Authorize Update" : "Authorize Deployment"}
									</>
								)}
							</motion.button>
						</motion.div>
					</motion.div>
				</form>

				<AnimatePresence>
					{modalOpen && (
						<Alert
							type={modalContent.type}
							title={modalContent.title}
							message={modalContent.message}
							onClose={() => setModalOpen(false)}
						/>
					)}
				</AnimatePresence>
			</div>
		</div>
	);
};

export default RawMaterialFormPage;