import React, { useState, useEffect } from 'react';
import { 
  Car, 
  Lightbulb, 
  Apple, 
  Trash2, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Award,
  Leaf
} from 'lucide-react';
import { apiCall } from '../utils/api.js';

export default function Calculator({ onLogSubmitted }) {
  const [step, setStep] = useState(1);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Input fields state
  const [car, setCar] = useState(0);
  const [bike, setBike] = useState(0);
  const [bus, setBus] = useState(0);
  const [train, setTrain] = useState(0);
  const [flight, setFlight] = useState(0);
  
  const [electricity, setElectricity] = useState(0);
  const [water, setWater] = useState(0);
  
  const [food, setFood] = useState('vegetarian');
  const [waste, setWaste] = useState(0);
  const [recycling, setRecycling] = useState(false);

  // Live footprint tracker state
  const [liveCo2, setLiveCo2] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completedData, setCompletedData] = useState(null);

  // Constants matches backend
  const COEFF = {
    car: 0.18,
    bus: 0.05,
    train: 0.03,
    flight: 90.0,
    electricity: 0.45,
    water: 0.0003,
    waste: 0.8,
    recyclingReduction: 0.4
  };

  const FOOD_EMISSIONS = {
    vegan: 1.5,
    vegetarian: 2.5,
    'non-veg': 6.0
  };

  // Recalculate estimated daily CO2 live as user changes fields
  useEffect(() => {
    const transit = (car * COEFF.car) + (bus * COEFF.bus) + (train * COEFF.train) + (flight * COEFF.flight);
    const energy = (electricity * COEFF.electricity) + (water * COEFF.water);
    const diet = FOOD_EMISSIONS[food] || FOOD_EMISSIONS.vegetarian;
    const wasteImpact = waste * (recycling ? COEFF.waste * (1 - COEFF.recyclingReduction) : COEFF.waste);
    
    setLiveCo2(parseFloat((transit + energy + diet + wasteImpact).toFixed(2)));
  }, [car, bus, train, flight, electricity, water, food, waste, recycling]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const payload = {
      date,
      transport: { car, bike, bus, train, flight },
      electricity,
      water,
      food,
      waste,
      recycling
    };

    try {
      const result = await apiCall('/carbon/log', 'POST', payload);
      setCompletedData(result);
      if (onLogSubmitted) {
        onLogSubmitted();
      }
    } catch (err) {
      alert(err.message || 'Error saving log.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setCar(0);
    setBike(0);
    setBus(0);
    setTrain(0);
    setFlight(0);
    setElectricity(0);
    setWater(0);
    setFood('vegetarian');
    setWaste(0);
    setRecycling(false);
    setCompletedData(null);
  };

  return (
    <div className="max-w-2xl mx-auto font-sans">
      
      {/* Title */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Daily Carbon Calculator</h2>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Log your daily activities to calculate your instant carbon footprint.</p>
      </div>

      {/* Completion Screen Overlay */}
      {completedData ? (
        <div className="glass-panel rounded-3xl p-8 text-center border border-slate-200/50 dark:border-dark-border/40 shadow-2xl space-y-6 animate-fade-in">
          <div className="w-16 h-16 bg-eco-500/10 text-eco-500 rounded-full flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle size={40} className="stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Daily Footprint Recorded!</h3>
            <p className="text-xs text-slate-400 mt-1">
              Your log for <strong>{new Date(date).toLocaleDateString()}</strong> was successfully submitted.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-dark-border/20">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">CO₂ Footprint</span>
              <span className="text-2xl font-extrabold text-red-500">{completedData.log?.totalCo2}</span>
              <span className="text-xs text-slate-400 font-semibold block">kg CO₂</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-dark-border/20">
              <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Points Earned</span>
              <span className="text-2xl font-extrabold text-yellow-500">+{completedData.pointsEarned}</span>
              <span className="text-xs text-slate-400 font-semibold block">Green Points</span>
            </div>
          </div>

          <div className="pt-2 flex justify-center gap-4">
            <button
              onClick={resetForm}
              className="px-6 py-2.5 rounded-xl bg-eco-500 hover:bg-eco-600 text-white font-bold text-xs shadow-md shadow-eco-500/15"
            >
              Log Another Day
            </button>
          </div>
        </div>
      ) : (
        /* Calculator Multi-step Form */
        <div className="glass-panel rounded-3xl overflow-hidden shadow-xl border border-slate-200/50 dark:border-dark-border/40">
          
          {/* Header Step bar */}
          <div className="flex bg-slate-100/60 dark:bg-slate-900/40 border-b border-slate-200/50 dark:border-dark-border/20 px-6 py-4 items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-eco-500">Step {step} of 3</span>
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span className="text-xs font-semibold text-slate-600 dark:text-dark-muted">
                {step === 1 ? 'Transportation Habits' : step === 2 ? 'Utilities & Resource Usage' : 'Diet & Disposal Habits'}
              </span>
            </div>
            {/* Date selector */}
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-xs font-semibold focus:outline-none border-none text-slate-600 dark:text-white"
            />
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* Step 1: Transport */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-eco-500 mb-2">
                  <Car size={20} />
                  <h3 className="font-bold text-sm">Transport Emissions</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Car Travel (km)</label>
                    <input
                      type="number"
                      min="0"
                      value={car}
                      onChange={(e) => setCar(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Bus Transit (km)</label>
                    <input
                      type="number"
                      min="0"
                      value={bus}
                      onChange={(e) => setBus(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Train Travel (km)</label>
                    <input
                      type="number"
                      min="0"
                      value={train}
                      onChange={(e) => setTrain(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Air Travel (hours)</label>
                    <input
                      type="number"
                      min="0"
                      value={flight}
                      onChange={(e) => setFlight(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Utilities */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-eco-500 mb-2">
                  <Lightbulb size={20} />
                  <h3 className="font-bold text-sm">Household Energy & Utilities</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Electricity (kWh)</label>
                    <input
                      type="number"
                      min="0"
                      value={electricity}
                      onChange={(e) => setElectricity(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                    <span className="text-[9px] text-slate-400 mt-1 block">Your daily proportion of the utility bill</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Water Usage (Liters)</label>
                    <input
                      type="number"
                      min="0"
                      value={water}
                      onChange={(e) => setWater(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                    />
                    <span className="text-[9px] text-slate-400 mt-1 block">Includes showers, washing, cooking</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Diet & Waste */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-eco-500 mb-2">
                  <Apple size={20} />
                  <h3 className="font-bold text-sm">Diet & Solid Waste Habits</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1.5 uppercase tracking-wider">Primary Diet Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['vegan', 'vegetarian', 'non-veg'].map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFood(type)}
                          className={`
                            py-2 rounded-xl text-xs font-bold capitalize transition-all border
                            ${food === type 
                              ? 'bg-eco-500/15 border-eco-500 text-eco-600 dark:text-eco-400' 
                              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-dark-border/20 text-slate-500 dark:text-dark-muted'
                            }
                          `}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 dark:text-dark-muted mb-1 uppercase tracking-wider">Garbage Generation (kg)</label>
                      <input
                        type="number"
                        min="0"
                        value={waste}
                        onChange={(e) => setWaste(parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/30 dark:border-dark-border/20 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-eco-500"
                      />
                    </div>
                    <div className="flex items-center pt-5">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={recycling}
                          onChange={(e) => setRecycling(e.target.checked)}
                          className="w-4.5 h-4.5 rounded border-slate-300 dark:border-dark-border/30 text-eco-500 focus:ring-eco-500"
                        />
                        <span className="text-xs font-semibold text-slate-600 dark:text-dark-muted">Active Recycling Program</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions Row */}
            <div className="pt-4 border-t border-slate-200/50 dark:border-dark-border/20 flex items-center justify-between">
              <div>
                {/* Back button */}
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-dark-muted hover:text-slate-800 dark:hover:text-white transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                )}
              </div>

              {/* Live Footprint Ticker inside wizard */}
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/30 border border-slate-200/40 dark:border-dark-border/20 px-3 py-1.5 rounded-full shadow-sm">
                <Leaf size={14} className="text-eco-500" />
                <span className="text-[10px] text-slate-400 font-bold uppercase">Live Est:</span>
                <span className="text-xs font-black text-slate-800 dark:text-white">{liveCo2} kg</span>
              </div>

              <div>
                {/* Next / Submit buttons */}
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="flex items-center gap-1.5 bg-eco-500 hover:bg-eco-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors shadow-md shadow-eco-500/10"
                  >
                    Next Step
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-1.5 bg-eco-500 hover:bg-eco-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors shadow-md shadow-eco-500/10 disabled:opacity-50"
                  >
                    {loading ? 'Submitting...' : 'Save Log'}
                    <CheckCircle size={14} />
                  </button>
                )}
              </div>
            </div>

          </form>
        </div>
      )}
    </div>
  );
}
