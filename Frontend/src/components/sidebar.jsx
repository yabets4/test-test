import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight, X } from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import { moduleConfig } from "./config.js";

function capitalizeFirstLetter(str) {
  if (!str) return ''; // handle empty string
  return str.charAt(0).toUpperCase() + str.slice(1);
}
const customStyles = `
  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(-10px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes shimmer {
    0% {
      background-position: -1000px 0;
    }
    100% {
      background-position: 1000px 0;
    }
  }

  .animate-slide-in {
    animation: slideInRight 0.3s ease-out forwards;
  }

  .animate-fade-in {
    animation: fadeIn 0.2s ease-out forwards;
  }

  .glass-effect {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .glass-effect-strong {
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.15);
  }

  .gradient-border {
    position: relative;
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(59, 130, 246, 0.1));
  }

  .gradient-border::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    padding: 1px;
    background: linear-gradient(135deg, #8b5cf6, #3b82f6);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  .gradient-border:hover::before {
    opacity: 1;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, #8b5cf6, #3b82f6);
    border-radius: 10px;
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, #a78bfa, #60a5fa);
  }

  .shimmer-effect {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0) 0%,
      rgba(255, 255, 255, 0.1) 50%,
      rgba(255, 255, 255, 0) 100%
    );
    background-size: 1000px 100%;
    animation: shimmer 3s infinite;
  }
`;

// Inject styles into the document
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = customStyles;
  document.head.appendChild(styleSheet);
}


const Sidebar = () => {
  const { pathname } = useLocation();
  const { user, hasPermission } = useAuth(); // Use Auth Context
  const [expandedModule, setExpandedModule] = useState(null);
  const [mobileActiveModule, setMobileActiveModule] = useState(null);
  const [openSubfolders, setOpenSubfolders] = useState({});
  const [companyName, setCompanyName] = useState("King's"); // default fallback



  const [filteredModules, setFilteredModules] = useState({});

  useEffect(() => {
    // Don't filter if user or hasPermission isn't available yet
    if (!user || !hasPermission) {
      setFilteredModules(moduleConfig);
      return;
    }

    // Filter modules based on permissions
    const filterLinks = (links) => {
      return links.reduce((acc, link) => {
        // Check if link has a permission requirement
        if (link.permission && !hasPermission(link.permission)) {
          return acc;
        }

        // If it has children, filter them recursively
        if (link.children) {
          const filteredChildren = filterLinks(link.children);
          if (filteredChildren.length > 0) {
            acc.push({ ...link, children: filteredChildren });
          }
        } else {
          // No children, just add it (if permission check passed)
          acc.push(link);
        }
        return acc;
      }, []);
    };

    const newModules = {};
    Object.entries(moduleConfig).forEach(([key, config]) => {
      // Filter internal links
      const visibleLinks = filterLinks(config.links);

      // Only show module if it has at least one visible link
      if (visibleLinks.length > 0) {
        newModules[key] = { ...config, links: visibleLinks };
      }
    });
    setFilteredModules(newModules);
  }, [user, hasPermission]); // Re-run when user/permissions change

  // Fetch company name from localStorage or session
  useEffect(() => {
    let storedCompany = localStorage.getItem('company');

    if (!storedCompany) {
      const session = localStorage.getItem('session');
      if (session) {
        try {
          const sessionData = JSON.parse(session);
          storedCompany = sessionData.companyName || sessionData.company; // match backend field
          storedCompany = capitalizeFirstLetter(storedCompany)
        } catch { }
      }
    }

    if (storedCompany) setCompanyName(storedCompany);
  }, []);

  // Effect to automatically expand the module related to the current path
  useEffect(() => {
    let foundModuleKey = null;
    for (const key in moduleConfig) {
      if (pathname.startsWith(moduleConfig[key].basePath)) {
        foundModuleKey = key;
        break;
      }
    }
    setExpandedModule(foundModuleKey);

    // Also open relevant subfolders if the path matches a child
    const newOpenSubfolders = {};
    Object.values(moduleConfig).forEach(module => {
      if (module.links) {
        module.links.forEach(link => {
          if (link.children) {
            if (link.children.some(child => pathname.startsWith(child.path))) {
              newOpenSubfolders[link.label] = true;
            }
          }
        });
      }
    });
    setOpenSubfolders(newOpenSubfolders);

  }, [pathname]);

  // Toggle for main modules
  const toggleModule = (key) => {
    setExpandedModule((prev) => (prev === key ? null : key));
  };

  // Toggle for nested sub-folders
  const toggleSubfolder = (label) => {
    setOpenSubfolders((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  // Effect to manage body overflow when mobile module sheet is open
  useEffect(() => {
    document.body.style.overflow = mobileActiveModule ? "hidden" : "";
    return () => (document.body.style.overflow = "");
  }, [mobileActiveModule]);

  // Recursive function to render links and nested children
  const renderLinks = (links, level = 0) => {
    return links.map((link) => {
      if (link.children) {
        const isOpen = openSubfolders[link.label];
        const LinkIcon = link.icon; // Use specific icon if provided

        return (
          <div key={link.label} className="mt-1">
            <button
              onClick={() => toggleSubfolder(link.label)}
              className={`
                flex items-center justify-between w-full px-3 py-2.5 text-left text-sm rounded-lg 
                transition-all duration-200 ease-out group relative overflow-hidden
                ${isOpen
                  ? 'glass-effect text-white shadow-md'
                  : 'text-gray-400 hover:text-white hover:glass-effect'
                }
              `}
              style={{ paddingLeft: `${12 + level * 12}px` }}
            >
              {/* Subtle gradient on hover */}
              <div className={`
                absolute inset-0 bg-gradient-to-r from-violet-600/10 to-blue-600/10
                opacity-0 group-hover:opacity-100 transition-opacity duration-200
                ${isOpen ? 'opacity-100' : ''}
              `} />

              <span className="flex items-center gap-2 relative z-10">
                {LinkIcon && (
                  <div className={`
                    p-1 rounded-md transition-all duration-200
                    ${isOpen
                      ? 'bg-violet-500/20 text-violet-300'
                      : 'text-gray-500 group-hover:text-violet-400'
                    }
                  `}>
                    <LinkIcon className="w-4 h-4" />
                  </div>
                )}
                <span className="font-medium">{link.label}</span>
              </span>

              <div className="relative z-10">
                {isOpen ? (
                  <ChevronDown className="w-4 h-4 text-violet-400 transition-transform duration-200" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-violet-400 transition-all duration-200" />
                )}
              </div>
            </button>

            {isOpen && (
              <div className="ml-2 mt-1 space-y-1 animate-slide-in">
                {renderLinks(link.children, level + 1)}
              </div>
            )}
          </div>
        );
      }

      // Render individual NavLink
      return (
        <NavLink
          to={link.path}
          key={link.path}
          end
          className={({ isActive }) =>
            `
              block px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ease-out
              group relative overflow-hidden
              ${isActive
              ? 'glass-effect-strong text-white font-semibold shadow-md shadow-violet-500/20'
              : 'text-gray-400 hover:text-white hover:glass-effect'
            }
            `
          }
          style={{ paddingLeft: `${12 + level * 12}px` }}
          onClick={() => setMobileActiveModule(null)}
        >
          {({ isActive }) => (
            <>
              {/* Active indicator gradient */}
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-500 to-blue-500 rounded-r" />
              )}

              {/* Hover gradient background */}
              <div className={`
                absolute inset-0 bg-gradient-to-r from-violet-600/10 to-blue-600/10
                opacity-0 group-hover:opacity-100 transition-opacity duration-200
                ${isActive ? 'opacity-100' : ''}
              `} />

              <span className="flex items-center gap-2 relative z-10">
                {link.icon && (
                  <div className={`
                    p-1 rounded-md transition-all duration-200
                    ${isActive
                      ? 'bg-gradient-to-br from-violet-500 to-blue-500 text-white'
                      : 'text-gray-500 group-hover:text-violet-400'
                    }
                  `}>
                    <link.icon className="w-4 h-4" />
                  </div>
                )}
                <span className={isActive ? 'font-semibold' : 'font-medium'}>
                  {link.label}
                </span>
              </span>
            </>
          )}
        </NavLink>
      );
    });
  };


  return (
    <>
      {/* Sidebar (desktop only) */}
      <aside
        className="hidden lg:block fixed top-0 left-0 h-screen w-72 z-[99] overflow-hidden"
        style={{
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        }}
      >
        {/* Decorative gradient overlay */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'radial-gradient(circle at top right, rgba(139, 92, 246, 0.3), transparent 50%), radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.3), transparent 50%)'
          }}
        />

        {/* Border gradient */}
        <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-violet-500 via-blue-500 to-violet-500 opacity-60" />

        <div className="relative h-full flex flex-col p-6">
          {/* Header Section */}
          <div className="mb-8">
            <div className="glass-effect-strong rounded-2xl p-6 text-center relative overflow-hidden group">
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              <h2 className="text-3xl font-bold relative z-10">
                <span className="bg-gradient-to-r from-violet-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  {companyName}
                </span>
                <span className="block text-lg font-light mt-1 bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
                  ERP System
                </span>
              </h2>
            </div>
          </div>

          {/* Navigation Section */}
          <nav className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2">
            {Object.entries(filteredModules).map(([key, config]) => {
              const Icon = config.icon;
              const isOpen = expandedModule === key;

              return (
                <div key={key} className="animate-fade-in">
                  <button
                    onClick={() => toggleModule(key)}
                    className={`
                      flex items-center justify-between w-full px-4 py-3.5 rounded-xl
                      transition-all duration-300 ease-out group relative overflow-hidden
                      ${isOpen
                        ? 'glass-effect-strong shadow-lg shadow-violet-500/20'
                        : 'hover:glass-effect'
                      }
                    `}
                  >
                    {/* Background gradient on hover */}
                    <div className={`
                      absolute inset-0 bg-gradient-to-r from-violet-600/20 to-blue-600/20 
                      opacity-0 group-hover:opacity-100 transition-opacity duration-300
                      ${isOpen ? 'opacity-100' : ''}
                    `} />

                    <span className="flex items-center gap-3 text-base font-semibold relative z-10">
                      <div className={`
                        p-2 rounded-lg transition-all duration-300
                        ${isOpen
                          ? 'bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg'
                          : 'bg-white/10 group-hover:bg-white/20'
                        }
                      `}>
                        <Icon className={`
                          w-5 h-5 transition-colors duration-300
                          ${isOpen ? 'text-white' : 'text-violet-300 group-hover:text-blue-300'}
                        `} />
                      </div>
                      <span className={`
                        transition-colors duration-300
                        ${isOpen
                          ? 'text-white'
                          : 'text-gray-300 group-hover:text-white'
                        }
                      `}>
                        {config.label}
                      </span>
                    </span>

                    <div className="relative z-10">
                      {isOpen ? (
                        <ChevronDown className="w-5 h-5 text-violet-300 transition-transform duration-300" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-violet-300 transition-all duration-300" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="ml-3 mt-2 space-y-1 animate-slide-in">
                      {renderLinks(config.links)}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Footer decoration */}
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="text-center text-xs text-gray-500">
              <p className="flex items-center justify-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                System Active
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] p-3 pb-safe"
        style={{
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(139, 92, 246, 0.3)',
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.3)',
        }}
      >
        <div className="flex justify-around items-center max-w-screen-xl mx-auto">
          {Object.entries(filteredModules).map(([key, config]) => {
            const Icon = config.icon;
            const isActive = mobileActiveModule === key || pathname.startsWith(config.basePath);

            return (
              <button
                key={key}
                onClick={() => setMobileActiveModule((prev) => (prev === key ? null : key))}
                className={`
                  flex flex-col items-center px-3 py-2 rounded-xl transition-all duration-300 
                  relative group min-w-[60px]
                  ${isActive ? 'scale-105' : 'scale-100'}
                `}
                aria-label={config.label}
              >
                {/* Active background glow */}
                {isActive && (
                  <div
                    className="absolute inset-0 rounded-xl opacity-20"
                    style={{
                      background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.4), rgba(59, 130, 246, 0.4))',
                      filter: 'blur(8px)',
                    }}
                  />
                )}

                {/* Icon container */}
                <div className={`
                  p-2 rounded-lg transition-all duration-300 relative
                  ${isActive
                    ? 'bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/30'
                    : 'bg-white/5 group-hover:bg-white/10'
                  }
                `}>
                  <Icon className={`
                    w-5 h-5 transition-colors duration-300
                    ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-violet-300'}
                  `} />
                </div>

                {/* Label */}
                <span className={`
                  mt-1 text-[10px] font-medium transition-colors duration-300 truncate max-w-[60px]
                  ${isActive
                    ? 'text-white'
                    : 'text-gray-400 group-hover:text-gray-300'
                  }
                `}>
                  {capitalizeFirstLetter(config.label.split(' ')[0])}
                </span>

                {/* Active indicator dot */}
                {isActive && (
                  <div className="absolute -top-1 w-1.5 h-1.5 bg-gradient-to-r from-violet-400 to-blue-400 rounded-full animate-pulse" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile module sheet */}
      {mobileActiveModule && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileActiveModule(null)}
            aria-hidden="true"
          />
          <div
            className="fixed bottom-20 left-3 right-3 rounded-2xl p-4 z-[101] max-h-[65vh] overflow-auto custom-scrollbar animate-slide-in"
            style={{
              background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(30, 41, 59, 0.98) 100%)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                {React.createElement(moduleConfig[mobileActiveModule].icon, {
                  className: "w-5 h-5 text-violet-400"
                })}
                <h3 className="text-base font-semibold text-white">
                  {moduleConfig[mobileActiveModule].label}
                </h3>
              </div>
              <button
                onClick={() => setMobileActiveModule(null)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors duration-200 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Links */}
            <div className="space-y-1">
              {renderLinks(moduleConfig[mobileActiveModule].links)}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Sidebar;


