
import React, { useEffect } from 'react';
import { Achievement } from '../types';

interface Props {
  achievement: Achievement;
  onClose: () => void;
}

const AchievementToast: React.FC<Props> = ({ achievement, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const rarityColors = {
    Common: 'bg-slate-800 border-slate-600 text-slate-400',
    Rare: 'bg-sky-500/20 border-sky-400 text-sky-400',
    Epic: 'bg-purple-500/20 border-purple-400 text-purple-400',
    Legendary: 'bg-yellow-500/20 border-yellow-400 text-yellow-400'
  };

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[300] w-[90%] max-w-sm animate-in slide-in-from-top-12 fade-in duration-500">
      <div className={`p-4 rounded-[2rem] border-2 shadow-2xl backdrop-blur-xl flex items-center gap-4 ${rarityColors[achievement.rarity] || rarityColors.Common}`}>
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg shrink-0 ${achievement.rarity === 'Legendary' ? 'chaos-gradient text-white animate-bounce-subtle' : 'bg-white/10'}`}>
          <i className={`fa-solid ${achievement.icon}`}></i>
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Achievement Unlocked!</p>
          <h4 className="text-lg font-fun font-bold text-white leading-tight truncate">{achievement.title}</h4>
          <p className="text-[9px] font-bold text-white/70 uppercase tracking-widest">Reward: +{achievement.reward} Laughs</p>
        </div>

        <button onClick={onClose} className="p-2 opacity-40 hover:opacity-100 transition-opacity">
          <i className="fa-solid fa-xmark"></i>
        </button>

        {achievement.rarity === 'Legendary' && (
          <div className="absolute inset-0 chaos-gradient opacity-10 animate-glitch-glow rounded-[2rem] -z-10"></div>
        )}
      </div>
    </div>
  );
};

export default AchievementToast;
