
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, WrongAnswerGame, Post } from '../../types';
import { generateWrongQuestion } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Searching for the wrongest truths...",
  "Inverting the encyclopedia...",
  "Consulting the lord of lies...",
  "Rewriting history poorly...",
  "Translating logic into nonsense...",
  "Formatting the brain for chaos..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="absolute inset-0 scale-[2] bg-yellow-500/10 blur-2xl animate-spin-slow rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(234,179,8,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-wiggle`}></i>
        <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent animate-[spin_2s_linear_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-yellow-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Questioning Reality</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const WrongAnswers: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState<WrongAnswerGame | null>(null);
  const [input, setInput] = useState('');
  const [lastSubmittedId, setLastSubmittedId] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(prev => {
            let nextIndex;
            do {
              nextIndex = Math.floor(Math.random() * LOADING_MESSAGES.length);
            } while (LOADING_MESSAGES[nextIndex] === prev);
            return LOADING_MESSAGES[nextIndex];
          });
          setMsgFade(true);
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const fetchQuestion = useCallback(async () => {
    setLoading(true);
    setLastSubmittedId(null);
    try {
      const q = await generateWrongQuestion();
      setGame({
        id: Date.now().toString(),
        question: q,
        answers: [
          { id: 'a1', text: 'Because space is allergic to dust.', votes: 15 },
          { id: 'a2', text: 'The government ran out of green paint.', votes: 24 }
        ]
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuestion();
  }, [fetchQuestion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !game) return;
    
    audio.playPop();
    const myId = Date.now().toString();
    setGame({
      ...game,
      answers: [{ id: myId, text: input, votes: 0 }, ...game.answers]
    });
    setInput('');
    setLastSubmittedId(myId);

    const isWin = Math.random() > 0.5;
    
    setUser(prev => {
      const nextWinStreak = isWin ? prev.winStreak + 1 : 0;
      return { 
        ...prev, 
        laughs: prev.laughs + 10, 
        exp: prev.exp + 20,
        winStreak: nextWinStreak,
        maxWinStreak: Math.max(prev.maxWinStreak, nextWinStreak),
        dailyWrongAnswerWins: isWin ? prev.dailyWrongAnswerWins + 1 : prev.dailyWrongAnswerWins,
        totalWrongAnswerWins: isWin ? prev.totalWrongAnswerWins + 1 : prev.totalWrongAnswerWins
      };
    });

    if (isWin) {
      setTimeout(() => {
        setGame(curr => curr ? {
          ...curr,
          answers: curr.answers.map(a => a.id === myId ? { ...a, votes: a.votes + 1 } : a)
        } : null);
        audio.playTaDa();
      }, 2000);
    } else {
      setTimeout(() => audio.playSadTrombone(), 1500);
    }
  };

  const handleVote = (id: string) => {
    if (!game) return;
    audio.playBloop();
    setGame({
      ...game,
      answers: game.answers.map(a => a.id === id ? { ...a, votes: a.votes + 1 } : a)
    });
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1, 
      exp: prev.exp + 5
    }));
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center">
      <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-comment-slash" />
    </div>
  );

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-right-8 duration-500 pb-32 max-w-lg mx-auto">
      <div className="text-center space-y-2 py-4">
        <span className="bg-yellow-500/20 text-yellow-400 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-yellow-500/30 animate-wiggle inline-block">
          Wrong Answers Only
        </span>
        <h2 className="text-3xl font-fun font-bold text-white leading-tight animate-in zoom-in-95 duration-700 drop-shadow-lg">
          {game?.question}
        </h2>
      </div>

      {lastSubmittedId && (
        <button 
          onClick={() => { audio.playWin(); setLastSubmittedId(null); }}
          className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 animate-in bounce-in duration-500 flex items-center justify-center gap-3 transition-all hover:scale-105 active:scale-95 juicy-btn"
        >
          <i className="fa-solid fa-share animate-bounce"></i>
          Share this Lie! (+50XP)
        </button>
      )}

      <form onSubmit={handleSubmit} className="relative group">
        <textarea 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="The wrongest answer you can imagine..."
          className="w-full bg-slate-800/50 border-2 border-slate-700 rounded-2xl p-6 text-lg focus:outline-none focus:border-yellow-400 transition-all min-h-[140px] shadow-inner group-hover:border-slate-600 hover:bg-slate-800 font-bold"
        />
        <button className="absolute bottom-4 right-4 bg-yellow-400 hover:bg-yellow-300 text-slate-900 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 hover:rotate-12 juicy-btn">
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </form>

      <div className="space-y-4">
        {game?.answers.map((answer, i) => (
          <div 
            key={answer.id} 
            className="bg-slate-800/40 border border-white/5 p-5 rounded-[2.5rem] flex justify-between items-center group hover:bg-slate-800 hover:border-yellow-500/30 transition-all animate-in slide-in-from-left-4 active:scale-98 shadow-md"
            style={{ animationDelay: `${i * 100}ms` }}
            onClick={() => handleVote(answer.id)}
          >
            <p className="text-lg font-medium text-slate-100 flex-1 pr-4 italic leading-tight group-hover:text-white transition-colors">"{answer.text}"</p>
            <button 
              className="bg-slate-700/50 hover:bg-yellow-400/20 px-4 py-2 rounded-xl flex items-center gap-2 group-hover:scale-110 active:scale-90 transition-all group active:animate-chaotic-shake"
            >
              <i className="fa-solid fa-face-grin-tears text-yellow-400 group-active:scale-150 transition-transform"></i>
              <span className={`font-black text-white ${answer.votes > 0 ? 'animate-score-pop' : ''}`}>{answer.votes}</span>
            </button>
          </div>
        ))}
      </div>

      <button 
        onClick={() => { audio.playSlideWhistle(); fetchQuestion(); }}
        className="w-full py-4 text-slate-400 hover:text-white transition-all text-sm font-bold uppercase tracking-widest hover:tracking-[0.2em] group active:scale-95"
      >
        <i className="fa-solid fa-rotate-right mr-2 group-hover:rotate-180 transition-transform duration-500"></i> Next Question
      </button>
    </div>
  );
};

export default WrongAnswers;
