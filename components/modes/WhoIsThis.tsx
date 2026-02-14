
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { UserProfile } from '../../types';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const MOCK_FRIENDS = [
  { id: 'f1', username: 'MemeLord_99', avatar: 'https://picsum.photos/seed/ml99/100' },
  { id: 'f2', username: 'GigglyWiggly', avatar: 'https://picsum.photos/seed/gw/100' },
  { id: 'f3', username: 'IronyExpert', avatar: 'https://picsum.photos/seed/ie/100' },
  { id: 'f4', username: 'PunMaster', avatar: 'https://picsum.photos/seed/pm/100' },
  { id: 'f5', username: 'SarcasmQueen', avatar: 'https://picsum.photos/seed/sq/100' },
  { id: 'f6', username: 'MemeWizard', avatar: 'https://picsum.photos/seed/mw/100' },
  { id: 'f7', username: 'PizzaRat', avatar: 'https://picsum.photos/seed/pr/100' },
  { id: 'f8', username: 'ChaosLover', avatar: 'https://picsum.photos/seed/cl/100' },
];

const WhoIsThis: React.FC<Props> = ({ user, setUser }) => {
  const [target, setTarget] = useState<typeof MOCK_FRIENDS[0] | null>(null);
  const [options, setOptions] = useState<typeof MOCK_FRIENDS>([]);
  const [revealed, setRevealed] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const startNewRound = useCallback(() => {
    setLoading(true);
    setRevealed(false);
    setSelectedId(null);
    
    // Pick random target
    const targetIdx = Math.floor(Math.random() * MOCK_FRIENDS.length);
    const newTarget = MOCK_FRIENDS[targetIdx];
    
    // Pick 3 random distractors
    const distractors = MOCK_FRIENDS
      .filter(f => f.id !== newTarget.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    
    // Combine and shuffle options
    const newOptions = [newTarget, ...distractors].sort(() => Math.random() - 0.5);
    
    setTarget(newTarget);
    setOptions(newOptions);
    
    setTimeout(() => {
      setLoading(false);
    }, 600);
  }, []);

  useEffect(() => {
    startNewRound();
  }, [startNewRound]);

  const handleGuess = (guessId: string) => {
    if (revealed || !target) return;
    
    setSelectedId(guessId);
    setRevealed(true);
    
    const isCorrect = guessId === target.id;
    
    if (isCorrect) {
      audio.playWin();
      const streakBonus = Math.floor(user.guessStreak / 5) * 5;
      const laughsEarned = 10 + streakBonus;
      
      setUser(prev => {
        const newStreak = prev.guessStreak + 1;
        return {
          ...prev,
          guessStreak: newStreak,
          bestGuessStreak: Math.max(prev.bestGuessStreak, newStreak),
          laughs: prev.laughs + laughsEarned,
          exp: prev.exp + 30,
          wins: prev.wins + 1
        };
      });
    } else {
      audio.playSadTrombone();
      setUser(prev => ({
        ...prev,
        guessStreak: 0,
        exp: prev.exp + 5
      }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center p-8 space-y-6">
        <div className="w-48 h-48 rounded-full border-8 border-slate-800 border-t-purple-500 animate-spin shadow-inner"></div>
        <p className="text-purple-400 font-black uppercase tracking-widest animate-pulse">Scanning Friend Avatars...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col items-center">
      {/* Header Info */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tighter italic">WHO'S <span className="text-purple-400">THIS?</span></h2>
        <div className="flex items-center justify-center gap-4">
          <div className={`flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full border border-white/5 transition-all ${user.guessStreak > 0 ? 'animate-streak-burn border-orange-500/50 shadow-lg' : ''}`}>
            <i className="fa-solid fa-fire text-orange-500 animate-pulse"></i>
            <span className="text-xs font-black text-white">{user.guessStreak} Streak</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full border border-white/5 animate-pulse-glow">
            <i className="fa-solid fa-trophy text-yellow-400"></i>
            <span className="text-xs font-black text-white">Best: {user.bestGuessStreak}</span>
          </div>
        </div>
      </div>

      {/* Target Avatar Container */}
      <div className="relative group hover:scale-[1.02] transition-transform">
        <div className={`absolute -inset-4 bg-purple-500/20 rounded-full blur-2xl transition-all duration-700 ${revealed ? 'opacity-100 scale-125 animate-pulse' : 'opacity-0 scale-90'}`}></div>
        <div className={`relative w-64 h-64 rounded-full border-8 transition-all duration-700 overflow-hidden shadow-2xl ${revealed ? 'border-purple-500' : 'border-slate-800'}`}>
          <img 
            src={target?.avatar} 
            className={`w-full h-full object-cover transition-all duration-1000 ${revealed ? 'blur-0 scale-100' : 'blur-[60px] scale-150 grayscale'}`}
            alt="Mystery Friend"
          />
          {!revealed && (
            <div className="absolute inset-0 flex items-center justify-center text-white/20 text-8xl animate-wiggle">
              <i className="fa-solid fa-question"></i>
            </div>
          )}
        </div>
      </div>

      {/* Choice Grid */}
      <div className="w-full grid grid-cols-2 gap-4">
        {options.map((option) => {
          const isSelected = selectedId === option.id;
          const isCorrect = option.id === target?.id;
          
          let btnClass = "bg-slate-800 border-white/10 hover:border-white/20 hover:bg-slate-700";
          if (revealed) {
            if (isCorrect) btnClass = "bg-emerald-500 border-emerald-400 text-white shadow-lg shadow-emerald-500/20 animate-pop";
            else if (isSelected && !isCorrect) btnClass = "bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20 animate-wiggle";
            else btnClass = "bg-slate-900 border-white/5 opacity-50 grayscale";
          }

          return (
            <button
              key={option.id}
              disabled={revealed}
              onClick={() => handleGuess(option.id)}
              className={`p-5 rounded-[2rem] border-2 transition-all duration-300 flex flex-col items-center gap-3 active:scale-95 ${btnClass}`}
            >
              <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden shadow-inner group">
                <img src={option.avatar} className={`w-full h-full object-cover transition-all duration-500 ${revealed ? 'group-hover:scale-110' : 'blur-md opacity-50'}`} alt="" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest truncate w-full text-center">@{option.username}</span>
            </button>
          );
        })}
      </div>

      {/* Action Footer */}
      {revealed && (
        <div className="w-full animate-in slide-in-from-bottom-4 duration-500">
          <button 
            onClick={startNewRound}
            className="w-full chaos-gradient text-white py-5 rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-xl shadow-purple-500/20 active:scale-95 transition-all flex items-center justify-center gap-3 shimmer-effect"
          >
            <i className="fa-solid fa-arrow-right animate-bounce-subtle"></i>
            Next Identity
          </button>
        </div>
      )}

      <div className="pt-4 text-center">
        <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest max-w-[200px] leading-relaxed animate-pulse">
          Identity is fluid, but the blur is forever. Guess right to multiply your Laughs!
        </p>
      </div>
    </div>
  );
};

export default WhoIsThis;
