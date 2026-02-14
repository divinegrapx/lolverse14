
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateHotTake, getHotTakeDebate } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Fueling the fire...",
  "Searching for controversial opinions...",
  "Warming up the trolls...",
  "Boiling the internet's tea...",
  "Consulting the council of spicy takes...",
  "Igniting the discourse..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] bg-orange-500/20 blur-3xl animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] bg-gradient-to-br from-orange-400 to-rose-600 flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(249,115,22,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-wiggle`}></i>
      </div>
    </div>
    <p className={`text-xl font-fun font-bold text-white transition-all duration-300 text-center px-10 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {message}
    </p>
  </div>
);

const HotTakes: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [take, setTake] = useState('');
  const [stats, setStats] = useState({ agree: 0, disagree: 0 });
  const [hasVoted, setHasVoted] = useState(false);
  const [debate, setDebate] = useState<{ name: string, opinion: string }[]>([]);
  const [isLoadingDebate, setIsLoadingDebate] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading || isLoadingDebate) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
          setMsgFade(true);
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading, isLoadingDebate]);

  const fetchTake = useCallback(async () => {
    setLoading(true);
    setHasVoted(false);
    setDebate([]);
    try {
      const t = await generateHotTake();
      setTake(t);
      setStats({ 
        agree: Math.floor(Math.random() * 500) + 100, 
        disagree: Math.floor(Math.random() * 500) + 100 
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTake();
  }, [fetchTake]);

  const handleVote = async (type: 'agree' | 'disagree') => {
    if (hasVoted) return;
    audio.playPop();
    setStats(prev => ({ ...prev, [type]: prev[type] + 1 }));
    setHasVoted(true);
    setIsLoadingDebate(true);
    
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 2,
      exp: prev.exp + 15 
    }));

    try {
      const d = await getHotTakeDebate(take);
      setDebate(d);
      audio.playBloop();
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingDebate(false);
    }
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center bg-slate-950">
       <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-fire" />
    </div>
  );

  const total = stats.agree + stats.disagree;
  const agreePct = Math.round((stats.agree / total) * 100);

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto h-full flex flex-col justify-center animate-in fade-in duration-500">
      <div className="bg-orange-500/20 border-2 border-orange-500/30 rounded-[3rem] p-10 text-center space-y-4 shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-1000">
          <i className="fa-solid fa-fire text-8xl animate-pulse"></i>
        </div>
        <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-400 animate-pulse">Current Controversy</h3>
        <p className="text-3xl font-fun font-bold text-white leading-tight drop-shadow-xl animate-in zoom-in-95">
          "{take}"
        </p>
      </div>

      {!hasVoted ? (
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleVote('agree')}
            className="flex flex-col items-center gap-4 bg-emerald-500/10 hover:bg-emerald-500/20 border-2 border-emerald-500/30 p-8 rounded-[2rem] transition-all hover:scale-105 active:scale-95 group shadow-lg shadow-emerald-500/10 animate-pop-squash"
          >
            <i className="fa-solid fa-check-circle text-4xl text-emerald-400 group-hover:rotate-12 transition-transform"></i>
            <span className="font-black text-emerald-400 uppercase text-[10px] tracking-widest">Facts.</span>
          </button>
          <button 
            onClick={() => handleVote('disagree')}
            className="flex flex-col items-center gap-4 bg-rose-500/10 hover:bg-rose-500/20 border-2 border-rose-500/30 p-8 rounded-[2rem] transition-all hover:scale-105 active:scale-95 group shadow-lg shadow-rose-500/10 animate-pop-squash"
          >
            <i className="fa-solid fa-times-circle text-4xl text-rose-400 group-hover:-rotate-12 transition-transform"></i>
            <span className="font-black text-rose-400 uppercase text-[10px] tracking-widest">Trash.</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className="flex gap-1 h-12 rounded-full overflow-hidden border-4 border-slate-900 bg-slate-900 shadow-xl relative group">
            <div 
                style={{ width: `${agreePct}%` }} 
                className="bg-emerald-500 flex items-center px-4 font-black text-slate-900 transition-all duration-1000 shadow-[inset_-4px_0_10px_rgba(0,0,0,0.2)] vibe-juice animate-liquid-pulse"
            >
              <span className="animate-score-pop">{agreePct}%</span>
            </div>
            <div 
                style={{ width: `${100-agreePct}%` }} 
                className="bg-rose-500 flex items-center justify-end px-4 font-black text-white transition-all duration-1000 vibe-juice"
            >
              <span className="animate-score-pop">{100-agreePct}%</span>
            </div>
          </div>

          <div className="space-y-4">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2 flex items-center gap-2">
               <i className="fa-solid fa-robot animate-bounce-subtle text-sky-400"></i> AI Discourse
             </h4>
             {isLoadingDebate ? (
               <div className="p-8 text-center animate-pulse bg-white/5 rounded-3xl border border-dashed border-white/10">
                 <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Gathering the panel...</p>
               </div>
             ) : (
               debate.map((op, i) => (
                 <div 
                    key={i} 
                    className="bg-slate-800/40 p-4 rounded-2xl border border-white/5 animate-in slide-in-from-left-4 hover:border-white/20 transition-all hover:translate-x-1 group" 
                    style={{ animationDelay: `${i*100}ms` }}
                 >
                    <div className="flex items-center justify-between mb-1">
                       <span className="text-[10px] font-black text-sky-400 uppercase tracking-tight group-hover:animate-pulse">@{op.name}</span>
                    </div>
                    <p className="text-xs text-slate-300 italic">"{op.opinion}"</p>
                 </div>
               ))
             )}
          </div>

          <button onClick={fetchTake} className="w-full bg-slate-800 hover:bg-slate-700 text-white py-5 rounded-2xl font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all group juicy-btn">
             <i className="fa-solid fa-rotate-right mr-2 group-hover:rotate-180 transition-transform duration-500"></i> Next Debate 🔄
          </button>
        </div>
      )}
    </div>
  );
};

export default HotTakes;
