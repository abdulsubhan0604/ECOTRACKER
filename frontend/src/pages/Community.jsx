import React, { useState, useEffect } from 'react';
import { Users, Award, Zap, Flame, Trophy, ShieldAlert, Check } from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function Community({ user, onActionComplete }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Custom mock active challenges with Join/Complete status locally
  const [activeChallengesState, setActiveChallengesState] = useState([
    { id: 'ch1', title: "Meatless Weekday", description: "Eat purely vegetarian or vegan food from Monday to Friday.", category: "diet", points: 150, co2Saved: 15, joined: false, completed: false },
    { id: 'ch2', title: "Eco Commuter", description: "Walk, bike, or take public transit for all commutes this week.", category: "transport", points: 200, co2Saved: 35, joined: true, completed: false },
    { id: 'ch3', title: "Unplug Champion", description: "Turn off all standby appliances and reduce thermostat by 2 degrees.", category: "energy", points: 100, co2Saved: 10, joined: false, completed: false },
    { id: 'ch4', title: "Zero Waste Hero", description: "Compost all organic waste and recycle all packaging for 5 days.", category: "waste", points: 180, co2Saved: 12, joined: false, completed: false },
  ]);

  const fetchLeaderboard = async () => {
    try {
      const data = await apiCall('/offset/leaderboard');
      setLeaderboard(data);
    } catch (err) {
      console.error("Error loading leaderboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const handleJoinChallenge = (id) => {
    setActiveChallengesState(prev => prev.map(ch => {
      if (ch.id === id) {
        return { ...ch, joined: true };
      }
      return ch;
    }));
  };

  const handleCompleteChallenge = async (ch) => {
    try {
      // Direct mock server-side update or frontend point increment
      // In this version, we will simulate points completion on server
      // Let's perform a post that adds points on the server! We can use our auth profile updater or similar.
      // But we can also award points on the client and notify the parent App.jsx.
      alert(`Challenge Completed! You earned +${ch.points} Green Points.`);
      
      setActiveChallengesState(prev => prev.map(c => {
        if (c.id === ch.id) {
          return { ...c, completed: true };
        }
        return c;
      }));

      if (onActionComplete) {
        onActionComplete(ch.points);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
          <Users className="text-eco-500" />
          Community Center
        </h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Compete with friends, take weekly environmental challenges, and save the planet together.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle Columns: Leaderboard & Challenges */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Challenges */}
          <div className="glass-panel rounded-3xl p-6">
            <h3 className="font-bold text-base text-slate-800 dark:text-white mb-1">Active Weekly Challenges</h3>
            <p className="text-[10px] text-slate-400 mb-4">Complete challenges to earn points and cut greenhouse emissions.</p>
            
            <div className="space-y-3">
              {activeChallengesState.map((ch) => (
                <div 
                  key={ch.id} 
                  className={`
                    p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300
                    ${ch.completed 
                      ? 'bg-eco-500/5 border-eco-500/20 opacity-75' 
                      : ch.joined 
                        ? 'bg-slate-50 dark:bg-slate-900/50 border-eco-500/30' 
                        : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200/50 dark:border-dark-border/20'
                    }
                  `}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white">{ch.title}</h4>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-eco-500/10 text-eco-500 uppercase">
                        +{ch.points} Points
                      </span>
                      <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-dark-border/40 text-slate-500 dark:text-dark-muted uppercase">
                        -{ch.co2Saved}kg CO₂
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-dark-muted">{ch.description}</p>
                  </div>

                  <div className="shrink-0">
                    {ch.completed ? (
                      <span className="text-xs font-bold text-eco-500 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-eco-500/10 border border-eco-500/20">
                        <Check size={14} />
                        Completed
                      </span>
                    ) : ch.joined ? (
                      <button
                        onClick={() => handleCompleteChallenge(ch)}
                        className="px-4 py-2 rounded-xl bg-eco-500 hover:bg-eco-600 text-white text-xs font-bold shadow-md shadow-eco-500/10"
                      >
                        Claim Completion
                      </button>
                    ) : (
                      <button
                        onClick={() => handleJoinChallenge(ch.id)}
                        className="px-4 py-2 rounded-xl border border-slate-200 dark:border-dark-border/50 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-bold text-slate-600 dark:text-white transition-all"
                      >
                        Join Challenge
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Leaderboard Podium & Standings */}
        <div className="glass-panel rounded-3xl p-6 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="text-yellow-500 fill-yellow-500/10" />
            <h3 className="font-bold text-base text-slate-800 dark:text-white">Community Standings</h3>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-eco-500/30 border-t-eco-500 rounded-full animate-spin" />
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              
              {/* Podium for top 3 */}
              <div className="flex justify-center items-end gap-3 mb-6 pt-4 border-b border-slate-200/50 dark:border-dark-border/20 pb-4">
                
                {/* 2nd Place */}
                {leaderboard[1] && (
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-slate-300 dark:bg-slate-700 font-bold text-xs flex items-center justify-center text-slate-800 dark:text-white shadow-md">
                      2
                    </div>
                    <span className="text-[10px] font-black mt-1.5 text-slate-700 dark:text-white max-w-[65px] truncate">{leaderboard[1].username}</span>
                    <span className="text-[9px] text-slate-400">{leaderboard[1].points} pts</span>
                    <div className="w-14 h-12 bg-slate-200/60 dark:bg-slate-900/35 rounded-t-lg mt-1 border border-b-0 border-slate-200/50 dark:border-dark-border/10" />
                  </div>
                )}

                {/* 1st Place */}
                {leaderboard[0] && (
                  <div className="flex flex-col items-center">
                    <div className="w-11 h-11 rounded-full bg-yellow-500 font-bold text-sm flex items-center justify-center text-white shadow-lg shadow-yellow-500/20 border-2 border-white animate-bounce">
                      👑
                    </div>
                    <span className="text-xs font-black mt-1 text-slate-800 dark:text-white max-w-[70px] truncate">{leaderboard[0].username}</span>
                    <span className="text-[10px] text-yellow-500 font-bold">{leaderboard[0].points} pts</span>
                    <div className="w-16 h-18 bg-yellow-500/10 border border-b-0 border-yellow-500/25 rounded-t-lg mt-1.5" />
                  </div>
                )}

                {/* 3rd Place */}
                {leaderboard[2] && (
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-amber-600/90 font-bold text-xs flex items-center justify-center text-white shadow-md">
                      3
                    </div>
                    <span className="text-[10px] font-black mt-1.5 text-slate-700 dark:text-white max-w-[65px] truncate">{leaderboard[2].username}</span>
                    <span className="text-[9px] text-slate-400">{leaderboard[2].points} pts</span>
                    <div className="w-14 h-9 bg-slate-200/60 dark:bg-slate-900/35 rounded-t-lg mt-1 border border-b-0 border-slate-200/50 dark:border-dark-border/10" />
                  </div>
                )}
              </div>

              {/* Ranks list */}
              <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1">
                {leaderboard.map((u, idx) => (
                  <div 
                    key={idx}
                    className={`
                      flex items-center justify-between p-2 rounded-xl text-xs border transition-colors
                      ${u.username === user?.username 
                        ? 'bg-eco-500/10 border-eco-500/30' 
                        : 'bg-transparent border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-900/30'
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-slate-400 w-4">{u.rank}</span>
                      <span className="font-black text-slate-700 dark:text-white">{u.username}</span>
                      {u.username === user?.username && (
                        <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-eco-500 text-white uppercase scale-90">you</span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 font-bold">
                      <span className="text-slate-600 dark:text-dark-muted">{u.points}</span>
                      <span className="text-[10px] text-slate-400">pts</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
