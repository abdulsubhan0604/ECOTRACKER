import React, { useState, useEffect } from 'react';
import { Leaf, Flame, ShieldAlert, Award, HelpingHand, Sprout } from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function OffsetCenter({ summary, user, onOffsetSuccessful }) {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState("");
  const [treesCount, setTreesCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [offsetLoading, setOffsetLoading] = useState(true);

  const fetchCampaigns = async () => {
    setOffsetLoading(true);
    try {
      const data = await apiCall('/offset/campaigns');
      setCampaigns(data);
      if (data.length > 0) {
        setSelectedCampaignId(data[0]._id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setOffsetLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleOffsetSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCampaignId || treesCount <= 0 || loading) return;

    setLoading(true);
    try {
      const data = await apiCall('/offset/buy', 'POST', {
        campaignId: selectedCampaignId,
        treesCount
      });
      alert(data.message);
      
      // Refresh local page data and update parent user profile points/badges
      fetchCampaigns();
      if (onOffsetSuccessful) {
        onOffsetSuccessful();
      }
    } catch (err) {
      alert(err.message || 'Error processing offset.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate carbon neutrality score
  const totalLogged = summary?.totalCo2 || 0;
  
  // Compute user offset total: Let's fetch campaigns, sum current offsets contribution?
  // Since we are simulating, let's look at a neutral status.
  // We can track the offset value: e.g. let's assume user offset total is calculated by points or let's mock it
  // as: total trees planted * 22 kg. Let's find user's trees planted from their badges or points?
  // Let's calculate: user's total offset = (user points earned from offsets / 50) * 22.
  // Or we can just compute it based on user points: user's total trees = Math.floor(user.points / 50).
  // This is a neat, consistent formula:
  const treesPlanted = Math.max(0, Math.floor((user?.points - 100) / 50)); // Subtract base registration points
  const userOffsetCo2 = treesPlanted * 22; // 22kg per tree

  const neutralityPercent = totalLogged > 0 
    ? Math.min(100, Math.round((userOffsetCo2 / totalLogged) * 100))
    : 100;

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <Sprout className="text-eco-500" />
          Carbon Offset Center
        </h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Balance your carbon footprint by supporting verified sustainability and tree plantation projects.</p>
      </div>

      {/* Grid: Neutrality Progress & Tree Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Progress Tracker Card */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-800 dark:text-white mb-1">Carbon Neutrality Tracker</h3>
            <p className="text-[10px] text-slate-400">Your logged emissions vs offset actions</p>
          </div>

          <div className="my-6 flex flex-col items-center">
            {/* Circular Neutrality Progress Ring */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-100 dark:text-slate-900/50"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-eco-500 transition-all duration-500 ease-out"
                  fill="transparent"
                  strokeDasharray={263.89}
                  strokeDashoffset={263.89 - (263.89 * neutralityPercent) / 100}
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-800 dark:text-white">{neutralityPercent}%</span>
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Neutral</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full text-center mt-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Logged</span>
                <p className="text-sm font-black text-slate-700 dark:text-white">{totalLogged.toFixed(1)} kg</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Offset</span>
                <p className="text-sm font-black text-eco-500">{userOffsetCo2} kg</p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-eco-500/5 border border-eco-500/10 text-[10px] text-slate-500 dark:text-dark-muted flex items-start gap-2">
            <Leaf size={14} className="text-eco-500 shrink-0 mt-0.5" />
            <span>You have planted <strong className="text-eco-500 font-bold">{treesPlanted} tree(s)</strong>, which will absorb approximately <strong>{userOffsetCo2} kg of CO₂</strong> per year!</span>
          </div>
        </div>

        {/* Tree plantation calculator wizard */}
        <div className="lg:col-span-2 glass-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <HelpingHand className="text-eco-500" />
            <div>
              <h3 className="font-bold text-base text-slate-800 dark:text-white">Plant Trees & Offset Carbon</h3>
              <p className="text-[10px] text-slate-400">Select a community campaign and decide how many trees you would like to plant.</p>
            </div>
          </div>

          {offsetLoading ? (
            <div className="py-12 flex justify-center">
              <div className="w-8 h-8 border-4 border-eco-500/30 border-t-eco-500 rounded-full animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleOffsetSubmit} className="space-y-4">
              
              {/* Select campaign */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1.5 uppercase tracking-wider">Choose Campaign</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {campaigns.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => setSelectedCampaignId(c._id)}
                      className={`
                        p-3 rounded-2xl border text-left flex flex-col justify-between gap-1.5 transition-all duration-200
                        ${selectedCampaignId === c._id 
                          ? 'bg-eco-500/15 border-eco-500' 
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200/50 dark:border-dark-border/20 hover:border-slate-300 dark:hover:border-dark-border/40'
                        }
                      `}
                    >
                      <span className="text-xs font-black text-slate-800 dark:text-white block">{c.title}</span>
                      <span className="text-[10px] text-slate-500 dark:text-dark-muted line-clamp-1">{c.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Slider for tree count */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <label className="text-slate-400 uppercase tracking-wider text-[11px]">Number of Trees to Plant</label>
                  <span className="text-eco-500 font-extrabold text-base">{treesCount} {treesCount === 1 ? 'Tree' : 'Trees'}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={treesCount}
                  onChange={(e) => setTreesCount(parseInt(e.target.value) || 1)}
                  className="w-full h-1.5 bg-slate-200 dark:bg-dark-border rounded-lg appearance-none cursor-pointer accent-eco-500"
                />
              </div>

              {/* Live Impact values */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl border border-slate-200/50 dark:border-dark-border/25 bg-slate-50/50 dark:bg-slate-900/35 text-center">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block mb-0.5">Offset impact</span>
                  <span className="text-sm font-black text-eco-500">{(treesCount * 22)} kg</span>
                  <span className="text-[8px] text-slate-400 block -mt-0.5">CO₂ absorbed/year</span>
                </div>
                <div className="p-3 rounded-2xl border border-slate-200/50 dark:border-dark-border/25 bg-slate-50/50 dark:bg-slate-900/35 text-center">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block mb-0.5">Green Points</span>
                  <span className="text-sm font-black text-yellow-500">+{treesCount * 50} pts</span>
                  <span className="text-[8px] text-slate-400 block -mt-0.5">Points awarded</span>
                </div>
                <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl border border-slate-200/50 dark:border-dark-border/25 bg-slate-50/50 dark:bg-slate-900/35 text-center">
                  <span className="text-[9px] text-slate-400 uppercase font-bold block mb-0.5">Cost</span>
                  <span className="text-sm font-black text-slate-800 dark:text-white">${treesCount * 10}</span>
                  <span className="text-[8px] text-slate-400 block -mt-0.5">($10 / tree donation)</span>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading || !selectedCampaignId}
                className="w-full bg-eco-500 hover:bg-eco-600 text-white font-bold text-xs py-3 rounded-2xl shadow-lg shadow-eco-500/15 disabled:opacity-50 transition-all active:scale-[0.99]"
              >
                {loading ? 'Processing Offset...' : 'Offset Carbon Now'}
              </button>

            </form>
          )}

        </div>

      </div>

      {/* Campaigns Progress Area */}
      <div className="glass-panel rounded-3xl p-6">
        <h3 className="font-bold text-base text-slate-800 dark:text-white mb-1">Global Campaigns Progress</h3>
        <p className="text-[10px] text-slate-400 mb-4">Support metrics for running initiatives</p>

        {offsetLoading ? (
          <div className="py-6 flex justify-center">
            <div className="w-8 h-8 border-4 border-eco-500/30 border-t-eco-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaigns.map((c) => {
              const pct = Math.min(100, Math.round((c.currentOffset / c.targetCo2) * 100));
              return (
                <div key={c._id} className="p-4 rounded-2xl border border-slate-200/50 dark:border-dark-border/25 bg-slate-50/30 dark:bg-slate-900/20">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-xs font-black text-slate-800 dark:text-white">{c.title}</h4>
                    <span className="text-xs font-bold text-eco-500">{pct}% Offset</span>
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-dark-muted mb-3 leading-relaxed">{c.description}</p>
                  
                  {/* Progress bar */}
                  <div className="w-full h-2 bg-slate-200 dark:bg-dark-border rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-eco-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span>Target: {c.targetCo2.toLocaleString()} kg</span>
                    <span>Contributors: {c.contributorsCount}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
