import { User, Bell, LogOut, Settings, Sun, Moon } from 'lucide-react';
import React, { useState, useRef, useEffect } from 'react';

export default function Header({ pageTitle, children }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const userMenuRef = useRef(null);
  const notificationsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-700/50 shadow-sm">
      <div className="flex items-center justify-between px-8 py-4">
        {/* Page Title */}
        <div className="flex items-center">
          <h1 className="text-2xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-700 dark:from-indigo-400 dark:via-purple-400 dark:to-violet-500 bg-clip-text text-transparent tracking-tight">
            {pageTitle}
          </h1>
        </div>

        {/* Right-hand side actions */}
        <div className="flex items-center space-x-3">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 hover:scale-105"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Notifications Button */}
          <div className="relative" ref={notificationsRef}>
            <button
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 hover:scale-105"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
            >
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </button>
            {showNotifications && (
              <div className="absolute top-full right-0 mt-3 w-96 glass-panel overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-700/50">
                  <h3 className="font-bold text-slate-900 dark:text-slate-100">Notifications</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">You have 3 unread messages</p>
                </div>
                <ul className="divide-y divide-slate-200/50 dark:divide-slate-700/50 max-h-80 overflow-y-auto custom-scrollbar">
                  <li className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          New tenant "Acme Inc." has been onboarded
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">2 minutes ago</p>
                      </div>
                    </div>
                  </li>
                  <li className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          Security patch applied to billing system
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">1 hour ago</p>
                      </div>
                    </div>
                  </li>
                  <li className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group">
                    <div className="flex items-start space-x-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          Data migration job completed successfully
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">3 hours ago</p>
                      </div>
                    </div>
                  </li>
                </ul>
                <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200/50 dark:border-slate-700/50">
                  <button className="w-full text-center text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors">
                    View all notifications
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              className="flex items-center space-x-3 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 hover:from-indigo-100 hover:to-purple-100 dark:hover:from-indigo-900/50 dark:hover:to-purple-900/50 border border-indigo-200/50 dark:border-indigo-800/50 transition-all duration-300 hover:shadow-md group"
              aria-label="User Profile"
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 group-hover:shadow-indigo-300 dark:group-hover:shadow-indigo-800 transition-shadow">
                <User size={20} className="text-white" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Admin User</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">System Administrator</p>
              </div>
            </button>
            {showUserMenu && (
              <div className="absolute top-full right-0 mt-3 w-64 glass-panel overflow-hidden shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-6 py-4 border-b border-slate-200/50 dark:border-slate-700/50">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Admin User</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">admin@erp.com</p>
                </div>
                <ul className="py-2">
                  <li className="group">
                    <button className="w-full flex items-center px-6 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <Settings size={16} className="mr-3 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors" />
                      Settings
                    </button>
                  </li>
                  <li className="group">
                    <button className="w-full flex items-center px-6 py-3 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors">
                      <LogOut size={16} className="mr-3 group-hover:transform group-hover:-translate-x-1 transition-transform" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>

          {children}
        </div>
      </div>
    </header>
  );
}
