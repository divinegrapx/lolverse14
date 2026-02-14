
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile } from '../../types';
import { ai, generateAuraNarration, generateSpeechForText } from '../../services/gemini';
import { audio } from '../../services/audio';

// Added missing Props interface to fix 'Cannot find name Props' error
interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Squinting at your aesthetic...",
  "Translating vibe to English...",
  "Consulting the crystal ball (it's cracked)...",
  "Measuring your ironic resonance...",
  "Identifying amount of main character energy...",
  "Scanning for traces of sanity (none found)...",
  "Rizzing up the neural pathways..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(56,189,248,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-sky-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Sequencing Your Vibe</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const AuraNarrator: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [narration, setNarration] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
  const [style, setStyle] = useState<'Discovery' | 'Brainrot' | 'Savage'>('Discovery');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (loading) {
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
  }, [loading]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    audio.playPop();
  };

  const startAnalysis = async () => {
    if (!image) return;
    setLoading(true);
    setNarration(null);
    audio.playLaser();
    try {
      const text = await generateAuraNarration(image, style);
      setNarration(text);
      
      const base64 = await generateSpeechForText(text, style === 'Discovery' ? 'Charon' : style === 'Savage' ? 'Kore' : 'Puck');
      if (base64) {
        const bytes = new Uint8Array(atob(base64).split('').map(c => c.charCodeAt(0)));
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const buffer = ctx.createBuffer(1, bytes.length, 24000);
        buffer.getChannelData(0).set(new Int16Array(bytes.buffer).map(v => v / 32768.0));
        const source = ctx.createBufferSource();
        source.buffer = buffer; source.connect(ctx.destination); source.start();
      }

      setUser(prev => ({ ...prev, exp: prev.exp + 100 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">AURA <span className="text-sky-400">NARRATOR</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Cinematic Persona Scan v2.1</p>
      </div>

      <div className={`relative aspect-square rounded-[3rem] overflow-hidden border-4 ${loading ? 'border-sky-400 shadow-[0_0_40px_rgba(56,189,248,0.5)]' : 'border-slate-800'} bg-slate-950 shadow-2xl`}>
        {image && !loading ? (
          <img src={image} className="w-full h-full object-cover transition-all" alt="Aura Target" />
        ) : loading ? (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md">
            <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-microphone-lines" />
          </div>
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="w-full h-full flex flex-col items-center justify-center gap-6 cursor-pointer hover:bg-slate-900 transition-colors group">
            <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-700 group-hover:text-sky-400 transition-all border border-white/5 shadow-inner">
               <i className="fa-solid fa-camera-retro text-4xl"></i>
            </div>
            <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-12 text-center">Step into the light for neural documentation</p>
          </div>
        )}
      </div>

      {!narration && !loading && image && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-3 gap-2">
              <StyleBtn label="Science" active={style === 'Discovery'} onClick={() => setStyle('Discovery')} icon="fa-dna" />
              <StyleBtn label="Brainrot" active={style === 'Brainrot'} onClick={() => setStyle('Brainrot')} icon="fa-toilet-portable" />
              <StyleBtn label="Mean" active={style === 'Savage'} onClick={() => setStyle('Savage')} icon="fa-face-rolling-eyes" />
           </div>
           <button onClick={startAnalysis} className="w-full bg-sky-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all juicy-btn">
             Start AI Docu-Roast (+100XP)
           </button>
        </div>
      )}

      {narration && !loading && (
        <div className="bg-slate-900 border-2 border-sky-400/30 p-8 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95 relative overflow-hidden group">
           <i className="fa-solid fa-quote-left absolute top-4 left-6 text-slate-800 text-4xl"></i>
           <p className="text-xl font-bold text-white italic leading-relaxed text-center relative z-10">"{narration}"</p>
           <button onClick={() => { setNarration(null); setImage(null); }} className="w-full mt-8 py-4 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors">Another Victim 🔄</button>
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

const StyleBtn: React.FC<{ label: string, active: boolean, onClick: () => void, icon: string }> = ({ label, active, onClick, icon }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all active:scale-90 ${active ? 'bg-sky-500 border-sky-400 text-slate-950 shadow-lg' : 'bg-slate-800 border-white/5 text-slate-500 hover:border-slate-700'}`}>
     <i className={`fa-solid ${icon}`}></i>
     <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default AuraNarrator;
