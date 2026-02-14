
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateTrialCrime, getTrialVerdict } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Reviewing the evidence...",
  "Summoning the jury...",
  "Polishing the gavel...",
  "Deliberating with AI elders...",
  "Reading your defense poorly...",
  "Consulting the law of chaos..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] bg-sky-500/20 blur-3xl animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(56,189,248,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
      </div>
    </div>
    <p className={`text-xl font-fun font-bold text-white transition-all duration-300 text-center px-10 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {message}
    </p>
  </div>
);

const TheTrial: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [crime, setCrime] = useState('');
  const [defense, setDefense] = useState('');
  const [verdict, setVerdict] = useState<{ verdict: 'GUILTY' | 'NOT GUILTY', sentence: string, judgeComment: string } | null>(null);
  const [isJudging, setIsJudging] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading || isJudging) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
          setMsgFade(true);
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading, isJudging]);

  const fetchCrime = useCallback(async () => {
    setLoading(true);
    setVerdict(null);
    setDefense('');
    try {
      const c = await generateTrialCrime();
      setCrime(c);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchCrime();
  }, [fetchCrime]);

  const handleDefend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!defense.trim() || isJudging) return;
    setIsJudging(true);
    audio.playLaser();
    try {
      const v = await getTrialVerdict(crime, defense);
      setVerdict(v);
      if (v.verdict === 'GUILTY') audio.playBuzz();
      else audio.playWin();
      
      setUser(prev => ({
        ...prev,
        exp: prev.exp + 100,
        laughs: prev.laughs + (v.verdict === 'NOT GUILTY' ? 200 : 50)
      }));
    } catch (e) { console.error(e); }
    finally { setIsJudging(false); }
  };

  const shareToFeed = () => {
    if (!verdict) return;
    audio.playTaDa();
    const post: Post = {
      id: `trial_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: crime,
      caption: `I was found ${verdict.verdict}! Verdict: "${verdict.judgeComment}"`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.THE_TRIAL
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 50 }));
    alert("Trial outcome shared with the jury! ⚖️");
  };

  if (loading || isJudging) return (
    <div className="min-h-full flex items-center justify-center bg-slate-950">
       <ChaosLoader message={loadingMessage} fade={msgFade} icon={isJudging ? "fa-gavel" : "fa-scale-balanced"} />
    </div>
  );

  return (
    <div className="p-6 space-y-8 max-w-lg mx-auto animate-in fade-in duration-500 h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
         <span className="bg-sky-500/20 text-sky-400 text-[10px] font-black uppercase tracking-[0.4em] px-4 py-1.5 rounded-full border border-sky-500/30 shadow-inner animate-pulse">THE AI TRIBUNAL</span>
         <h2 className="text-3xl font-fun font-bold text-white tracking-tight">Order in the Court!</h2>
      </div>

      <div className="bg-slate-900 border-4 border-slate-800 p-10 rounded-[3rem] text-center shadow-2xl relative overflow-hidden group hover:border-slate-700 transition-all active:animate-pop-squash">
         <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <i className="fa-solid fa-scale-balanced text-9xl rotate-12"></i>
         </div>
         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">The Alleged Crime</p>
         <p className="text-2xl font-fun font-bold text-white italic leading-tight">"{crime}"</p>
      </div>

      {!verdict ? (
        <form onSubmit={handleDefend} className="space-y-4">
           <p className="text-center text-[9px] font-black text-slate-500 uppercase">State your 1-sentence defense...</p>
           <input 
             value={defense}
             onChange={(e) => setDefense(e.target.value)}
             disabled={isJudging}
             placeholder="I was framed by Big Pizza..."
             className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-6 py-4 text-white focus:border-sky-400 outline-none transition-all font-bold hover:bg-slate-700/50 active:scale-[0.98]"
           />
           <button className="w-full bg-sky-500 hover:bg-sky-400 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 active:scale-95 transition-all shimmer-effect">
             <i className="fa-solid fa-gavel"></i> Plead Not Guilty
           </button>
        </form>
      ) : (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
           <div className={`p-8 rounded-[3rem] text-center border-4 animate-pulse-glow ${verdict.verdict === 'GUILTY' ? 'bg-rose-500/10 border-rose-500' : 'bg-emerald-500/10 border-emerald-500'}`}>
              <h3 className={`text-5xl font-fun font-bold uppercase mb-4 animate-pop-squash ${verdict.verdict === 'GUILTY' ? 'text-rose-500' : 'text-emerald-500'}`}>{verdict.verdict}</h3>
              <p className="text-white font-bold italic mb-4">"{verdict.judgeComment}"</p>
              {verdict.verdict === 'GUILTY' && (
                <div className="pt-4 border-t border-white/10">
                   <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Sentence</p>
                   <p className="text-xs text-slate-300">{verdict.sentence}</p>
                </div>
              )}
           </div>
           <div className="grid grid-cols-2 gap-3">
              <button onClick={shareToFeed} className="bg-emerald-500 hover:bg-emerald-400 text-white py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Post Result</button>
              <button onClick={fetchCrime} className="bg-slate-800 hover:bg-slate-700 text-white py-5 rounded-[2rem] font-black uppercase tracking-widest active:scale-95 transition-all">Next Case</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default TheTrial;
