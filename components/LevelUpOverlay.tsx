
import React, { useEffect } from 'react';
import { audio } from '../services/audio';

interface Props {
  level: number;
  onClose: () => void;
}

const LevelUpOverlay: React.FC<Props> = ({ level, onClose }) => {
  useEffect(() => {
    // Confetti or visual flares could go here
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] bg-slate-900/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 duration-500">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i} 
            className="absolute chaos-gradient w-4 h-4 rounded-full animate-ping opacity-20"
            style={{ 
              top: `${Math.random() * 100}%`, 
              left: `${Math.random() * 100}%`, 
              animationDelay: `${i * 0.2}s` 
            }}
          ></div>
        ))}
      </div>

      <div className="relative group">
        <div className="absolute -inset-8 chaos-gradient rounded-full blur-3xl opacity-50 group-hover:opacity-80 transition-opacity animate-pulse"></div>
        <div className="relative w-48 h-48 bg-slate-800 rounded-full border-8 border-sky-400 flex items-center justify-center text-7xl text-white shadow-[0_0_80px_rgba(56,189,248,0.5)] animate-bounce">
          <i className="fa-solid fa-arrow-up-right-dots"></i>
        </div>
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-sky-500 text-white px-6 py-2 rounded-full font-black text-xl shadow-xl">
          LEVEL UP!
        </div>
      </div>

      <div className="mt-16 space-y-4">
        <h2 className="text-5xl font-fun font-bold text-white tracking-tighter">You Reached Level {level}</h2>
        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">Chaos Capacity Expanded</p>
        
        <div className="grid grid-cols-2 gap-4 mt-8">
          <RewardItem icon="fa-coins" label="+500 Laughs" color="text-yellow-400" />
          <RewardItem icon="fa-award" label="New Rank Unlock" color="text-sky-400" />
          <RewardItem icon="fa-medal" label="Profile Badge" color="text-pink-400" />
          <RewardItem icon="fa-bolt" label="XP Boost Active" color="text-emerald-400" />
        </div>
      </div>

      <button 
        onClick={onClose}
        className="mt-12 text-slate-500 font-black uppercase tracking-[0.5em] text-[10px] hover:text-white transition-colors"
      >
        Tap anywhere to continue
      </button>
    </div>
  );
};

const RewardItem: React.FC<{ icon: string; label: string; color: string }> = ({ icon, label, color }) => (
  <div className="bg-white/5 border border-white/10 p-4 rounded-3xl flex flex-col items-center gap-2 animate-in slide-in-from-bottom-2">
    <i className={`fa-solid ${icon} ${color} text-xl`}></i>
    <span className="text-[9px] font-black text-white uppercase tracking-widest">{label}</span>
  </div>
);

export default LevelUpOverlay;
