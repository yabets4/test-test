import { Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Sidebar from './sidebar';

export default function Layout() {
	const [showFooter, setShowFooter] = useState(true);

	useEffect(() => {
		if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
			return;
		}

		const mql = window.matchMedia('(min-width: 1020px)');
		const handleChange = (e) => setShowFooter(Boolean(e.matches));

		// Set initial value
		setShowFooter(mql.matches);

		// Listen for changes. Use addEventListener when available, otherwise fallback.
		if (typeof mql.addEventListener === 'function') {
			mql.addEventListener('change', handleChange);
		} else if (typeof mql.addListener === 'function') {
			mql.addListener(handleChange);
		}

		return () => {
			if (typeof mql.removeEventListener === 'function') {
				mql.removeEventListener('change', handleChange);
			} else if (typeof mql.removeListener === 'function') {
				mql.removeListener(handleChange);
			}
		};
	}, []);

	return (
		// Main wrapper: Sets the default background and minimum height
		// Dark mode background applied here
		<div className="min-h-screen bg-white dark:bg-gray-950">
			{/* Sidebar is fixed, handled internally via mobileOpen logic */}
			<Sidebar />

			{/* Content container next to the sidebar */}
			<div className="lg:ml-64 flex flex-col min-h-screen transition-all duration-300">
				{/* Navbar */}
				<Navbar />

								{/* Main content area */}
								{/* Dark mode background applied here to cover the visible space */}
								{/* Add bottom padding when footer is hidden so mobile bottom nav doesn't
										overlap the content. `pb-20` equals 5rem (80px); adjust if needed. */}
								<main
									className={`flex-1 lg:p-4 overflow-y-auto bg-gray-100 dark:bg-gray-900 ${
										showFooter ? '' : 'pb-20'
									}`}
								>
									<Outlet />
								</main>

				{/* Footer (hidden on viewports < 1020px) */}
				{showFooter && <Footer />}
			</div>
		</div>
	);
}