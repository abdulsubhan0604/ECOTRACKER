import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import Chatbot from './components/Chatbot.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Calculator from './pages/Calculator.jsx';
import AIHub from './pages/AIHub.jsx';
import Community from './pages/Community.jsx';
import OffsetCenter from './pages/OffsetCenter.jsx';
import Profile from './pages/Profile.jsx';
import Auth from './pages/Auth.jsx';
import { apiCall } from './utils/api.js';
import { Sun, Moon, Sparkles, Leaf } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('ecotrack_token'));
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [theme, setTheme] = useState(localStorage.getItem('ecotrack_theme') || 'dark');
  
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync theme to document element class list
  useEffect(() => {
    localStorage.setItem('ecotrack_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  // Load profile and carbon logs if token is set
  const fetchUserData = async () => {
    setLoading(true);
    try {
      const [profileData, carbonHistory] = await Promise.all([
        apiCall('/auth/profile'),
        apiCall('/carbon/history')
      ]);
      setUser(profileData);
      setLogs(carbonHistory.logs);
      setSummary(carbonHistory.summary);
    } catch (err) {
      console.error("Failed to load user info:", err.message);
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleAuthSuccess = (userData, userToken) => {
    localStorage.setItem('ecotrack_token', userToken);
    setToken(userToken);
    setUser(userData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('ecotrack_token');
    setToken(null);
    setUser(null);
  };

  // Callback to award points on the client side when completing challenges
  const handlePointsAwarded = async (points) => {
    if (!user) return;
    const currentPoints = user.points + points;
    let level = user.level;
    const badges = [...user.badges];

    if (currentPoints >= 1500 && level !== 'Climate Champion') {
      level = 'Climate Champion';
      if (!badges.includes('Climate Champion Badge')) badges.push('Climate Champion Badge');
    } else if (currentPoints >= 500 && level === 'Beginner') {
      level = 'Eco Hero';
      if (!badges.includes('Eco Hero Badge')) badges.push('Eco Hero Badge');
    }

    setUser(prev => ({
      ...prev,
      points: currentPoints,
      level,
      badges
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
        <div className="w-12 h-12 border-4 border-eco-500/30 border-t-eco-500 rounded-full animate-spin mb-4" />
        <span className="text-xs text-slate-400 font-semibold tracking-wider uppercase">Loading EcoTrack AI...</span>
      </div>
    );
  }

  if (!token || !user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'Footprint Dashboard';
      case 'calculator': return 'Carbon Calculator';
      case 'ai-hub': return 'AI Hub & Reports';
      case 'community': return 'Community Center';
      case 'offset': return 'Carbon Offsetting';
      case 'profile': return 'User Settings';
      default: return 'EcoTrack AI';
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        user={user} 
        handleLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Main Layout Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-slate-50/80 dark:bg-dark-bg/85 backdrop-blur-md border-b border-slate-200/50 dark:border-dark-border/10">
          {/* Current Page Title */}
          <div className="flex items-center gap-2 pl-12 lg:pl-0">
            <span className="font-extrabold text-lg text-slate-800 dark:text-white">
              {getPageTitle()}
            </span>
          </div>

          {/* Actions & Theme Toggles */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-dark-border/30 bg-white dark:bg-dark-card hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors shadow-sm"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} className="text-yellow-500" /> : <Moon size={16} className="text-slate-600" />}
            </button>

            {/* Compact profile bubble */}
            <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => setCurrentPage('profile')}>
              <div className="w-8 h-8 rounded-xl bg-eco-500/10 text-eco-500 border border-eco-500/20 flex items-center justify-center font-bold text-xs uppercase">
                {user.username[0]}
              </div>
              <div className="hidden sm:block">
                <span className="text-xs font-bold text-slate-800 dark:text-white block leading-tight">{user.username}</span>
                <span className="text-[9px] text-slate-400 font-semibold block uppercase tracking-wider">{user.level}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Component Mounting Area */}
        <main className="flex-1 p-6 overflow-x-hidden">
          {currentPage === 'dashboard' && <Dashboard summary={summary} logs={logs} user={user} />}
          {currentPage === 'calculator' && <Calculator onLogSubmitted={fetchUserData} />}
          {currentPage === 'ai-hub' && <AIHub />}
          {currentPage === 'community' && <Community user={user} onActionComplete={handlePointsAwarded} />}
          {currentPage === 'offset' && <OffsetCenter summary={summary} user={user} onOffsetSuccessful={fetchUserData} />}
          {currentPage === 'profile' && <Profile user={user} summary={summary} logs={logs} theme={theme} setTheme={setTheme} />}
        </main>
      </div>

      {/* Global Floating AI Assistant */}
      <Chatbot />

    </div>
  );
}
