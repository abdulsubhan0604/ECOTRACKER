import React from 'react';
import { 
  LayoutDashboard, 
  Calculator, 
  Sparkles, 
  Users, 
  Leaf, 
  User, 
  LogOut,
  Zap,
  Flame,
  Menu,
  X
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, user, handleLogout, sidebarOpen, setSidebarOpen }) {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'calculator', name: 'Carbon Calculator', icon: Calculator },
    { id: 'ai-hub', name: 'AI Insights Hub', icon: Sparkles },
    { id: 'community', name: 'Community Center', icon: Users },
    { id: 'offset', name: 'Offset Center', icon: Leaf },
    { id: 'profile', name: 'User Profile', icon: User },
  ];

  const getLevelColor = (level) => {
    switch (level) {
      case 'Climate Champion': return 'text-purple-400 border-purple-500/30 bg-purple-500/10';
      case 'Eco Hero': return 'text-teal-400 border-teal-500/30 bg-teal-500/10';
      default: return 'text-eco-400 border-eco-500/30 bg-eco-500/10';
    }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border text-slate-800 dark:text-dark-text shadow-md"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop for mobile */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200/50 dark:border-dark-border/40 
        bg-white/95 dark:bg-dark-card/95 backdrop-blur-md flex flex-col justify-between p-6
        transition-transform duration-300 ease-in-out lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="flex items-center gap-3 px-2 py-4 mb-6">
            <div className="p-2.5 rounded-xl bg-eco-500 text-white shadow-md shadow-eco-500/20">
              <Leaf size={24} className="stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight text-slate-800 dark:text-white">
                EcoTrack <span className="text-eco-500">AI</span>
              </h1>
              <span className="text-[10px] text-slate-400 dark:text-dark-muted font-medium uppercase tracking-wider block -mt-1">
                Save the Planet
              </span>
            </div>
          </div>

          {/* User Score Summary inside Sidebar */}
          {user && (
            <div className="p-4 rounded-2xl mb-6 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-dark-border/20">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-slate-500 dark:text-dark-muted font-medium">Rank Level</span>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getLevelColor(user.level)}`}>
                  {user.level}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Zap size={16} className="text-yellow-500 fill-yellow-500" />
                  <span className="text-lg font-bold text-slate-800 dark:text-white">{user.points}</span>
                  <span className="text-xs text-slate-400">pts</span>
                </div>
                <div className="flex items-center gap-1">
                  <Flame size={16} className="text-orange-500 fill-orange-500" />
                  <span className="text-sm font-semibold text-slate-800 dark:text-white">{user.dailyStreak}</span>
                  <span className="text-xs text-slate-400">streak</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1.5 flex-1 overflow-y-auto pr-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
                    ${isActive 
                      ? 'bg-eco-500 text-white shadow-md shadow-eco-500/25' 
                      : 'text-slate-600 dark:text-dark-muted hover:bg-slate-100 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white'
                    }
                  `}
                >
                  <Icon size={18} className={isActive ? 'animate-pulse' : ''} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Logout Section */}
          {user && (
            <div className="pt-4 border-t border-slate-200/50 dark:border-dark-border/40">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 transition-all duration-200"
              >
                <LogOut size={18} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
