
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { UserProfile } from '../../types';
import { audio } from '../../services/audio';
import { generateRoastBattleResponse } from '../../services/gemini';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

interface BattleMessage {
  id: string;
  sender: 'user' | 'rival';
  text: string;
  reaction?: string;
  hype?: number;
}

const ComedyArena: React.FC<Props> = ({ user, setUser }) => {
  const [messages, setMessages] = useState<BattleMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [rival, setRival] = useState({ name: 'SavageBot_9000', avatar: 'https://picsum.photos/seed/bot/100' });
  const [hype, setHype] = useState(50);
  const [round, setRound] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking || isGameOver) return;

    const userMsg: BattleMessage = { id: `u_${Date.now()}`, sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);
    audio.playPop();

    // Context for Gemini
    const context = messages.map(m => `${m.sender}: ${m.text}`).join('\n');
    
    try {
      const response = await generateRoastBattleResponse(context, input);
      
      const rivalMsg: BattleMessage = { 
        id: `r_${Date.now()}`, 
        sender: 'rival', 
        text: response.insult,
        reaction: response.crowdReaction,
        hype: response.hypeLevel
      };

      setTimeout(() => {
        setMessages(prev => [...prev, rivalMsg]);
        setHype(prev => {
            const delta = response.hypeLevel > 50 ? 5 : -5;
            return Math.min(100, Math.max(0, prev + delta));
        });
        setIsThinking(false);
        audio.playWow();

        if (round >= 3) {
            setIsGameOver(true);
            const userWon = hype > 50;
            if (userWon) {
                audio.playWin();
                setUser(prev => ({ ...prev, laughs: prev.laughs + 100, exp: prev.exp + 200, wins: prev.wins + 1 }));
            } else {
                audio.playSadTrombone();
            }
        } else {
            setRound(r => r + 1);
        }
      }, 1500);

    } catch (e) {
      console.error(e);
      setIsThinking(false);
    }
  };

  const resetBattle = () => {
    setMessages([]);
    setHype(50);
    setRound(1);
    setIsGameOver(false);
    audio.playSlideWhistle();
  };

  return (
    <div className="p-4 h-full flex flex-col max-w-lg mx-auto pb-32 animate-in fade-in duration-500">
      {/* Arena Header */}
      <div className="flex items-center justify-between mb-6 bg-slate-800/50 p-4 rounded-3xl border border-white/5 animate-border-flash shadow-xl">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => audio.playPop()}>
          <img 
            src={user.avatar} 
            className="w-10 h-10 rounded-xl border-2 border-sky-400 transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(56,189,248,0.6)]" 
            alt="Me" 
          />
          <div className="text-[10px] font-black text-sky-400 uppercase tracking-widest animate-pulse">You</div>
        </div>
        
        <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1">Round {round}/3</span>
            <div className="w-24 h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5 relative">
              <div style={{ width: `${hype}%` }} className={`h-full transition-all duration-1000 ${hype > 50 ? 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.5)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,114,182,0.5)]'}`}></div>
              <div className="absolute inset-0 shimmer-effect opacity-20"></div>
            </div>
            <span className="text-[8px] font-bold text-white uppercase mt-1 tracking-widest">Hype Meter</span>
        </div>

        <div className="flex items-center gap-3 text-right group cursor-pointer" onClick={() => audio.playPop()}>
          <div className="text-[10px] font-black text-rose-500 uppercase tracking-widest animate-pulse">{rival.name}</div>
          <img 
            src={rival.avatar} 
            className="w-10 h-10 rounded-xl border-2 border-rose-500 transition-all duration-300 group-hover:-rotate-12 group-hover:scale-110 group-hover:shadow-[0_0_15px_rgba(244,114,182,0.6)]" 
            alt="Rival" 
          />
        </div>
      </div>

      {/* Battle Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar space-y-4 pr-2 mb-4">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
             <i className="fa-solid fa-swords text-6xl animate-bounce-subtle"></i>
             <p className="text-sm font-bold uppercase tracking-widest">Deliver the first blow!</p>
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-start' : 'items-end'} animate-in slide-in-from-${m.sender === 'user' ? 'left' : 'right'}-4 duration-300`}>
             <div className={`max-w-[80%] p-4 rounded-3xl text-sm font-bold shadow-xl transition-transform hover:scale-[1.02] ${m.sender === 'user' ? 'bg-sky-500 text-white rounded-tl-none' : 'bg-slate-800 text-slate-100 rounded-tr-none border border-white/5'}`}>
               {m.text}
             </div>
             {m.reaction && (
               <div className="mt-1 px-3 py-1 bg-white/10 rounded-full text-[10px] font-black text-yellow-400 animate-bounce">
                 {m.reaction}
               </div>
             )}
          </div>
        ))}
        {isThinking && (
          <div className="flex items-center gap-2 text-slate-500 animate-pulse px-2">
             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-150"></div>
             <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-300"></div>
          </div>
        )}
      </div>

      {/* Input Area */}
      {!isGameOver ? (
        <form onSubmit={handleSend} className="flex gap-2">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isThinking}
            placeholder="Roast 'em..."
            className="flex-1 bg-slate-800 border-2 border-slate-700 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-rose-500 transition-all font-bold text-white placeholder:opacity-50 hover:bg-slate-700/50"
          />
          <button className="bg-rose-600 hover:bg-rose-500 text-white w-14 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all group">
            <i className="fa-solid fa-fire group-hover:scale-125 transition-transform"></i>
          </button>
        </form>
      ) : (
        <div className="space-y-4 animate-in zoom-in-95">
           <div className={`p-6 rounded-[2rem] text-center border-4 animate-pulse-glow ${hype > 50 ? 'bg-sky-500/20 border-sky-400' : 'bg-rose-500/20 border-rose-500'}`}>
              <h3 className="text-3xl font-fun font-bold text-white uppercase tracking-tighter animate-bounce">
                {hype > 50 ? 'ARENA CHAMPION! 👑' : 'TOTAL KO. 💀'}
              </h3>
              <p className="text-xs font-bold text-slate-300 mt-2 italic">
                {hype > 50 ? `You schooled ${rival.name}!` : `Better luck next time, jester.`}
              </p>
           </div>
           <button 
             onClick={resetBattle}
             className="w-full chaos-gradient text-white py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all shimmer-effect"
           >
             Go Again
           </button>
        </div>
      )}
    </div>
  );
};

export default ComedyArena;
