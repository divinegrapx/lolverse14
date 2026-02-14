
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, Caption, Post, GameMode } from '../../types';
import { generateFunnyImagePrompt, generateImageForChaos } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Bribing the meme gods...",
  "Searching for the exit of Ohio...",
  "Downloading common sense (0% progress)...",
  "Rizzing up the processor...",
  "Paying the Fanum Tax...",
  "Consulting the council of clowns..."
];

const CaptionChaos: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [input, setInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [msgIndex, setMsgIndex] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => setMsgIndex(p => (p + 1) % LOADING_MESSAGES.length), 2000);
      return () => clearInterval(interval);
    }
  }, [loading]);

  useEffect(() => {
    if (!loading && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && !loading) {
      audio.playBuzz();
    }
  }, [loading, timeLeft]);

  const startNewRound = useCallback(async () => {
    setIsRefreshing(true);
    audio.playPop();
    try {
      const prompt = await generateFunnyImagePrompt();
      const img = await generateImageForChaos(prompt);
      setImageUrl(img);
      setCaptions([]);
      setTimeLeft(60);
    } catch (e) { console.error(e); }
    finally { setLoading(false); setIsRefreshing(false); }
  }, []);

  useEffect(() => { startNewRound(); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    audio.playTaDa();
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
      setCaptions([]);
      setTimeLeft(60);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    audio.playRimshot();
    const newCaption: Caption = {
      id: Date.now().toString(),
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      text: input,
      votes: 0
    };
    setCaptions(prev => [newCaption, ...prev]);
    setInput('');
    setUser(prev => ({ ...prev, exp: prev.exp + 25 }));
    
    // Add physical shake feedback to the whole container
    const container = document.getElementById('game-container');
    container?.classList.add('animate-chaotic-shake');
    setTimeout(() => container?.classList.remove('animate-chaotic-shake'), 300);
  };

  const handleVote = (id: string) => {
    audio.playWow();
    setCaptions(prev => prev.map(c => c.id === id ? { ...c, votes: c.votes + 1 } : c));
    setUser(prev => ({ ...prev, exp: prev.exp + 5 }));
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-8 animate-in fade-in duration-1000">
      <div className="relative">
        <div className="absolute inset-0 scale-[2] chaos-gradient blur-3xl opacity-20 animate-pulse"></div>
        <div className="w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-2xl animate-pop-squash infinite">
          <i className="fa-solid fa-wand-magic-sparkles"></i>
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-fun font-bold text-white uppercase tracking-tighter">Summoning Chaos</h3>
        <p className="text-sky-400 font-black uppercase text-[10px] tracking-[0.4em] animate-pulse">"{LOADING_MESSAGES[msgIndex]}"</p>
      </div>
    </div>
  );

  const isLowTime = timeLeft < 10;

  return (
    <div id="game-container" className="p-4 space-y-6 pb-24 max-w-lg mx-auto h-full flex flex-col transition-colors duration-500 overflow-y-auto no-scrollbar">
      <div className="flex items-center justify-between px-2">
        <div className="flex flex-col">
          <h2 className="text-2xl font-fun font-bold text-white tracking-tighter uppercase italic">Caption <span className="text-pink-500">Chaos</span></h2>
          <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">Roast the Neural Dream</p>
        </div>
        <div className="flex flex-col items-end">
          <div className="flex items-center gap-2">
             <i className={`fa-solid fa-clock text-lg ${isLowTime ? 'text-rose-500 animate-wiggle' : 'text-sky-400'}`}></i>
             <span className={`text-2xl font-black font-fun transition-all ${isLowTime ? 'text-rose-500 scale-125 animate-heartbeat' : 'text-white'}`}>{timeLeft}s</span>
          </div>
          <div className="w-24 h-2.5 bg-slate-900 rounded-full overflow-hidden mt-1 border border-white/5 relative">
             <div 
               style={{ width: `${(timeLeft/60)*100}%` }} 
               className={`h-full transition-all duration-1000 vibe-juice ${isLowTime ? 'bg-rose-500 shadow-[0_0_15px_#f43f5e]' : 'bg-sky-400'}`}
             ></div>
          </div>
        </div>
      </div>

      <div className="relative group aspect-square rounded-[3.5rem] overflow-hidden border-4 border-slate-800 shadow-2xl bg-slate-900 group">
        <img 
          src={imageUrl} 
          className={`w-full h-full object-cover transition-all duration-1000 ${isRefreshing ? 'blur-2xl scale-110 opacity-40' : 'blur-0 group-hover:scale-105'}`} 
          alt="Chaos Prompt" 
        />
        {isRefreshing && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        
        {/* Upload Overlay Button */}
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-6 right-6 w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 flex items-center justify-center text-white shadow-2xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95"
        >
          <i className="fa-solid fa-camera-retro text-xl"></i>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 relative">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Unleash the spice..."
          className="flex-1 bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-pink-500 outline-none transition-all font-bold placeholder:text-slate-600 shadow-inner"
        />
        <button className="bg-pink-500 text-white w-16 rounded-2xl flex items-center justify-center shadow-lg active:scale-90 transition-all juicy-btn shadow-pink-500/20 group">
          <i className="fa-solid fa-plus text-xl group-hover:rotate-90 transition-transform"></i>
        </button>
      </form>

      <div className="flex-1 space-y-4 pr-1">
        {captions.map((cap, i) => (
          <div key={cap.id} className="bg-slate-900/60 p-5 rounded-[2.5rem] border border-white/5 flex items-center justify-between group animate-in slide-in-from-right-4 duration-300 hover:border-sky-500/30 transition-all" style={{ animationDelay: `${i*100}ms` }}>
            <div className="flex items-center gap-4 flex-1">
              <img src={cap.userAvatar} className="w-12 h-12 rounded-2xl border-2 border-slate-700 object-cover group-hover:scale-110 transition-transform" alt="" />
              <div className="min-w-0">
                <p className="text-[10px] font-black text-sky-400 uppercase tracking-tight">@{cap.username}</p>
                <p className="text-sm font-bold text-white leading-tight italic">"{cap.text}"</p>
              </div>
            </div>
            <button 
              onClick={() => handleVote(cap.id)}
              className="flex flex-col items-center gap-1 group/vote active:animate-pop-squash juicy-btn"
            >
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl text-rose-500 hover:bg-rose-500/20 transition-all border border-white/10 group-hover/vote:scale-110 shadow-lg">
                <i className="fa-solid fa-heart"></i>
              </div>
              <span className={`text-[10px] font-black text-slate-500 uppercase transition-all ${cap.votes > 0 ? 'text-rose-400 animate-score-pop' : ''}`}>{cap.votes}</span>
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 shrink-0">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="py-4 bg-slate-800 text-slate-300 rounded-[1.5rem] font-black uppercase text-[9px] tracking-[0.3em] border border-white/5 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <i className="fa-solid fa-upload"></i> Use My Photo
        </button>
        <button onClick={startNewRound} className="py-4 text-slate-600 hover:text-white transition-all font-black uppercase text-[9px] tracking-[0.3em] active:scale-95 group flex items-center justify-center gap-2">
          <i className="fa-solid fa-rotate group-hover:rotate-180 transition-transform duration-500"></i>
          Skip Round
        </button>
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
    </div>
  );
};

export default CaptionChaos;
