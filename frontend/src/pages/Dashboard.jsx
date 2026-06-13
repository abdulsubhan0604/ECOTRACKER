import React from 'react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { Leaf, Award, Flame, TrendingDown, Calendar, ArrowUpRight } from 'lucide-react';

export default function Dashboard({ summary, logs, user }) {
  // Setup data for category breakdown chart
  const categoryData = summary?.categoryBreakdown ? [
    { name: 'Transport', value: summary.categoryBreakdown.transport, color: '#3b82f6' },
    { name: 'Electricity', value: summary.categoryBreakdown.electricity, color: '#f59e0b' },
    { name: 'Water', value: summary.categoryBreakdown.water, color: '#06b6d4' },
    { name: 'Diet', value: summary.categoryBreakdown.food, color: '#10b981' },
    { name: 'Waste', value: summary.categoryBreakdown.waste, color: '#8b5cf6' }
  ].filter(c => c.value > 0) : [];

  // If no data logged, show a placeholder list
  const hasData = categoryData.length > 0;

  // Format historical trend data for Recharts
  const trendData = logs && logs.length > 0 
    ? logs.map(log => ({
        date: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        co2: log.totalCo2
      }))
    : [
        { date: 'Mon', co2: 12.4 },
        { date: 'Tue', co2: 8.2 },
        { date: 'Wed', co2: 14.5 },
        { date: 'Thu', co2: 6.8 },
        { date: 'Fri', co2: 10.2 },
        { date: 'Sat', co2: 5.1 },
        { date: 'Sun', co2: 9.3 }
      ];

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-eco-500 border-eco-500/20 bg-eco-500/10';
    if (score >= 50) return 'text-yellow-500 border-yellow-500/20 bg-yellow-500/10';
    return 'text-red-500 border-red-500/20 bg-red-500/10';
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Hello, {user?.username || 'Eco Champion'}!
          </h2>
          <p className="text-xs text-slate-500 dark:text-dark-muted">
            Here is your real-time carbon footprint overview. Measure today, save tomorrow.
          </p>
        </div>
        
        {/* Streak & Score pill */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-dark-border/30 bg-white dark:bg-dark-card shadow-sm">
            <Flame size={16} className="text-orange-500 fill-orange-500 animate-pulse" />
            <span className="text-xs font-bold">{user?.dailyStreak || 0}-Day Streak</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-dark-border/30 bg-white dark:bg-dark-card shadow-sm">
            <Award size={16} className="text-eco-500" />
            <span className="text-xs font-bold">{user?.level || 'Beginner'}</span>
          </div>
        </div>
      </div>

      {/* Grid: Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total CO2 */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total CO₂ Logged</span>
            <div className="p-1.5 rounded-lg bg-red-500/10 text-red-500">
              <TrendingDown size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight">
              {summary?.totalCo2 ? summary.totalCo2.toFixed(1) : '0.0'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">kg</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Lifetime tracked emissions</span>
        </div>

        {/* Card 2: Daily Average */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Daily Average</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500">
              <Calendar size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight">
              {summary?.averageDailyCo2 ? summary.averageDailyCo2.toFixed(1) : '0.0'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">kg</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Global Target: ~20.0 kg/day</span>
        </div>

        {/* Card 3: Reduction Score */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Reduction Score</span>
            <div className="p-1.5 rounded-lg bg-eco-500/10 text-eco-500">
              <Leaf size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight">
              {summary?.reductionScore || '100'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">/100</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Based on targets and offsets</span>
        </div>

        {/* Card 4: Green Points */}
        <div className="glass-card rounded-2xl p-5 relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Green Points</span>
            <div className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500">
              <Award size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tracking-tight">
              {user?.points || '0'}
            </span>
            <span className="text-xs text-slate-400 font-semibold">pts</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Earned from sustainable actions</span>
        </div>

      </div>

      {/* Main Analytics Graphs Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle Column: Historical emissions trend */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-slate-800 dark:text-white">Emission Trend</h3>
              <p className="text-[10px] text-slate-400">Carbon footprint over time</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-eco-500" />
              <span>CO₂ (kg)</span>
            </div>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3a506b" opacity={0.15} />
                <XAxis dataKey="date" stroke="#9eafc1" fontSize={10} tickLine={false} />
                <YAxis stroke="#9eafc1" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1c2541', 
                    border: 'none', 
                    borderRadius: '12px',
                    fontSize: '11px',
                    color: '#fff'
                  }} 
                />
                <Area type="monotone" dataKey="co2" stroke="#22c55e" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCo2)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Category Breakdown */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-white">Category Breakdown</h3>
            <p className="text-[10px] text-slate-400">Distribution of your emissions</p>
          </div>

          <div className="h-44 relative flex items-center justify-center my-3">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1c2541', 
                      border: 'none', 
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: '#fff'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-400 max-w-[180px]">
                No data logged yet. Complete the <strong className="text-eco-500 font-semibold">Carbon Calculator</strong> to view your breakdown!
              </div>
            )}
            {hasData && (
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Average</span>
                <span className="text-2xl font-black">{summary?.averageDailyCo2 ? summary.averageDailyCo2.toFixed(1) : '0.0'}</span>
                <span className="text-[9px] text-slate-400 -mt-1">kg/day</span>
              </div>
            )}
          </div>

          {/* Custom Labels List */}
          <div className="space-y-1.5">
            {categoryData.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="font-medium text-slate-600 dark:text-dark-muted">{c.name}</span>
                </div>
                <span className="font-bold">{c.value.toFixed(1)} kg</span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Bottom Row: Unlocked Badges & Recent Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Unlocked Badges */}
        <div className="glass-panel rounded-3xl p-6">
          <h3 className="font-bold text-base text-slate-800 dark:text-white mb-1">Badges Unlocked</h3>
          <p className="text-[10px] text-slate-400 mb-4">Milestones achieved on your climate journey</p>
          
          {user?.badges && user.badges.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {user.badges.map((badge, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200/50 dark:border-dark-border/20 bg-slate-50 dark:bg-slate-900/30">
                  <div className="p-1.5 rounded-lg bg-eco-500/10 text-eco-500 shrink-0">
                    <Award size={18} />
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">{badge}</h4>
                    <span className="text-[9px] text-slate-400 block">Unlocked</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-400">
              No badges unlocked yet. Complete logs to earn points and claim your first badge!
            </div>
          )}
        </div>

        {/* Recent logs */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-slate-800 dark:text-white">Recent Entries</h3>
              <p className="text-[10px] text-slate-400">Your logged footprint history</p>
            </div>
          </div>

          {logs && logs.length > 0 ? (
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {logs.slice().reverse().map((log, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-200/40 dark:border-dark-border/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-eco-500/10 text-eco-500">
                      <Leaf size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white">
                        {new Date(log.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </h4>
                      <span className="text-[9px] text-slate-400 block uppercase font-medium">Diet: {log.food}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-extrabold text-slate-800 dark:text-white">{log.totalCo2.toFixed(1)}</span>
                    <span className="text-[10px] text-slate-400">kg CO₂</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-xs text-slate-400">
              No daily entries found. Complete your first log to view history!
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
