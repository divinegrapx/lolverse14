
import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { generateChaosHoroscope } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const SIGNS = [
  "Caffeinated Cat", "Internet Explorer", "Skibidi Toilet", "Vibe Merchant", 
  "Literal Potato", "Ghosted Emoji", "Chaos Goblin", "Drama Llamas"
];

const ChaosHoroscopes: React.FC<Props> = ({ user, setUser }) => {
  const [selectedSign, setSelectedSign] = useState<string | null>(null);
  const [reading, setReading] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const getReading = async (sign: string) => {
    setSelectedSign(sign);
    setLoading(true);
    audio.playLaser();
    try {
      const data = await generateChaosHoroscope(sign);
      setReading(data);
      audio.playTaDa();
      setUser(prev => ({ ...prev, exp: prev.exp + 50, laughs: prev.laughs + 10 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32 h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-fun font-bold text-white italic uppercase tracking-tighter">CHAOS <span className="text-purple-400">HOROSCOPE</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">The Skibidi Oracle v1.0</p>
      </div>

      {!reading && !loading ? (
        <div className="space-y-6">
          <p className="text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">Select your Chaos Sign</p>
          <div className="grid grid-cols-2 gap-3">
             {SIGNS.map(sign => (
               <button 
                 key={sign}
                 onClick={() => getReading(sign)}
                 className="bg-slate-900 border-2 border-slate-800 p-5 rounded-[2rem] text-white font-black text-xs uppercase tracking-widest hover:border-purple-500 transition-all active:scale-95 shadow-lg group"
               >
                 <span className="group-hover:text-purple-400 transition-colors">{sign}</span>
               </button>
             ))}
          </div>
        </div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-8 animate-in zoom-in-95">
           <div className="relative">
              <div className="absolute inset-0 scale-[2] bg-purple-500/10 blur-[50px] animate-pulse rounded-full"></div>
              <div className="w-32 h-32 rounded-full border-8 border-slate-800 border-t-purple-500 animate-spin shadow-2xl"></div>
           </div>
           <p className="text-white font-fun font-bold text-xl animate-pulse">Reading the alignment of the memes...</p>
        </div>
      ) : (
        <div className="space-y-8 animate-in zoom-in-95">
           <div className="bg-slate-900 border-4 border-purple-500/30 p-10 rounded-[4rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                 <i className="fa-solid fa-moon-stars text-9xl text-purple-400"></i>
              </div>
              <div className="text-center space-y-6 relative z-10">
                 <div className="space-y-1">
                    <span className="text-[9px] font-black text-purple-400 uppercase tracking-[0.4em]">The Oracle Speaks to the {selectedSign}</span>
                    <h3 className="text-2xl font-fun font-bold text-white leading-tight">"{reading.prediction}"</h3>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
                       <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Lucky Item</p>
                       <p className="text-xs font-bold text-white">{reading.luckyItem}</p>
                    </div>
                    <div className="bg-black/40 p-4 rounded-3xl border border-white/5">
                       <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Current Mood</p>
                       <p className="text-xs font-bold text-white">{reading.mood}</p>
                    </div>
                 </div>
              </div>
           </div>
           <button 
             onClick={() => { setReading(null); setSelectedSign(null); audio.playSlideWhistle(); }} 
             className="w-full py-5 rounded-[2rem] bg-slate-800 text-slate-400 font-black uppercase text-[10px] tracking-[0.2em] border border-white/5 active:scale-95 transition-all juicy-btn"
           >
             Next Prophecy 🔄
           </button>
        </div>
      )}
    </div>
  );
};

export default ChaosHoroscopes;
