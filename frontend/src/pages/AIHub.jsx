import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { Sparkles, Route, TrendingDown, BookOpen, AlertCircle } from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function AIHub() {
  const [roadmap, setRoadmap] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [roadmapData, predictionsData, reportData] = await Promise.all([
        apiCall('/ai/roadmap'),
        apiCall('/ai/predictions'),
        apiCall('/ai/report')
      ]);
      setRoadmap(roadmapData);
      setPredictions(predictionsData);
      setReport(reportData.report);
    } catch (err) {
      setError("Failed to fetch AI insights. Make sure you have logged some data first!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-10 h-10 border-4 border-eco-500/30 border-t-eco-500 rounded-full animate-spin" />
        <span className="text-xs text-slate-400 font-semibold">Consulting EcoTrack AI...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles className="text-eco-500 fill-eco-500/20" />
          AI Insights Hub
        </h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Get smart analyses, future predictions, and custom reduction guidelines.</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center gap-2">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Roadmap and Weekly Report Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Personalized Roadmap */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Route className="text-eco-500" />
            <h3 className="font-bold text-base text-slate-800 dark:text-white">Your Reduction Roadmap</h3>
          </div>
          
          <div className="space-y-4">
            {roadmap.map((step, idx) => (
              <div key={idx} className="relative flex gap-4">
                {/* Timeline connector line */}
                {idx < roadmap.length - 1 && (
                  <div className="absolute top-8 left-4.5 bottom-0 w-0.5 bg-slate-200 dark:bg-dark-border/40" />
                )}
                
                {/* Step circle */}
                <div className="w-9 h-9 rounded-full bg-eco-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-md shadow-eco-500/15">
                  {step.step}
                </div>
                
                {/* Step Details */}
                <div className="p-4 rounded-2xl border border-slate-200/50 dark:border-dark-border/20 bg-slate-50/50 dark:bg-slate-900/30 w-full hover:border-eco-500/30 transition-all">
                  <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                    <h4 className="text-xs font-black text-slate-800 dark:text-white">{step.title}</h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-200/60 dark:bg-dark-border/40 text-slate-500 dark:text-dark-muted uppercase">
                      {step.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-dark-muted mb-2">{step.description}</p>
                  <span className="text-[10px] font-bold text-eco-500">{step.impact}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Weekly Report */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="text-eco-500" />
            <h3 className="font-bold text-base text-slate-800 dark:text-white">Weekly AI Report</h3>
          </div>
          
          <div className="flex-1 p-5 rounded-2xl border border-slate-200/50 dark:border-dark-border/25 bg-slate-50/50 dark:bg-slate-900/40 overflow-y-auto max-h-[400px]">
            <div className="prose prose-sm dark:prose-invert max-w-none text-xs leading-relaxed space-y-3">
              {report.split('\n\n').map((block, i) => {
                if (block.startsWith('## ')) {
                  return <h3 key={i} className="text-sm font-bold text-slate-800 dark:text-white pt-2 border-b border-slate-200 dark:border-dark-border/20 pb-1">{block.replace('## ', '')}</h3>;
                }
                if (block.startsWith('### ')) {
                  return <h4 key={i} className="text-xs font-bold text-eco-500 uppercase tracking-wider pt-1">{block.replace('### ', '')}</h4>;
                }
                if (block.startsWith('- ')) {
                  return (
                    <ul key={i} className="list-disc pl-4 space-y-1">
                      {block.split('\n').map((li, k) => (
                        <li key={k}>{li.replace('- ', '').split('**').map((chk, idx) => idx % 2 === 1 ? <strong key={idx} className="font-bold text-slate-800 dark:text-white">{chk}</strong> : chk)}</li>
                      ))}
                    </ul>
                  );
                }
                return <p key={i}>{block.split('**').map((chk, idx) => idx % 2 === 1 ? <strong key={idx} className="font-bold text-slate-800 dark:text-white">{chk}</strong> : chk)}</p>;
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Chart Section: Future Predictions */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingDown className="text-eco-500" />
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-white font-sans">6-Month Carbon Prediction</h3>
            <p className="text-[10px] text-slate-400">Projected daily emissions footprint trajectory based on lifestyle changes</p>
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={predictions} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3a506b" opacity={0.15} />
              <XAxis dataKey="month" stroke="#9eafc1" fontSize={10} tickLine={false} />
              <YAxis stroke="#9eafc1" fontSize={10} tickLine={false} label={{ value: 'CO2 (kg)', angle: -90, position: 'insideLeft', style: {fontSize: 10, fill: '#9eafc1'} }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1c2541', 
                  border: 'none', 
                  borderRadius: '12px',
                  fontSize: '11px',
                  color: '#fff'
                }} 
              />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Line type="monotone" dataKey="businessAsUsual" stroke="#ea4335" name="Business As Usual" strokeWidth={2} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="steadyReduction" stroke="#f59e0b" name="Steady Reduction (5%/mo)" strokeWidth={2} />
              <Line type="monotone" dataKey="acceleratedReduction" stroke="#22c55e" name="Accelerated Offsets (10%/mo)" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
