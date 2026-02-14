
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, BelievedLie, Post } from '../../types';
import { generateFakeFact } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Consulting the internet's worst minds...",
  "Scanning the deep web for nonsense...",
  "Polishing the truth-o-meter...",
  "Inventing history as we speak...",
  "Fact-checking with my cat...",
  "Generating reliable-looking lies...",
  "Distorting the fabric of reality...",
  "Reading between the lines...",
  "Sifting through digital garbage...",
  "Establishing a baseline for gullibility..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="absolute inset-0 scale-[2] bg-emerald-500/10 blur-2xl animate-spin-slow rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(16,185,129,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
        <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent animate-[spin_2s_linear_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-emerald-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Consulting Elders</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const FakeFacts: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [fact, setFact] = useState<{ statement: string, isReal: boolean, explanation: string } | null>(null);
  const [selected, setSelected] = useState<boolean | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(prev => {
            let nextIndex = Math.floor(Math.random() * LOADING_MESSAGES.length);
            return LOADING_MESSAGES[nextIndex];
          });
          setMsgFade(true);
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const fetchFact = useCallback(async () => {
    setLoading(true);
    setShowResult(false);
    setSelected(null);
    try {
      const f = await generateFakeFact();
      setFact(f);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFact();
  }, [fetchFact]);

  const handleGuess = (guess: boolean) => {
    if (showResult || !fact) return;
    setSelected(guess);
    setShowResult(true);
    const isCorrect = guess === fact.isReal;
    const believedLie = guess === true && fact.isReal === false;
    
    setUser(prev => {
      const newTotalAttempts = prev.totalAttempts + 1;
      const newAccuracy = Math.round(((prev.accuracy * prev.totalAttempts) + (isCorrect ? 100 : 0)) / newTotalAttempts);
      const nextWinStreak = isCorrect ? prev.winStreak + 1 : 0;
      
      let newLeaderboard = [...prev.believedLiesLeaderboard];
      if (believedLie) {
        const existing = newLeaderboard.find(l => l.statement === fact.statement);
        if (existing) { existing.beliefCount += 1; existing.totalViews += 1; } 
        else { newLeaderboard.push({ id: Date.now().toString(), statement: fact.statement, beliefCount: 1, totalViews: 1, author: 'Gemini Agent' }); }
        newLeaderboard.sort((a, b) => b.beliefCount - a.beliefCount);
      } else if (!fact.isReal) {
        const existing = newLeaderboard.find(l => l.statement === fact.statement);
        if (existing) existing.totalViews += 1;
      }
      
      if (isCorrect) { 
        audio.playWin(); 
        return { 
          ...prev, 
          laughs: prev.laughs + 25, 
          wins: prev.wins + 1, 
          exp: prev.exp + 40, 
          accuracy: newAccuracy, 
          totalAttempts: newTotalAttempts, 
          believedLiesLeaderboard: newLeaderboard,
          winStreak: nextWinStreak,
          maxWinStreak: Math.max(prev.maxWinStreak, nextWinStreak)
        }; 
      } else { 
        audio.playBuzz(); 
        return { 
          ...prev, 
          laughs: prev.laughs + 5, 
          exp: prev.exp + 10, 
          accuracy: newAccuracy, 
          totalAttempts: newTotalAttempts, 
          believedLiesLeaderboard: newLeaderboard,
          winStreak: 0
        }; 
      }
    });
  };

  const handlePostToFeed = () => {
    if (!fact) return;
    audio.playTaDa();
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: fact.statement,
      caption: fact.isReal ? "TIL this mind-blowing FACT! 🤯" : "I can't believe I fell for this LIE! 💀",
      likes: 0, comments: [], timestamp: Date.now(), hasLiked: false
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 40 }));
    alert("Fact shared with the world! 🌎");
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center">
      <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-skull" />
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full border border-emerald-500/30">
          FakeFacts Arena
        </span>
        <h2 className="text-3xl font-fun font-bold text-white leading-tight">
          True or Trash?
        </h2>
      </div>

      <div className="bg-slate-800/50 border-2 border-slate-700/50 rounded-[2.5rem] p-8 text-center shadow-2xl relative group overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-sky-500 opacity-50"></div>
        <p className="text-xl font-bold text-slate-100 italic leading-relaxed min-h-[5rem] flex items-center justify-center">
          "{fact?.statement}"
        </p>
      </div>

      {!showResult ? (
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => handleGuess(true)} className="group flex flex-col items-center gap-3 bg-slate-800 hover:bg-emerald-500/20 border-2 border-slate-700 p-6 rounded-3xl transition-all">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center"><i className="fa-solid fa-check text-2xl text-emerald-400"></i></div>
            <span className="font-bold text-emerald-400 uppercase tracking-widest text-xs">Believe It</span>
          </button>
          <button onClick={() => handleGuess(false)} className="group flex flex-col items-center gap-3 bg-slate-800 hover:bg-rose-500/20 border-2 border-slate-700 p-6 rounded-3xl transition-all">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center"><i className="fa-solid fa-xmark text-2xl text-rose-400"></i></div>
            <span className="font-bold text-rose-400 uppercase tracking-widest text-xs">Trash</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <div className={`p-6 rounded-3xl border-2 ${selected === fact?.isReal ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-rose-500/10 border-rose-500/50'}`}>
            <div className="flex items-center gap-4 mb-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl ${fact?.isReal ? 'bg-emerald-500' : 'bg-rose-500'}`}><i className={`fa-solid ${fact?.isReal ? 'fa-check-double' : 'fa-skull'}`}></i></div>
              <div>
                <h4 className={`font-black text-xl uppercase ${fact?.isReal ? 'text-emerald-400' : 'text-rose-400'}`}>It was {fact?.isReal ? 'REAL' : 'FAKE'}!</h4>
              </div>
            </div>
            <p className="text-slate-200 text-sm italic">{fact?.explanation}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handlePostToFeed} className="flex-1 bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg flex items-center justify-center gap-2">
              <i className="fa-solid fa-share"></i> Share
            </button>
            <button onClick={fetchFact} className="flex-1 bg-slate-700 text-white py-4 rounded-2xl font-black uppercase tracking-widest">
              Next 🎲
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FakeFacts;
