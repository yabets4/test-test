import { Sidebar } from './Sidebar';
import Header from './Header';
import { useAdminAuth } from '../hooks/useAdminAuth';

export default function MainLayout({ pageTitle, children, permission }) {
  const { hasPermission } = useAdminAuth();

  const isAuthorized = !permission || hasPermission(permission);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden relative">
      {/* Animated background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 dark:from-indigo-600/10 dark:to-purple-600/10 rounded-full blur-3xl animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-violet-400/20 to-fuchsia-400/20 dark:from-violet-600/10 dark:to-fuchsia-600/10 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-cyan-400/10 to-blue-400/10 dark:from-cyan-600/5 dark:to-blue-600/5 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main content area */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden relative z-10">
        {/* Header */}
        <Header pageTitle={pageTitle} />

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto custom-scrollbar">
          <div className="max-w-[1600px] mx-auto">
            {isAuthorized ? (
              children
            ) : (
              <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
                <div className="p-6 rounded-3xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30 shadow-xl shadow-rose-100 dark:shadow-none animate-in zoom-in duration-300">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /></svg>
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-tight">Access Restricted</h2>
                  </div>
                  <p className="text-sm font-medium opacity-80">You do not have the necessary clearance level to access this terminal node.</p>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
