
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../../types';
import { generateNPCResponse, generateSpeechForText } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const GIFTS = [
  { id: 'glizzy', emoji: '🌭', label: 'Glizzy', cost: 10, voice: 'Puck' },
  { id: 'icecream', emoji: '🍦', label: 'Ice Cream', cost: 25, voice: 'Kore' },
  { id: 'rose', emoji: '🌹', label: 'Rose', cost: 5, voice: 'Zephyr' },
  { id: 'heart', emoji: '💖', label: 'Heart', cost: 50, voice: 'Fenrir' }
];

const BrainrotLive: React.FC<Props> = ({ user, setUser }) => {
  const [response, setResponse] = useState("Tap a gift to start the show...");
  const [loading, setLoading] = useState(false);
  const [hype, setHype] = useState(0);

  const sendGift = async (gift: typeof GIFTS[0]) => {
    if (user.laughs < gift.cost || loading) {
      audio.playBuzz();
      return;
    }
    setLoading(true);
    audio.playPop();
    setUser(prev => ({ ...prev, laughs: prev.laughs - gift.cost, exp: prev.exp + gift.cost }));
    setHype(prev => Math.min(100, prev + 5));

    try {
      const text = await generateNPCResponse(gift.label);
      setResponse(text);
      
      const base64 = await generateSpeechForText(text, gift.voice);
      if (base64) {
        const bytes = new Uint8Array(atob(base64).split('').map(c => c.charCodeAt(0)));
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const buffer = ctx.createBuffer(1, bytes.length, 24000);
        buffer.getChannelData(0).set(new Int16Array(bytes.buffer).map(v => v / 32768.0));
        const source = ctx.createBufferSource();
        source.buffer = buffer; source.connect(ctx.destination); source.start();
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden animate-in fade-in duration-500">
      {/* Fake Stream Interface */}
      <div className="flex-1 relative">
         <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <div className="bg-rose-600 px-3 py-1 rounded-md text-[8px] font-black text-white animate-pulse">LIVE</div>
            <div className="bg-black/50 backdrop-blur-md px-3 py-1 rounded-md text-[8px] font-black text-white">👤 14.2k</div>
         </div>

         {/* The AI Avatar (Parody NPC) */}
         <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-8">
            <div className="relative">
               <div className="w-48 h-48 rounded-full chaos-gradient animate-pulse blur-3xl opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"></div>
               <div className="w-40 h-40 rounded-[3rem] border-8 border-white/10 overflow-hidden relative shadow-2xl animate-bounce-subtle">
                  <img src="https://picsum.photos/seed/npc/400" className="w-full h-full object-cover" alt="Streamer" />
               </div>
            </div>
            
            <div className="bg-white/5 border border-white/10 p-6 rounded-[2.5rem] backdrop-blur-xl max-w-xs shadow-2xl animate-in zoom-in-95">
               <p className="text-xl font-fun font-bold text-white italic leading-tight">"{response}"</p>
            </div>
         </div>

         {/* Hype Meter */}
         <div className="absolute top-16 right-4 w-1.5 h-48 bg-slate-900 rounded-full overflow-hidden border border-white/5">
            <div style={{ height: `${hype}%` }} className="w-full bg-sky-400 absolute bottom-0 transition-all duration-700 shadow-[0_0_15px_rgba(56,189,248,1)]"></div>
         </div>
      </div>

      {/* Gift Controls */}
      <div className="glass-card p-6 border-t border-white/10 rounded-t-[3rem] space-y-6">
         <div className="flex justify-between items-center px-2">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Send Gift (Dopamine hit)</span>
            <span className="text-yellow-500 font-black text-xs">{user.laughs} Laughs Available</span>
         </div>
         <div className="grid grid-cols-4 gap-3">
            {GIFTS.map(gift => (
               <button 
                 key={gift.id}
                 onClick={() => sendGift(gift)}
                 disabled={loading}
                 className="flex flex-col items-center gap-2 p-4 bg-slate-900 rounded-[2rem] border border-white/5 active:scale-90 transition-all hover:bg-slate-800 disabled:opacity-50 group"
               >
                  <span className="text-3xl group-hover:animate-bounce">{gift.emoji}</span>
                  <span className="text-[8px] font-black text-yellow-500">{gift.cost} L</span>
               </button>
            ))}
         </div>
         <p className="text-center text-[7px] text-slate-600 font-bold uppercase tracking-widest">Gang gang! Yes yes yes! Ice cream so good!</p>
      </div>
    </div>
  );
};

export default BrainrotLive;
