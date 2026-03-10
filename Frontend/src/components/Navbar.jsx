import { useState, useEffect } from 'react';
import { Menu, X, Rocket, UserCircle2, Settings, LogOut, Sun, Moon } from 'lucide-react';
import useTheme from '../utils/theme';
import { API_BASE, getAuthHeaders } from '../baseApi';

const navLinks = [];

export default function App() {
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
	const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
	const [companyName, setCompanyName] = useState('');
	const [companyLogo, setCompanyLogo] = useState('');
	const [subscriptionAlert, setSubscriptionAlert] = useState(null);
	const { theme, toggle } = useTheme();

	function capitalizeFirstLetter(str) {
		if (!str) return ''; // handle empty string
		return str.charAt(0).toUpperCase() + str.slice(1);
	}



	useEffect(() => {
		let storedCompany = localStorage.getItem('company');

		if (!storedCompany) {
			const session = localStorage.getItem('session');
			console.log(session);

			if (session) {
				try {
					const sessionData = JSON.parse(session);
					// console.log(sessionData);

					storedCompany = sessionData.company; // match backend field

					// Check Subscription Satus
					if (sessionData.subscription_status === 'Expired') {
						setSubscriptionAlert({ type: 'error', message: 'Your subscription has expired. Please upgrade to continue using all features.' });
					} else if (sessionData.subscription_expires_at) {
						const expiry = new Date(sessionData.subscription_expires_at);
						const daysLeft = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));

						if (daysLeft < 0) {
							setSubscriptionAlert({ type: 'error', message: `Your subscription expired ${Math.abs(daysLeft)} days ago.` });
						} else if (daysLeft <= 7) {
							setSubscriptionAlert({ type: 'warning', message: `Your subscription expires in ${daysLeft} days.` });
						}
					}

				} catch { }
			}
		}

		// fallback
		storedCompany = storedCompany || 'Kingserp';
		setCompanyName(storedCompany);

		// fetch logo
		fetch(`${API_BASE}/sa/logo`, {
			method: 'POST',
			headers: { getAuthHeaders },
			body: JSON.stringify({ companyName: storedCompany.trim() }),
		})
			.then(res => {
				if (!res.ok) throw new Error(`API returned status ${res.status}`);
				return res.json();
			})
			.then(data => {
				if (data.logo) {
					setCompanyLogo(`https://api.yabets.dev/uploads/${data.logo}`);
				}
			})
			.catch(err => {
				console.error('Error fetching company logo:', err);
				setCompanyLogo(''); // fallback
			});
	}, []);

	// Logout handler: try to notify backend, clear client state, and redirect to login
	const handleLogout = async () => {
		try {
			const headers = typeof getAuthHeaders === 'function' ? getAuthHeaders() : (getAuthHeaders || {});
			// best-effort API call to invalidate session/token on server
			await fetch(`${API_BASE}/auth/logout`, {
				method: 'POST',
				headers,
			});
		} catch (err) {
			console.warn('Logout API call failed (continuing to clear client):', err);
		}

		// Clear client-side auth/session data
		try {
			localStorage.removeItem('session');
			localStorage.removeItem('token');
			localStorage.removeItem('company');
		} catch (e) {
			console.warn('Error clearing localStorage during logout:', e);
		}

		// Close menus
		setIsUserMenuOpen(false);
		setIsMobileMenuOpen(false);

		// Redirect to login (replace current history)
		window.location.replace('/login');
	};


	const isActiveLink = (href) => false;

	return (
		<header
			className="sticky top-0 z-50 transition-all duration-300 backdrop-blur-md"
			style={{
				background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
				backdropFilter: 'blur(20px)',
				WebkitBackdropFilter: 'blur(20px)',
				borderBottom: '1px solid rgba(139, 92, 246, 0.3)',
				boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
			}}
		>
			{/* Subscription Alert Banner */}
			{subscriptionAlert && (
				<div className={`w-full py-1.5 px-4 text-center text-xs font-bold flex items-center justify-center gap-4 ${subscriptionAlert.type === 'error'
						? 'bg-rose-600 text-white'
						: 'bg-amber-500 text-amber-950'
					}`}>
					<span>{subscriptionAlert.message}</span>
					<a href="/settings/subscription" className="underline hover:text-white/80 transition-colors uppercase tracking-wider text-[10px]">
						{subscriptionAlert.type === 'error' ? 'Renew Now' : 'Upgrade / Extend'}
					</a>
				</div>
			)}
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between h-16">
				{/* Logo and Brand Name */}
				<div className="flex-shrink-0">
					<a href="/" className="flex items-center text-2xl font-extrabold tracking-tight group">
						{companyLogo ? (
							<div className="w-10 h-10 mr-3 rounded-lg overflow-hidden ring-2 ring-violet-500/30 group-hover:ring-violet-400/60 transition-all duration-300">
								<img src={companyLogo} alt={capitalizeFirstLetter(companyName)} className="w-full h-full object-contain" />
							</div>
						) : (
							<div className="w-10 h-10 mr-3 rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
								<Rocket className="w-6 h-6 text-white transform rotate-45" />
							</div>
						)}
						<span className="bg-gradient-to-r from-violet-400 via-blue-400 to-violet-400 bg-clip-text text-transparent group-hover:from-violet-300 group-hover:via-blue-300 group-hover:to-violet-300 transition-all duration-300">
							{capitalizeFirstLetter(companyName) || "King's ERP"}
						</span>
					</a>
				</div>

				{/* Desktop Navigation */}
				<nav className="hidden md:flex flex-grow justify-center space-x-8">
					{navLinks.map(link => (
						<a
							key={link.name}
							href={link.href}
							className={`relative text-lg px-3 py-2 rounded-lg transition-all duration-300
                          ${isActiveLink(link.href)
									? 'bg-[#D8B75A] text-[#123524] font-semibold shadow-md'
									: 'text-[#D8B75A] hover:bg-[#0F3F2E]'
								}`}
						>
							{link.name}
							{isActiveLink(link.href) && (
								<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rounded-full animate-pulse"></span>
							)}
						</a>
					))}
				</nav>

				{/* User/Profile Section */}
				<div className="hidden md:flex items-center space-x-4 relative">
					<button
						onClick={() => toggle()}
						aria-label="Toggle theme"
						className="mr-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 text-violet-300 hover:text-violet-200 transition-all duration-300"
					>
						{theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
					</button>
					<button
						onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
						className="flex items-center space-x-2 text-[#D8C99B] hover:text-[#D8973C] transition"
					>
						<UserCircle2 className="w-7 h-7 text-[#D8973C]" />
						<span className="font-medium text-lg">Yabets M</span>
					</button>

					{isUserMenuOpen && (
						<div
							// Dark mode background, border, and text adjustments for the dropdown menu
							className="absolute right-0 top-full mt-2 w-48 bg-[#D8B75A] dark:bg-gray-700 rounded-lg shadow-lg py-2 ring-1 ring-[#0F3F2E] dark:ring-gray-600 ring-opacity-5"
						>
							{/* Profile Link */}
							<a
								href="/profile"
								className="flex items-center px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-lg mx-2"
							>
								<UserCircle2 className="w-5 h-5 mr-2" /> Profile
							</a>
							{/* Settings Link */}
							<a
								href="/settings"
								className="flex items-center px-4 py-2.5 text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200 rounded-lg mx-2"
							>
								<Settings className="w-5 h-5 mr-2" /> Settings
							</a>
							{/* Separator */}
							<div
								className="border-t border-white/10 my-2 mx-2"
							></div>
							{/* Logout Button */}
							<button
								type="button"
								onClick={handleLogout}
								className="flex items-center w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-700/50 dark:hover:bg-red-900/50 transition"
							>
								<LogOut className="w-5 h-5 mr-2" /> Logout
							</button>
						</div>
					)}
				</div>

				{/* Mobile Theme Toggle + Menu Button (shown on small screens) */}
				<div className="md:hidden flex items-center gap-2">
					<button
						onClick={() => toggle()}
						aria-label="Toggle theme"
						className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-violet-300 hover:text-violet-200 transition-all duration-300"
					>
						{theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
					</button>

					<button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all duration-300">
						{isMobileMenuOpen ? <X size={28} strokeWidth={2.5} /> : <Menu size={28} strokeWidth={2.5} />}
					</button>
				</div>
			</div>

			{/* Mobile Menu Content */}
			{isMobileMenuOpen && (
				<div
					className="md:hidden pb-4 shadow-lg animate-fade-in-down"
					style={{
						background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(30, 41, 59, 0.98) 100%)',
						backdropFilter: 'blur(20px)',
						WebkitBackdropFilter: 'blur(20px)',
						borderBottom: '1px solid rgba(139, 92, 246, 0.3)',
					}}
				>
					<nav className="px-2 pt-2 pb-3 space-y-1">
						{navLinks.map(link => (
							<a
								key={link.name}
								href={link.href}
								className={`block px-3 py-2.5 rounded-lg text-base font-medium transition-all duration-200
										${isActiveLink(link.href)
										? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white shadow-lg'
										: 'text-gray-300 hover:text-white hover:bg-white/10'
									}`}
								onClick={() => setIsMobileMenuOpen(false)}
							>
								{link.name}
							</a>
						))}

						<div className="border-t border-white/10 my-2"></div>
						<a href="/profile" className="flex items-center px-3 py-2.5 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-all duration-200">
							<UserCircle2 className="inline-block w-5 h-5 mr-2" /> Profile
						</a>
						<button
							type="button"
							onClick={handleLogout}
							className="flex items-center w-full text-left px-3 py-2.5 rounded-lg text-base font-medium text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all duration-200"
						>
							<LogOut className="inline-block w-5 h-5 mr-2" /> Logout
						</button>
					</nav>
				</div>
			)}
		</header>
	);
}