import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useSelf } from '../hr/hooks/useSelf';
import {
	User, Clock, Settings, Briefcase, DollarSign, FileText, Activity,
	CreditCard, Award, ChevronRight, Download, Sun, Moon, Phone,
	Mail, MapPin, Wrench, Calendar, Code, Check, X, LogIn,
	History, Zap, Bell, Key, CircleCheck, ShieldCheck, Sparkles,
	Camera, ExternalLink, Globe, Shield, UserCheck, Layers
} from 'lucide-react';

// Reusable Panel component with a consistent glassmorphic card style.
const ProfilePanel = ({ title, icon: Icon, children, delay = 0 }) => (
	<motion.div
		initial={{ opacity: 0, y: 20 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ duration: 0.5, delay }}
		className="relative group h-full"
	>
		<div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-[2.5rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
		<div className="relative bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] overflow-hidden h-full">
			<div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />

			<div className="flex items-center gap-4 mb-8">
				<div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
					<Icon className="w-6 h-6" />
				</div>
				<h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{title}</h3>
			</div>
			<div className="relative z-10">
				{children}
			</div>
		</div>
	</motion.div>
);

// Reusable information display component with an icon.
const InfoItem = ({ label, value, icon: Icon, valueColorClass = '' }) => (
	<div className="flex items-start group/item">
		<div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 group-hover/item:text-indigo-500 group-hover/item:bg-indigo-500/10 transition-all duration-300 mr-4 flex-shrink-0">
			<Icon className="w-4 h-4" />
		</div>
		<div className="min-w-0">
			<p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-0.5">{label}</p>
			<p className={`text-sm font-bold truncate text-slate-700 dark:text-slate-200 ${valueColorClass}`}>{value}</p>
		</div>
	</div>
);

// The main Profile component.
const Profile = () => {
	const { data: profileRes, isLoading, error } = useSelf();

	// Normalize different possible response shapes and provide defaults
	const profileDataRaw = profileRes?.data || profileRes || {};
	const profileData = profileDataRaw.personalInfo ? profileDataRaw : (
		profileDataRaw.profile ? {
			personalInfo: {
				fullName: profileDataRaw.profile.name || null,
				gender: profileDataRaw.employee?.gender || null,
				dateOfBirth: profileDataRaw.employee?.date_of_birth || null,
				maritalStatus: profileDataRaw.employee?.marital_status || null,
				contact: {
					personalPhone: profileDataRaw.profile.phone || null,
					personalEmail: profileDataRaw.profile.email || null
				},
				profilePhoto: profileDataRaw.employee?.profile_photo_url || null,
				emergencyContact: profileDataRaw.emergencyContacts?.[0]?.contact_name || null,
			},
			employmentDetails: {
				employeeId: profileDataRaw.employee?.employee_id || null,
				jobTitle: profileDataRaw.employmentDetails?.job_title || profileDataRaw.employee?.job_title || null,
				department: profileDataRaw.employmentDetails?.department || profileDataRaw.employee?.department || null,
				workLocation: profileDataRaw.employmentDetails?.work_location || profileDataRaw.employee?.work_location || null,
				hireDate: profileDataRaw.employmentDetails?.hire_date || profileDataRaw.employee?.hire_date || null,
				employmentType: profileDataRaw.employmentDetails?.employee_type || null,
			},
			payrollSummary: {
				netSalary: profileDataRaw.employmentDetails?.base_salary ? `$${Number(profileDataRaw.employmentDetails.base_salary).toLocaleString()}` : null,
			},
			securityAndPrefs: { theme: 'dark', notifications: { email: true, inApp: true, sms: false }, twoFactorEnabled: false },
			performanceSnapshot: {
				attendance: '98%', // Placeholder if not in DB
				timesheets: 'SYNCED',
				taskCompletionRate: '95%',
				bonuses: '$0.00'
			},
			documents: [],
			skillsAndCerts: profileDataRaw.skillsCerts?.map(s => ({
				name: s.skill_name || s.certification_name,
				level: s.expiry_date ? 'CERTIFIED' : 'CORE'
			})) || [],
			leaveBalances: profileDataRaw.leaveBalances || [],
		} : {}
	);

	const [theme, setTheme] = useState(profileData.securityAndPrefs?.theme || 'dark');

	useEffect(() => {
		if (profileData && profileData.securityAndPrefs && profileData.securityAndPrefs.theme) {
			setTheme(profileData.securityAndPrefs.theme);
		}
	}, [profileData]);

	const toggleTheme = () => {
		setTheme(prev => prev === 'light' ? 'dark' : 'light');
	};

	useEffect(() => {
		document.documentElement.className = theme;
	}, [theme]);

	if (isLoading) {
		return (
			<div className="flex flex-col min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 font-outfit">
				<LoadingSpinner size="lg" />
				<p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-sm animate-pulse">Syncing Profile Data...</p>
			</div>
		);
	}

	if (error) {
		return (
			<div className="flex flex-col min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 font-outfit p-8">
				<div className="p-8 rounded-[2rem] bg-rose-500/10 border border-rose-500/20 text-center max-w-md">
					<X className="w-12 h-12 text-rose-500 mx-auto mb-4" />
					<h2 className="text-xl font-black text-rose-600 mb-2 uppercase tracking-tight">System Access Failure</h2>
					<p className="text-rose-500/80 font-medium">Unable to decrypt profile telemetry. Please verify connection credentials.</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-outfit p-4 md:p-8 lg:p-12 selection:bg-indigo-500/30">
			<div className="max-w-7xl mx-auto space-y-12">

				{/* Profile Header Banner */}
				<motion.div
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					className="relative rounded-[3rem] overflow-hidden shadow-2xl shadow-indigo-500/10"
				>
					{/* Animated Background Content */}
					<div className="absolute inset-0 bg-slate-900">
						<div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 opacity-60 mix-blend-overlay" />
						<div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[120px] opacity-20 -mr-48 -mt-48" />
						<div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500 rounded-full blur-[100px] opacity-20 -ml-40 -mb-40" />
						<div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
					</div>

					<div className="relative z-10 px-8 py-12 md:px-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-12">
						<div className="flex flex-col md:flex-row items-center gap-10 text-center md:text-left">
							<div className="relative group">
								<div className="absolute -inset-1.5 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full blur opacity-40 group-hover:opacity-100 transition duration-500" />
								<div className="relative h-40 w-40 rounded-full border-[6px] border-white/10 overflow-hidden shadow-2xl cursor-pointer">
									<img
										src={profileData.personalInfo?.profilePhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profileData.personalInfo?.fullName}`}
										alt="Profile"
										className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
									/>
									<div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
										<Camera className="text-white w-8 h-8" />
									</div>
								</div>
								<div className="absolute bottom-2 right-2 p-3 bg-white dark:bg-slate-900 rounded-2xl shadow-xl text-indigo-500 border border-slate-100 dark:border-slate-800">
									<ShieldCheck className="w-5 h-5" />
								</div>
							</div>

							<div className="space-y-4">
								<div className="space-y-1">
									<div className="flex items-center justify-center md:justify-start gap-3">
										<h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter">
											{profileData.personalInfo?.fullName || '—'}
										</h1>
										<Sparkles className="w-6 h-6 text-yellow-400 animate-pulse hidden md:block" />
									</div>
									<p className="text-xl md:text-2xl font-bold text-indigo-200/80 tracking-tight">
										{profileData.employmentDetails?.jobTitle || 'Unassigned Role'}
									</p>
								</div>
								<div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
									<span className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
										<Globe className="w-3 h-3 text-indigo-300" />
										{profileData.employmentDetails?.workLocation || 'REMOTE'}
									</span>
									<span className="px-4 py-1.5 rounded-full bg-indigo-500 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-indigo-500/40">
										<UserCheck className="w-3 h-3" />
										Verified Agent
									</span>
								</div>
							</div>
						</div>

						<div className="flex flex-col sm:flex-row gap-4">
							<motion.button
								whileHover={{ y: -4 }}
								whileTap={{ scale: 0.95 }}
								className="group flex items-center gap-3 px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-[1.5rem] text-white transition-all duration-300 shadow-xl"
							>
								<div className="p-2 rounded-xl bg-white/10 group-hover:bg-indigo-500 transition-colors">
									<Mail className="w-5 h-5 text-white" />
								</div>
								<div className="text-left">
									<p className="text-[10px] font-black uppercase tracking-widest opacity-60">System Email</p>
									<p className="text-sm font-bold">{profileData.personalInfo?.contact?.personalEmail || '—'}</p>
								</div>
							</motion.button>

							<motion.button
								whileHover={{ y: -4 }}
								whileTap={{ scale: 0.95 }}
								className="group flex items-center gap-3 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-[1.5rem] text-white transition-all duration-300 shadow-xl shadow-indigo-900/40 border border-indigo-400/30"
							>
								<div className="p-2 rounded-xl bg-white/10 group-hover:bg-white/20 transition-colors">
									<Key className="w-5 h-5 text-white" />
								</div>
								<div className="text-left">
									<p className="text-[10px] font-black uppercase tracking-widest opacity-60">Auth System</p>
									<p className="text-sm font-bold">Access Portal</p>
								</div>
							</motion.button>
						</div>
					</div>
				</motion.div>

				{/* Action Bar (Theme / Notifications) */}
				<div className="flex items-center justify-between px-4">
					<div className="flex items-center gap-4">
						<h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
							Environment Settings
							<div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
						</h2>
					</div>
					<div className="flex items-center gap-4">
						<span className="text-xs font-black uppercase tracking-widest text-slate-400 hidden sm:block">Atmosphere: {theme}</span>
						<button
							onClick={toggleTheme}
							className="relative w-16 h-8 rounded-full p-1 bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 transition-colors duration-500 overflow-hidden group"
						>
							<motion.div
								animate={{ x: theme === 'dark' ? 32 : 0 }}
								transition={{ type: "spring", stiffness: 500, damping: 30 }}
								className="w-6 h-6 rounded-full bg-white dark:bg-indigo-500 shadow-lg flex items-center justify-center relative z-10"
							>
								{theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-white" /> : <Sun className="w-3.5 h-3.5 text-yellow-500" />}
							</motion.div>
							<div className="absolute inset-0 bg-gradient-to-r from-yellow-100 to-indigo-900 opacity-0 group-hover:opacity-20 transition-opacity" />
						</button>
					</div>
				</div>

				{/* Dashboard Grid */}
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

					{/* Main Column */}
					<div className="lg:col-span-8 space-y-10">

						<div className="grid grid-cols-1 md:grid-cols-2 gap-10">
							<ProfilePanel title="Personal Identity" icon={User} delay={0.1}>
								<div className="grid grid-cols-1 gap-6">
									<InfoItem label="Legal Gender" value={profileData.personalInfo?.gender || 'NOT SPECIFIED'} icon={User} />
									<InfoItem label="Chronological Origin" value={profileData.personalInfo?.dateOfBirth || 'UNKNOWN'} icon={Calendar} />
									<InfoItem label="Social Status" value={profileData.personalInfo?.maritalStatus || 'SINGLE'} icon={UserCheck} />
									<InfoItem label="Emergency Backup" value={profileData.personalInfo?.emergencyContact || 'UNLINKED'} icon={Phone} />
								</div>
							</ProfilePanel>

							<ProfilePanel title="Core Performance" icon={Activity} delay={0.2}>
								<div className="grid grid-cols-1 gap-6">
									<div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 mb-2">
										<InfoItem label="Attendance Velocity" value={profileData.performanceSnapshot?.attendance || '100%'} icon={Zap} valueColorClass="text-emerald-500" />
									</div>
									<InfoItem label="Active Timesheets" value={profileData.performanceSnapshot?.timesheets || 'SYNCED'} icon={Clock} />
									<InfoItem label="Task Success Rate" value={profileData.performanceSnapshot?.taskCompletionRate || 'MAX'} icon={Check} />
									<InfoItem label="System Rewards" value={profileData.performanceSnapshot?.bonuses || '$0.00'} icon={Award} valueColorClass="text-yellow-600 dark:text-yellow-400" />
								</div>
							</ProfilePanel>
						</div>

						<ProfilePanel title="Governance & Financials" icon={Shield} delay={0.3}>
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
								<InfoItem label="Agent Identification" value={profileData.employmentDetails?.employeeId || '—'} icon={Briefcase} />
								<InfoItem label="Strategic Unit" value={profileData.employmentDetails?.department || '—'} icon={Layers} />
								<InfoItem label="Activation Date" value={profileData.employmentDetails?.hireDate || '—'} icon={Calendar} />
								<InfoItem label="Operational Node" value={profileData.employmentDetails?.workLocation || '—'} icon={MapPin} />
								<InfoItem label="Contract Architecture" value={profileData.employmentDetails?.employmentType || 'FULL_TIME'} icon={FileText} />
								<div className="p-4 rounded-2xl bg-indigo-500 shadow-xl shadow-indigo-500/20 text-white">
									<InfoItem label="Current Net Liquidity" value={profileData.payrollSummary?.netSalary || 'SECURE'} icon={DollarSign} valueColorClass="text-white" />
								</div>
							</div>
						</ProfilePanel>
					</div>

					{/* Sidebar Column */}
					<div className="lg:col-span-4 space-y-10">

						{/* Security Config */}
						<ProfilePanel title="Security Ops" icon={Settings} delay={0.4}>
							<div className="space-y-4">
								{[
									{ title: "Authentication", sub: "Rotate Access Keys", icon: Key, action: <ChevronRight size={18} /> },
									{ title: "2FA Protocol", sub: "Double Layer Defense", icon: ShieldCheck, toggle: true }
								].map((item, i) => (
									<div key={i} className="group/sec flex items-center justify-between p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 transition-all duration-300">
										<div className="flex items-center gap-4">
											<div className="p-3 rounded-2xl bg-white dark:bg-slate-900 shadow-sm text-slate-400 group-hover/sec:text-indigo-500 transition-colors">
												<item.icon size={20} />
											</div>
											<div>
												<p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">{item.title}</p>
												<p className="text-[10px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-widest">{item.sub}</p>
											</div>
										</div>
										{item.toggle ? (
											<label className="relative inline-flex items-center cursor-pointer">
												<input type="checkbox" checked={!!profileData.securityAndPrefs?.twoFactorEnabled} readOnly className="sr-only peer" />
												<div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
											</label>
										) : (
											<button className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-400 group-hover/sec:text-white group-hover/sec:bg-indigo-500 transition-all">
												{item.action}
											</button>
										)}
									</div>
								))}
							</div>
						</ProfilePanel>

						{/* Assets & Intelligence */}
						<ProfilePanel title="Archives & Intelligence" icon={FileText} delay={0.5}>
							<div className="space-y-6">
								<div>
									<h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Verified Documentation</h4>
									<div className="space-y-3">
										{(profileData.documents || [
											{ name: 'Onboarding Protocol', status: 'Approved' },
											{ name: 'Security Clearance', status: 'Pending' }
										]).map((doc, index) => (
											<div key={index} className="group/doc flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 hover:border-emerald-500/30 transition-all duration-300">
												<div className="flex items-center gap-3">
													<FileText className="w-4 h-4 text-emerald-500" />
													<span className="text-xs font-bold text-slate-700 dark:text-slate-200">{doc.name}</span>
												</div>
												<div className="flex items-center gap-2">
													<span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-md ${doc.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
														{doc.status}
													</span>
													<Download className="w-4 h-4 text-slate-400 hover:text-indigo-500 transition-colors cursor-pointer" />
												</div>
											</div>
										))}
									</div>
								</div>

								<div className="pt-4">
									<h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Cognitive Matrix (Skills)</h4>
									<div className="flex flex-wrap gap-2">
										{(profileData.skillsAndCerts || [
											{ name: 'Neural Logic', level: 'EXPERT' },
											{ name: 'System Arch', level: 'CORE' },
											{ name: 'Ops Management', level: 'ADVANCED' }
										]).map((item, index) => (
											<div key={index} className="flex flex-col p-3 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 group hover:bg-indigo-500 transition-all duration-300">
												<span className="text-xs font-black text-slate-800 dark:text-white group-hover:text-white">{item.name}</span>
												<span className="text-[9px] font-black text-indigo-500 dark:text-indigo-400 group-hover:text-white/60 uppercase tracking-widest mt-1">{item.level}</span>
											</div>
										))}
									</div>
								</div>
							</div>
						</ProfilePanel>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Profile;