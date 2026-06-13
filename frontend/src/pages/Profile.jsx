import React from 'react';
import { User, Mail, Award, Flame, Download, Clock } from 'lucide-react';

export default function Profile({ user, summary, logs, theme, setTheme }) {
  
  // Hardcoded descriptions for badges to make them visually rich
  const badgeDetails = {
    'Eco Rookie': { desc: 'Signed up and committed to tracking carbon footprint.', color: 'text-blue-500 bg-blue-500/10 border-blue-500/20' },
    'Google Connect': { desc: 'Connected via Google single sign-on.', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
    'Carbon Cutter': { desc: 'Logged cycling more than 10km.', color: 'text-teal-500 bg-teal-500/10 border-teal-500/20' },
    'Plant Advocate': { desc: 'Maintained a vegan diet log entry.', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
    'Recycle Champion': { desc: 'Utilized waste recycling program.', color: 'text-purple-500 bg-purple-500/10 border-purple-500/20' },
    'Low Footprint Star': { desc: 'Emitted less than 5kg of CO₂ in a day.', color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20' },
    'Tree Planter': { desc: 'Planted trees to offset emissions.', color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20' },
    'Forest Guardian': { desc: 'Planted 20 or more trees.', color: 'text-orange-500 bg-orange-500/10 border-orange-500/20' },
    'Eco Hero Badge': { desc: 'Reached Eco Hero tier (500+ points).', color: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20' },
    'Climate Champion Badge': { desc: 'Reached Climate Champion tier (1500+ points).', color: 'text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20' },
  };

  const getPointsProgress = () => {
    const pts = user?.points || 0;
    if (pts >= 1500) return 100;
    if (pts >= 500) return ((pts - 500) / 1000) * 100;
    return (pts / 500) * 100;
  };

  const getNextTier = () => {
    const pts = user?.points || 0;
    if (pts >= 1500) return 'Max Tier Reached';
    if (pts >= 500) return 'Climate Champion (1500 pts)';
    return 'Eco Hero (500 pts)';
  };

  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    
    // Compile carbon log history rows
    const logRows = logs && logs.length > 0 
      ? logs.map(l => `
          <tr style="border-bottom: 1px solid #ddd; font-size: 11px;">
            <td style="padding: 8px;">${new Date(l.date).toLocaleDateString()}</td>
            <td style="padding: 8px;">${l.transport?.car || 0} km / ${l.transport?.bus || 0} km</td>
            <td style="padding: 8px;">${l.electricity || 0} kWh</td>
            <td style="padding: 8px; text-transform: capitalize;">${l.food}</td>
            <td style="padding: 8px;">${l.waste || 0} kg</td>
            <td style="padding: 8px; font-weight: bold; color: #16a34a;">${l.totalCo2.toFixed(1)} kg</td>
          </tr>
        `).join('')
      : '<tr><td colspan="6" style="padding: 12px; text-align: center; color: #666;">No logged entries.</td></tr>';

    printWindow.document.write(`
      <html>
        <head>
          <title>EcoTrack AI - Sustainability Report</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; margin: 40px; }
            h1 { color: #16a34a; font-size: 24px; margin-bottom: 5px; }
            h2 { color: #475569; font-size: 16px; margin-top: 25px; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; }
            .meta-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; margin-top: 15px; }
            .stat-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px; }
            .stat-val { font-size: 22px; font-weight: bold; color: #16a34a; margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th { background-color: #f8fafc; border-bottom: 2px solid #e2e8f0; text-align: left; padding: 10px; font-size: 11px; font-weight: bold; color: #64748b; }
            .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h1>EcoTrack AI</h1>
              <p style="margin: 0; font-size: 11px; color: #64748b;">"Measure Today, Improve Tomorrow, Save the Planet."</p>
            </div>
            <div style="text-align: right; font-size: 11px; color: #64748b;">
              <p style="margin: 0;"><strong>User:</strong> ${user?.username}</p>
              <p style="margin: 0;"><strong>Date Exported:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
          </div>

          <h2>1. Sustainability Summary</h2>
          <div class="meta-grid">
            <div class="stat-card">
              <div style="font-size: 11px; color: #64748b; font-weight: bold; uppercase;">Total Emissions Logged</div>
              <div class="stat-val">${summary?.totalCo2 ? summary.totalCo2.toFixed(1) : '0.0'} kg CO₂</div>
              <div style="font-size: 10px; color: #94a3b8;">Aggregated total carbon footprint</div>
            </div>
            <div class="stat-card">
              <div style="font-size: 11px; color: #64748b; font-weight: bold; uppercase;">Daily Average Emission</div>
              <div class="stat-val">${summary?.averageDailyCo2 ? summary.averageDailyCo2.toFixed(1) : '0.0'} kg CO₂</div>
              <div style="font-size: 10px; color: #94a3b8;">Recommended target limit: 20.0 kg</div>
            </div>
            <div class="stat-card">
              <div style="font-size: 11px; color: #64748b; font-weight: bold; uppercase;">Carbon Reduction Score</div>
              <div class="stat-val">${summary?.reductionScore || '100'} / 100</div>
              <div style="font-size: 10px; color: #94a3b8;">Mitigation index based on logs & offset trees</div>
            </div>
            <div class="stat-card">
              <div style="font-size: 11px; color: #64748b; font-weight: bold; uppercase;">Green Points & Badges</div>
              <div class="stat-val">${user?.points || 0} Points</div>
              <div style="font-size: 10px; color: #94a3b8;">Unlocked ${user?.badges ? user.badges.length : 0} badges | Level: ${user?.level}</div>
            </div>
          </div>

          <h2>2. Carbon Logging Entries</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Transport (Car/Bus)</th>
                <th>Electricity</th>
                <th>Diet Habit</th>
                <th>Waste Weight</th>
                <th>Total Footprint</th>
              </tr>
            </thead>
            <tbody>
              ${logRows}
            </tbody>
          </table>

          <div class="footer">
            <p>EcoTrack AI Sustainability Platform. Report generated automatically.</p>
            <p>Thank you for contributing to carbon transparency and climate action.</p>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <User className="text-eco-500" />
          User Profile
        </h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Manage your settings, view earned badges, and export your reports.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Profile Card */}
        <div className="glass-panel rounded-3xl p-6 space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-eco-500/10 text-eco-500 border border-eco-500/25 flex items-center justify-center mb-3 text-2xl font-black shadow-md shadow-eco-500/5">
              {user?.username ? user.username[0].toUpperCase() : 'E'}
            </div>
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">{user?.username}</h3>
            <span className="text-xs text-slate-400 font-semibold flex items-center gap-1">
              <Mail size={12} />
              {user?.email}
            </span>
          </div>

          {/* Settings */}
          <div className="border-t border-slate-200/50 dark:border-dark-border/30 pt-4 space-y-3">
            <h4 className="text-[11px] font-bold text-slate-400 dark:text-dark-muted uppercase tracking-wider">Preferences</h4>
            
            {/* Dark mode toggle */}
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600 dark:text-dark-muted">Interface Theme</span>
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-dark-border/40 text-[10px] font-black uppercase tracking-wider hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
              </button>
            </div>

            {/* Print Report */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-semibold text-slate-600 dark:text-dark-muted">Sustainability Report</span>
              <button
                onClick={handlePrintReport}
                className="flex items-center gap-1 bg-eco-500 hover:bg-eco-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-md shadow-eco-500/10 transition-colors"
              >
                <Download size={12} />
                Export PDF
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Gamification Milestones */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6 space-y-6">
          
          {/* Level promotion progress */}
          <div>
            <div className="flex justify-between items-end mb-2 flex-wrap gap-1">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-dark-muted uppercase tracking-wider block">Eco Status</span>
                <span className="text-lg font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                  <Award size={20} className="text-eco-500" />
                  {user?.level}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-dark-muted">
                Next: {getNextTier()}
              </span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-900/60 border border-slate-200/20 dark:border-dark-border/20 rounded-full overflow-hidden mb-1">
              <div className="h-full bg-eco-500 rounded-full transition-all duration-500" style={{ width: `${getPointsProgress()}%` }} />
            </div>
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
              <span>Current: {user?.points} pts</span>
              <span>Streak: {user?.dailyStreak} Days</span>
            </div>
          </div>

          {/* Badges details grid */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-400 dark:text-dark-muted uppercase tracking-wider mb-3">Milestone Badge Collection</h4>
            
            {user?.badges && user.badges.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {user.badges.map((badge, idx) => {
                  const details = badgeDetails[badge] || { desc: 'Achievement badge unlocked.', color: 'text-slate-500 bg-slate-500/10 border-slate-500/20' };
                  return (
                    <div key={idx} className={`p-3 rounded-2xl border flex gap-3 ${details.color}`}>
                      <div className="p-2.5 rounded-xl bg-white dark:bg-dark-card border border-inherit shrink-0 flex items-center justify-center">
                        <Award size={20} />
                      </div>
                      <div>
                        <h5 className="text-xs font-black text-slate-800 dark:text-white leading-tight">{badge}</h5>
                        <p className="text-[10px] text-slate-500 dark:text-dark-muted mt-1 leading-normal">{details.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                You haven't unlocked any badges yet. Start recording your daily habits!
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
