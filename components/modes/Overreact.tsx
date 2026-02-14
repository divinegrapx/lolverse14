
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../../types';
import { generateDramaScenario, getDramaVerdict } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Finding things to cry about...",
  "Inflating the drama balloon...",
  "Consulting the queen of Karens...",
  "Searching for the manager...",
  "Oiling the squeaky wheel...",
  "Preparing the tiny violin..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="absolute inset-0 scale-[2] bg-amber-500/10 blur-2xl animate-spin-slow rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(245,158,11,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-wiggle`}></i>
        <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent animate-[spin_2s_linear_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-amber-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Scanning Grievances</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const Overreact: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState('');
  const [level, setLevel] = useState(50);
  const [verdict, setVerdict] = useState('');
  const [isJudging, setIsJudging] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading || isJudging) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(prev => {
            let nextIndex;
            do { nextIndex = Math.floor(Math.random() * LOADING_MESSAGES.length); } 
            while (LOADING_MESSAGES[nextIndex] === prev);
            return LOADING_MESSAGES[nextIndex];
          });
          setMsgFade(true);
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading, isJudging]);

  const fetchProblem = useCallback(async () => {
    setLoading(true);
    setVerdict('');
    setLevel(50);
    try {
      const p = await generateDramaScenario();
      setProblem(p);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProblem();
  }, [fetchProblem]);

  const handleJudge = async () => {
    setIsJudging(true);
    audio.playLaser();
    try {
      const v = await getDramaVerdict(problem, level);
      setVerdict(v);
      audio.playTaDa();
      setUser(prev => ({ 
        ...prev, 
        laughs: prev.laughs + 15,
        exp: prev.exp + 50,
        totalMeltdowns: level >= 90 ? prev.totalMeltdowns + 1 : prev.totalMeltdowns
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsJudging(false);
    }
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center">
      <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-face-angry" />
    </div>
  );

  const isCritical = level >= 80;

  return (
    <div className={`p-6 space-y-8 h-full flex flex-col justify-center transition-all duration-500 ${isCritical ? 'bg-red-900/10' : ''}`}>
      <div className="text-center space-y-2 animate-in slide-in-from-top-4 duration-500">
        <span className="bg-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-[0.4em] px-4 py-1.5 rounded-full border border-amber-500/30 shadow-lg animate-pulse inline-block">
          The Drama Meter
        </span>
        <h2 className="text-3xl font-fun font-bold text-white leading-tight drop-shadow-md">
          How big of a problem is this?
        </h2>
      </div>

      <div className={`bg-slate-800/80 border-4 transition-all duration-300 ${isCritical ? 'border-red-500 animate-wiggle shadow-[0_0_50px_rgba(239,68,68,0.3)]' : 'border-slate-700'} p-10 rounded-[3rem] text-center shadow-2xl relative overflow-hidden group active:scale-[0.98]`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000"></div>
        <div className="absolute -left-4 -top-2 opacity-10 text-8xl text-amber-500 group-hover:rotate-12 transition-transform">“</div>
        <p className={`text-2xl font-black italic leading-relaxed relative z-10 px-4 transition-colors ${isCritical ? 'text-white' : 'text-slate-100'}`}>
          {problem}
        </p>
      </div>

      <div className="space-y-12 pb-12">
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
               <span className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Chill Level</span>
               <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Inner Peace</span>
            </div>
            <div className="text-center">
              <span className={`text-4xl font-black font-fun transition-all duration-300 inline-block ${isCritical ? 'text-red-500 scale-125 animate-score-pop' : 'text-amber-400'}`}>
                {level}%
              </span>
              <p className={`text-[10px] font-black uppercase tracking-widest mt-1 transition-all ${isCritical ? 'text-red-400 animate-pulse' : 'text-slate-500'}`}>
                {isCritical ? 'Atomic Meltdown' : 'Standard Griping'}
              </p>
            </div>
            <div className="flex flex-col items-end">
               <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Drama Level</span>
               <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">Total Chaos</span>
            </div>
          </div>
          
          <div className="relative group px-2">
            <div className={`absolute -inset-1 rounded-full blur-md opacity-0 group-hover:opacity-40 transition-opacity ${isCritical ? 'bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]' : 'bg-amber-400'}`}></div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              step="5"
              value={level}
              onChange={(e) => { setLevel(parseInt(e.target.value)); audio.playBloop(); }}
              className={`w-full h-8 rounded-full appearance-none cursor-pointer border-4 border-slate-900 transition-all ${isCritical ? 'accent-red-500 bg-red-950/50' : 'accent-amber-500 bg-slate-800'}`}
            />
          </div>
        </div>

        {!verdict ? (
          <button 
            onClick={handleJudge}
            disabled={isJudging}
            className={`w-full py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 group relative overflow-hidden animate-pop-squash juicy-btn ${isCritical ? 'bg-red-600 text-white shadow-red-500/20' : 'bg-amber-500 text-slate-900 shadow-amber-500/20'}`}
          >
            {isJudging ? (
              <i className="fa-solid fa-spinner animate-spin text-2xl"></i>
            ) : (
              <>
                <i className={`fa-solid fa-gavel text-xl transition-transform group-hover:-rotate-45`}></i>
                Final Verdict
              </>
            )}
            <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          </button>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-bottom-6 duration-700">
            <div className="bg-white/5 border-2 border-white/10 p-8 rounded-[2.5rem] text-center shadow-xl backdrop-blur-md relative overflow-hidden group">
              <div className="absolute inset-0 chaos-gradient opacity-5 group-hover:opacity-10 transition-opacity"></div>
              <h4 className="text-amber-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4 relative z-10">Gemini's Analysis</h4>
              <p className="text-xl font-medium text-slate-200 italic leading-relaxed relative z-10 animate-pop-squash">"{verdict}"</p>
            </div>
            <button 
              onClick={fetchProblem}
              className="w-full chaos-gradient text-white py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:scale-[1.02] flex items-center justify-center gap-3 juicy-btn"
            >
              <i className="fa-solid fa-arrow-right-long"></i>
              Find More Drama
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Overreact;
