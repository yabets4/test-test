import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';

import {
	useEmployee,
	useCreateEmployee,
	useUpdateEmployee,
	useEmployeeInfo,
	buildEmployeeFormData
} from '../hooks/useEmployees';
import { useJobLevels } from '../hooks/useDepartments';

import PersonalDetailsForm from './components/PersonalDetailsForm';
import EmploymentDetailsForm from './components/EmploymentDetailsForm';
import EmergencyContactsForm from './components/EmergencyContactsForm';
import SkillsAndCertificationsForm from './components/SkillsAndCertificationsForm';
import PayrollDetailsForm from './components/PayrollDetailsForm';

import { User, ArrowLeft, AlertCircle, DollarSign } from 'lucide-react';
import { mockNationalities, mockEmployeeTypes, mockContractTypes, mockGenders, mockMaritalStatuses } from './mockData';

// Helper to format date for <input type="date" />
const formatDate = (dateStr) => {
	if (!dateStr) return '';
	return dateStr.length > 10 ? dateStr.slice(0, 10) : dateStr;
};

const mockManagers = []; // Will be populated dynamically

const initialFormData = {
	full_name: '',
	profile_photo_attachment: null,
	email: '',
	phone_number: '',
	address: '',
	date_of_birth: '',
	gender: '',
	nationality: '',
	marital_status: '',
	job_title: '',
	department: '',
	work_location: '',
	hire_date: '',
	employee_type: '',
	contract_type: '',
	status: 'active',
	reports_to: '',
	national_id: '',
	national_id_attachment: null,
	emergency_contacts: [
		{ name: '', relationship: '', phone: '', national_id: '', attachment: null }
	],
	skills: [],
	new_skill: '',
	certifications: [
		{ name: '', issuedBy: '', expiryDate: '' }
	],
	payroll: {
		bank_name: '',
		base_salary: '',
		pay_frequency: 'Monthly',
		bank_account: '',
	},
	// IDs for new references
	department_id: '',
	job_id: '',
	job_level_id: '',
	job_level_name: '',
	create_user_account: false,
};

const EmployeeFormPage = () => {
	const { id } = useParams();
	const employeeId = id ? id.toUpperCase() : undefined;

	const navigate = useNavigate();
	const isEditMode = !!employeeId;

	// Hooks
	const { data: employeeToEdit, isLoading: isFetchingEmployee, error: fetchError } = useEmployee(employeeId);

	const { mutateAsync: createEmployee, isLoading: isCreating } = useCreateEmployee();
	const { mutateAsync: updateEmployee, isLoading: isUpdating } = useUpdateEmployee();
	const { data: employeeInfo, isLoading: isInfoLoading } = useEmployeeInfo();

	// Computed IDs for fetching levels
	// We assume formData.department and formData.job_title might store IDs if they are selected from dropdowns that use IDs as values.
	// But legacy data might have names. We try to find matching IDs.

	const [formData, setFormData] = useState(initialFormData);

	// Fetch job levels based on currently selected IDs
	const { data: jobLevelsData } = useJobLevels(formData.department_id, formData.job_id);
	const jobLevels = jobLevelsData?.data || [];
	const [submitError, setSubmitError] = useState(null);
	const [formValidationErrors, setFormValidationErrors] = useState({});

	const isLoading = isFetchingEmployee || isCreating || isUpdating;

	const payroll = employeeInfo && (employeeInfo.data || employeeInfo);
	const infoDepartments = (payroll && (Array.isArray(payroll.departments) ? payroll.departments : (Array.isArray(payroll.department) ? payroll.department : (Array.isArray(payroll.dep) ? payroll.dep : []))));
	const derivedDepartments = (infoDepartments && infoDepartments.length)
		? infoDepartments.map(dep => ({ value: dep.department_id || dep.id || dep.code || dep.name || '', label: dep.name || dep.label || `Department ${dep.department_id || dep.id || ''}`, budget_limit: dep.budget_limit }))
		: [{ value: '', label: 'Select Department' }];

	// Dynamic Managers from Employees List
	const { data: employeesRes } = useEmployees();
	const employees = employeesRes?.data || [];
	const dynamicManagersList = employees
		.filter(emp => emp.status === 'active' && (emp.employee_id || emp.id) !== employeeId)
		.map(emp => ({ value: emp.employee_id || emp.id, label: emp.name || emp.full_name }));

	if (employeeToEdit?.data?.department) {
		const curDep = employeeToEdit.data.department;
		if (!derivedDepartments.find(d => d.value === curDep)) {
			derivedDepartments.push({ value: curDep, label: curDep });
		}
	}

	const jobTitlesMap = {};
	if (infoDepartments && infoDepartments.length) {
		for (const dep of infoDepartments) {
			const key = dep.department_id || dep.id || dep.code || dep.name || '';
			const titles = dep.jobs || dep.job_titles || dep.jobTitles || dep.titles || dep.roles || [];
			jobTitlesMap[key] = Array.isArray(titles) && titles.length
				? titles.map(t => {
					if (!t) return { value: '', label: '' };
					if (typeof t === 'string') return { value: t, label: t };
					const titleValue = t.job_id || t.id || t.value || t.name || t.title || t.job_title || t.label || '';
					const titleLabel = t.name || t.title || t.job_title || t.label || String(titleValue);
					return { value: titleValue, label: titleLabel };
				})
				: [{ value: '', label: 'Select Job Title' }];
		}
	}
	jobTitlesMap.default = jobTitlesMap.default || [{ value: '', label: 'Select Job Title' }];

	if (employeeToEdit?.data?.job_title) {
		const empDeptKey = employeeToEdit.data.department || '';
		const empJob = employeeToEdit.data.job_title;
		if (!jobTitlesMap[empDeptKey]) jobTitlesMap[empDeptKey] = [];
		if (!jobTitlesMap[empDeptKey].find(j => j.value === empJob || j.label === empJob)) {
			jobTitlesMap[empDeptKey].unshift({ value: empJob, label: empJob });
		}
	}

	const derivedWorkLocations = [];
	const locs = (payload && (payload.locations || payload.work_locations || (payload.company && payload.company.locations))) || [];
	if (Array.isArray(locs) && locs.length) {
		for (const l of locs) {
			const val = l.id || l.location_id || l.code || l.name || '';
			const label = l.name || l.address || (val ? `Location ${val}` : 'Unknown Location');
			derivedWorkLocations.push({ value: val, label });
		}
	}
	if (!derivedWorkLocations.length) {
		derivedWorkLocations.push({ value: 'Addis Ababa Main Office', label: 'Addis Ababa Main Office' }, { value: 'Remote', label: 'Remote' });
	}

	if (employeeToEdit?.data?.work_location) {
		const curLoc = employeeToEdit.data.work_location;
		if (!derivedWorkLocations.find(l => l.value === curLoc)) {
			derivedWorkLocations.push({ value: curLoc, label: curLoc });
		}
	}

	useEffect(() => {
		if (isEditMode && employeeToEdit?.data) {
			const certifications = Array.isArray(employeeToEdit.data.certifications) && employeeToEdit.data.certifications.length
				? employeeToEdit.data.certifications.map(cert => ({
					name: cert.certification_name || cert.name || cert.cert_name || '',
					issuedBy: cert.issued_by || cert.issuedBy || cert.issued_by_name || '',
					expiryDate: cert.expiry_date || cert.expiryDate || cert.expiry || '',
					attachment: cert.attachment || null,
					_raw: cert
				}))
				: [{ name: '', issuedBy: '', expiryDate: '', attachment: null }];

			const employeeTypeMap = {
				'full_time': 'Full-time',
				'contractor': 'Contractor',
				'part_time': 'Part-time',
				'apparent': 'Apparent'
			};
			const contractTypeMap = {
				'permanent': 'Permanent',
				'fixed-term': 'Fixed-term',
				'temporary': 'Temporary'
			};
			let interval = '';
			const employeeType = employeeTypeMap[(employeeToEdit.data.employee_type || '').toLowerCase()] || '';
			if (employeeType === 'Part-time') {
				interval = 'weekly';
			}
			const convertedSchedule = { weekly: {}, biMonthly: {}, monthly: {} };
			const fmtTime = (t) => {
				if (!t) return '';
				const s = String(t);
				const isoMatch = s.match(/T(\d{2}:\d{2}):?\d{2}/);
				if (isoMatch) return isoMatch[1];
				const m = s.match(/(\d{2}:\d{2})/);
				return m ? m[1] : '';
			};
			if (Array.isArray(employeeToEdit.data.part_time_schedule)) {
				for (const row of employeeToEdit.data.part_time_schedule) {
					const weekKey = `week${row.week_number || 1}`;
					const intervalKey = 'weekly';
					if (!convertedSchedule[intervalKey][weekKey]) convertedSchedule[intervalKey][weekKey] = { days: [] };
					const cur = convertedSchedule[intervalKey][weekKey];
					const rawDay = (row.day_of_week || '').toString().trim();
					const normalizedDay = rawDay ? rawDay.charAt(0).toUpperCase() + rawDay.slice(1).toLowerCase() : rawDay;
					if (!cur.days.includes(normalizedDay)) cur.days.push(normalizedDay);
					cur[normalizedDay] = { start: fmtTime(row.start_time), end: fmtTime(row.end_time) };
				}
			}

			const d = employeeToEdit.data || {};
			const skillsFromBackend = Array.isArray(d.skills)
				? d.skills
				: (typeof d.skills === 'string' && d.skills.trim() ? d.skills.split(',').map(s => s.trim()).filter(Boolean) : []);
			const skillsFromCerts = Array.isArray(employeeToEdit.data.certifications)
				? employeeToEdit.data.certifications.map(c => c.skill_name || c.skill || null).filter(Boolean)
				: [];
			const mergedSkills = Array.from(new Set([...(skillsFromBackend || []), ...skillsFromCerts]));

			const mapDepartmentValue = (raw) => {
				if (!raw) return '';
				if (infoDepartments && infoDepartments.length) {
					const found = infoDepartments.find(dep =>
						dep.department_id === raw || dep.id === raw || dep.name === raw || dep.code === raw
					);
					if (found) return found.department_id || found.id || found.code || found.name || raw;
				}
				return raw;
			};

			const mapLocationValue = (raw) => {
				if (!raw) return '';
				const locsArr = (payload && (payload.locations || payload.work_locations || (payload.company && payload.company.locations))) || [];
				const found = locsArr.find(l => l.id === raw || l.location_id === raw || l.code === raw || l.name === raw);
				if (found) return found.id || found.location_id || found.code || found.name || raw;
				return raw;
			};

			const loadedData = {
				...initialFormData,
				full_name: d.name || d.full_name || '',
				email: d.email || '',
				phone_number: d.phone_number || d.phone || '',
				address: d.address || '',
				date_of_birth: d.date_of_birth || '',
				gender: d.gender || '',
				nationality: d.nationality || '',
				marital_status: d.marital_status || '',
				job_title: d.job_title || '',
				department: mapDepartmentValue(d.department) || '',
				work_location: mapLocationValue(d.work_location) || '',
				hire_date: d.hire_date || '',
				employee_type: employeeType,
				contract_type: contractTypeMap[(d.contract_type || '').toLowerCase()] || '',
				status: d.status || initialFormData.status,
				reports_to: d.reports_to || d.deputy_manager || '',
				national_id: d.national_id_number || d.national_id || '',
				reports_to: d.reports_to || d.deputy_manager || '',
				national_id: d.national_id_number || d.national_id || '',
				// Map IDs
				department_id: d.department_id || mapDepartmentValue(d.department),
				job_id: d.job_id || '', // If we can't map name to ID easily without full list, we might rely on user re-selecting if it's missing
				job_level_id: d.job_level_id || '',
				job_level_name: d.job_level_name || '',

				profile_photo_attachment: null,
				national_id_attachment: null,
				emergency_contacts: d.emergency_contacts?.length
					? d.emergency_contacts.map(c => ({
						name: c.contact_name || c.name || '',
						relationship: c.relationship || '',
						phone: c.phone || c.phone_number || '',
						national_id: c.national_id_number || c.national_id || '',
						attachment: c.attachment || c.national_id_attachment || null
					}))
					: [{ name: '', relationship: '', phone: '', national_id: '', attachment: null }],
				certifications,
				skills: mergedSkills,
				new_skill: '',
				payroll: { ...initialFormData.payroll, ...(d.payroll || {}) },
				part_time_schedule: Object.keys(convertedSchedule.weekly).length ? convertedSchedule : (d.part_time_schedule || []),
				interval: interval || (d.part_time_interval || ''),
				create_user_account: !!d.has_user_account,
			};
			setFormData(loadedData);
		} else if (isEditMode && fetchError) {
			setSubmitError('Employee not found or failed to load.');
		}
	}, [isEditMode, employeeToEdit, fetchError, employeeInfo]);

	const handleChange = (e) => {
		const { name, value, type, files } = e.target;
		if (type === 'file') {
			setFormData(prev => ({ ...prev, [name]: files && files[0] ? files[0] : null }));
		} else if (type === 'checkbox') {
			setFormData(prev => ({ ...prev, [name]: e.target.checked }));
		} else if (name.includes('.')) {
			const [parent, child] = name.split('.');
			setFormData(prev => ({
				...prev,
				[parent]: { ...prev[parent], [child]: type === 'number' ? parseFloat(value) : value }
			}));
		} else {
			setFormData(prev => {
				const updates = { [name]: value };

				// Handle ID updates when choosing from select
				if (name === 'department') {
					updates.department_id = value;
					updates.job_title = ''; // Reset job when department changes
					updates.job_id = '';
					updates.job_level_id = '';
				}
				if (name === 'job_title') {
					updates.job_id = value; // Value is ID
					updates.job_level_id = ''; // Reset level when job changes
					updates.job_level_name = '';
				}
				if (name === 'job_level_id') {
					// Find level name and salary
					const lvl = jobLevels.find(l => l.level_id === value);
					if (lvl) {
						updates.job_level_name = lvl.level_name;
					}
				}

				// Enterprise Budget Check logic (UI only for UX)
				if (name === 'payroll.base_salary' || name === 'department') {
					const salary = name === 'payroll.base_salary' ? parseFloat(value) : parseFloat(prev.payroll.base_salary);
					const deptId = name === 'department' ? value : prev.department;
					const dept = derivedDepartments.find(d => d.value === deptId);
					if (dept && dept.budget_limit && salary > 0) {
						// Logic simplified for UI: show warning if salary is suspiciously high or if dept is near limit
						// In real app we'd fetch current payroll but here we just warn if individual salary is > 50% of budget
						if (salary > parseFloat(dept.budget_limit) * 0.5) {
							console.warn("Budget Warning: This salary is significant compared to department limit.");
						}
					}
				}

				return { ...prev, ...updates };
			});
		}
		if (formValidationErrors[name]) setFormValidationErrors(prev => ({ ...prev, [name]: undefined }));
	};

	const handleArrayChange = (index, field, value, arrayName) => {
		setFormData(prev => {
			const newArray = [...prev[arrayName]];
			newArray[index] = { ...newArray[index], [field]: value };
			return { ...prev, [arrayName]: newArray };
		});
	};
	const addArrayItem = (arrayName, emptyItem) => setFormData(prev => ({ ...prev, [arrayName]: [...prev[arrayName], emptyItem] }));
	const removeArrayItem = (index, arrayName) => setFormData(prev => ({ ...prev, [arrayName]: prev[arrayName].filter((_, i) => i !== index) }));

	const handleAddSkill = () => {
		if (formData.new_skill.trim() && !formData.skills.includes(formData.new_skill.trim())) {
			setFormData(prev => ({ ...prev, skills: [...prev.skills, formData.new_skill.trim()], new_skill: '' }));
		}
	};
	const handleRemoveSkill = (skillToRemove) => setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));

	const validateForm = () => {
		const errors = {};
		if (!formData.full_name.trim()) errors.full_name = 'Full Name is required.';
		if (!formData.email.trim()) errors.email = 'Email is required.';
		else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = 'Invalid email.';
		if (!formData.phone_number.trim()) errors.phone_number = 'Phone Number is required.';
		if (!formData.department) errors.department = 'Department is required.';
		if (!formData.job_title) errors.job_title = 'Job Title is required.';
		if (!formData.hire_date) errors.hire_date = 'Hire Date is required.';
		if (!formData.employee_type) errors.employee_type = 'Employee Type is required.';
		if (!formData.contract_type) errors.contract_type = 'Contract Type is required.';
		if (formData.payroll.base_salary && isNaN(formData.payroll.base_salary)) errors['payroll.base_salary'] = 'Base Salary must be a number.';
		if (formData.emergency_contacts.some(c => (c.name || c.phone) && (!c.name || !c.phone))) errors.emergency_contacts = 'All emergency contacts require name & phone or leave empty.';
		setFormValidationErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setSubmitError(null);
		if (!validateForm()) {
			setSubmitError('Please correct the validation errors below.');
			window.scrollTo({ top: 0, behavior: 'smooth' });
			return;
		}

		try {
			const lookupDepartmentLabel = (val) => {
				if (!val) return val;
				const found = derivedDepartments.find(d => d.value === val || d.label === val);
				return found ? found.label : val;
			};
			const lookupJobLabel = (val) => {
				if (!val) return val;
				for (const k of Object.keys(jobTitlesMap)) {
					const arr = jobTitlesMap[k] || [];
					const found = arr.find(o => o.value === val || o.label === val);
					if (found) return found.label;
				}
				return val;
			};
			const lookupLocationLabel = (val) => {
				if (!val) return val;
				const found = derivedWorkLocations.find(l => l.value === val || l.label === val);
				return found ? found.label : val;
			};

			const submitPayload = { ...formData };
			submitPayload.department = lookupDepartmentLabel(formData.department); // Send name for legacy field
			submitPayload.job_title = lookupJobLabel(formData.job_title); // Send name for legacy field

			// IDs are already in submitPayload from formData (department_id, job_id, job_level_id)

			submitPayload.work_location = lookupLocationLabel(formData.work_location);

			const finalData = buildEmployeeFormData(submitPayload);

			if (isEditMode) await updateEmployee({ employeeId, data: finalData });
			else await createEmployee(finalData);
			alert(`Employee ${isEditMode ? 'updated' : 'added'} successfully!`);
			navigate('/hr/employees');
		} catch (err) {
			console.error(err);
			setSubmitError(`Failed to ${isEditMode ? 'update' : 'add'} employee. ${err.message || ''}`);
		}
	};

	const getFilteredJobTitles = () => jobTitlesMap[formData.department] || jobTitlesMap.default;

	return (
		<div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-inter py-12 px-4 sm:px-6 lg:px-8">
			<div className="max-w-5xl mx-auto space-y-12">
				{/* Page Header */}
				<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 animate-in fade-in slide-in-from-top-4 duration-700">
					<div>
						<Link
							to="/hr/employees"
							className="group flex items-center gap-2 text-zinc-500 hover:text-blue-600 transition-colors mb-4 text-sm font-bold uppercase tracking-widest"
						>
							<div className="p-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm group-hover:border-blue-200 dark:group-hover:border-blue-900/50">
								<ArrowLeft size={16} />
							</div>
							Back to Employee Directory
						</Link>
						<h1 className="text-4xl sm:text-5xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight flex items-center gap-4">
							<div className="p-3.5 rounded-3xl bg-blue-600 text-white shadow-xl shadow-blue-500/20">
								<User size={32} />
							</div>
							{isEditMode ? 'Modify Profile' : 'Register Talent'}
						</h1>
					</div>
				</div>

				{isLoading && (
					<div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-sm animate-pulse">
						<LoadingSpinner />
						<p className="mt-6 text-zinc-500 font-bold uppercase tracking-widest text-xs">
							{isFetchingEmployee ? 'Synchronizing Data...' : 'Processing Request...'}
						</p>
					</div>
				)}

				{submitError && (
					<div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 p-6 rounded-3xl animate-in zoom-in-95 duration-500">
						<div className="flex items-center gap-4">
							<div className="p-2 rounded-full bg-red-100 dark:bg-red-500/20">
								<AlertCircle className="text-red-600 dark:text-red-400" size={24} />
							</div>
							<div>
								<h3 className="text-sm font-black text-red-900 dark:text-red-50 uppercase tracking-widest">Entry Error</h3>
								<p className="text-red-600 dark:text-red-400/80 text-sm font-medium">{submitError}</p>
							</div>
						</div>
					</div>
				)}

				{!isLoading && (
					<form onSubmit={handleSubmit} className="space-y-10">
						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
							<PersonalDetailsForm
								formData={{ ...formData, date_of_birth: formatDate(formData.date_of_birth) }}
								handleChange={handleChange}
								formValidationErrors={formValidationErrors}
								isEditMode={isEditMode}
								mockGenders={mockGenders}
								mockMaritalStatuses={mockMaritalStatuses}
								mockNationalities={mockNationalities}
								profilePhotoUrl={isEditMode && employeeToEdit?.data?.profile_photo_url ? employeeToEdit.data.profile_photo_url : null}
								nationalIdAttachmentUrl={isEditMode && employeeToEdit?.data?.national_id_attachment ? employeeToEdit.data.national_id_attachment : null}
							/>
						</div>

						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
							<EmploymentDetailsForm
								formData={{ ...formData, hire_date: formatDate(formData.hire_date) }}
								handleChange={handleChange}
								formValidationErrors={formValidationErrors}
								mockDepartments={derivedDepartments}
								getFilteredJobTitles={getFilteredJobTitles}
								mockWorkLocations={derivedWorkLocations}
								mockEmployeeTypes={mockEmployeeTypes}
								mockContractTypes={mockContractTypes}
								mockManagers={dynamicManagersList}
								jobLevels={jobLevels}
							/>
						</div>

						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
							<EmergencyContactsForm
								formData={formData}
								handleArrayChange={handleArrayChange}
								addArrayItem={addArrayItem}
								removeArrayItem={removeArrayItem}
								formValidationErrors={formValidationErrors}
								isEditMode={isEditMode}
							/>
						</div>

						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
							<SkillsAndCertificationsForm
								formData={{
									...formData,
									certifications: formData.certifications?.map(cert => ({
										...cert,
										expiryDate: formatDate(cert.expiryDate)
									}))
								}}
								handleChange={handleChange}
								handleArrayChange={handleArrayChange}
								addArrayItem={addArrayItem}
								removeArrayItem={removeArrayItem}
								handleAddSkill={handleAddSkill}
								handleRemoveSkill={handleRemoveSkill}
								isEditMode={isEditMode}
							/>
						</div>

						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
							<PayrollDetailsForm
								formData={formData}
								handleChange={handleChange}
								formValidationErrors={formValidationErrors}
								isEditMode={isEditMode}
							/>
						</div>

						<div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-600">
							<Card className="p-8 rounded-[2.5rem] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden group">
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-6">
										<div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 group-hover:scale-110 transition-transform duration-500">
											<User size={24} className="text-blue-600 dark:text-blue-400" />
										</div>
										<div>
											<h3 className="text-xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">System Access</h3>
											<p className="text-zinc-500 text-sm font-medium mt-1">
												{isEditMode
													? "Manage system access for this employee. Enabling will create an account, disabling will remove it."
													: "Automatically provision a user account for this employee. Default password is **0000**"}
											</p>
										</div>
									</div>
									<label className="relative inline-flex items-center cursor-pointer">
										<input
											type="checkbox"
											name="create_user_account"
											checked={formData.create_user_account}
											onChange={handleChange}
											className="sr-only peer"
										/>
										<div className="w-14 h-8 bg-zinc-200 peer-focus:outline-none dark:bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
									</label>
								</div>
							</Card>
						</div>

						{/* Inline Action Buttons */}
						<div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-10 pb-20 animate-in slide-in-from-bottom-4 duration-1000">
							<Button
								type="button"
								variant="secondary"
								onClick={() => navigate('/hr/employees')}
								className="w-full sm:w-48 h-14 rounded-2xl border-zinc-200 dark:border-zinc-800 font-black text-xs uppercase tracking-widest hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all font-inter"
							>
								Discard Changes
							</Button>
							<Button
								type="submit"
								disabled={isLoading}
								className="w-full sm:w-72 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/25 transition-all flex items-center justify-center gap-3 disabled:opacity-50 font-inter"
							>
								<DollarSign size={20} />
								{isEditMode ? 'Update Profile' : 'Register Employee'}
							</Button>
						</div>
					</form>
				)}
			</div>
		</div>
	);
};

export default EmployeeFormPage;