import React, { useState } from 'react';
import { Leaf, Mail, Lock, User, AlertCircle, Sparkles } from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let data;
      if (isLogin) {
        data = await apiCall('/auth/login', 'POST', { email, password });
      } else {
        data = await apiCall('/auth/register', 'POST', { username, email, password });
      }
      onAuthSuccess(data.user, data.token);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      // Simulate Google credentials retrieval, sending payload to backend google-login endpoint
      const name = isLogin ? "Google Eco User" : "Eco Explorer";
      const data = await apiCall('/auth/google-login', 'POST', {
        email: "google.eco.explorer@gmail.com",
        name,
        googleId: "mock_google_id_10928301"
      });
      onAuthSuccess(data.user, data.token);
    } catch (err) {
      setError(err.message || 'Google Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-6 bg-slate-50 dark:bg-dark-bg transition-colors duration-200">
      {/* Background shapes for layout glow */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-eco-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-2xl relative border border-slate-200/50 dark:border-dark-border/40 z-10">
        
        {/* Brand Logo Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="p-3.5 rounded-2xl bg-eco-500 text-white shadow-lg shadow-eco-500/20 mb-3 animate-pulse">
            <Leaf size={32} className="stroke-[2.5]" />
          </div>
          <h1 className="font-extrabold text-2xl tracking-tight text-slate-800 dark:text-white">
            Welcome to <span className="text-eco-500">EcoTrack AI</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 max-w-[280px]">
            "Measure Today, Improve Tomorrow, Save the Planet."
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 dark:bg-slate-900/60 p-1.5 rounded-xl mb-6 border border-slate-200/40 dark:border-dark-border/10">
          <button
            onClick={() => { setIsLogin(true); setError(""); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${isLogin ? 'bg-white dark:bg-dark-card text-eco-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-dark-muted hover:text-slate-800 dark:hover:text-white'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(""); }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${!isLogin ? 'bg-white dark:bg-dark-card text-eco-600 dark:text-white shadow-sm' : 'text-slate-500 dark:text-dark-muted hover:text-slate-800 dark:hover:text-white'}`}
          >
            Create Account
          </button>
        </div>

        {/* Errors display */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2 animate-shake">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1.5 uppercase tracking-wider">Username</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><User size={16} /></span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="john_doe"
                  className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-dark-border/20 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-eco-500 dark:focus:border-eco-400 transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1.5 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Mail size={16} /></span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-dark-border/20 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-eco-500 dark:focus:border-eco-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1.5 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Lock size={16} /></span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-dark-border/20 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none focus:border-eco-500 dark:focus:border-eco-400 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-eco-500 hover:bg-eco-600 active:scale-[0.98] text-white py-3 rounded-xl font-bold text-xs transition-all shadow-md shadow-eco-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : isLogin ? 'Sign In' : 'Register Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6 flex items-center">
          <div className="flex-grow border-t border-slate-200 dark:border-dark-border/30"></div>
          <span className="flex-shrink mx-3 text-[10px] text-slate-400 dark:text-dark-muted uppercase font-bold tracking-widest">Or Connect With</span>
          <div className="flex-grow border-t border-slate-200 dark:border-dark-border/30"></div>
        </div>

        {/* Google Sign In */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full border border-slate-200 dark:border-dark-border/50 hover:bg-slate-100 dark:hover:bg-slate-900 bg-transparent text-slate-700 dark:text-white py-3 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2"
        >
          {/* Custom Google SVG Icon */}
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.2-5.136 4.2a5.79 5.79 0 0 1-5.8-5.8 5.79 5.79 0 0 1 5.8-5.8c1.5 0 2.857.545 3.921 1.455l3.1-3.1C18.9 3.48 15.77 2 12.24 2 6.64 2 2 6.64 2 12.24s4.64 10.24 10.24 10.24c6.14 0 10.24-4.3 10.24-10.43 0-.71-.064-1.396-.182-2.065H12.24z"
            />
          </svg>
          Google Single Sign-On
        </button>

      </div>
    </div>
  );
}
