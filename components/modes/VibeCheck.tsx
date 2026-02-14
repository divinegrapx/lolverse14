
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Quantifying aura...",
  "Detecting sarcasm levels...",
  "Calibrating neural irony...",
  "Scanning your digital soul...",
  "Processing vibes...",
  "Judging your selfie choices...",
  "Consulting the vibe gods...",
  "Measuring main character energy...",
  "Filtering out boring atoms...",
  "Rizzing up the biometric sensors...",
  "Decoding ironical aesthetic...",
  "Applying filter level: GOD TIER..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean }> = ({ message, fade }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-10 animate-in fade-in zoom-in-95 duration-700">
    <div className="relative">
      <div className="absolute inset-0 scale-[2.5] bg-sky-500/20 blur-[60px] animate-pulse rounded-full"></div>
      
      {/* Scanning Rings */}
      <div className="absolute inset-[-30px] border-2 border-sky-400/20 rounded-full animate-spin-slow"></div>
      <div className="absolute inset-[-15px] border border-sky-400/10 rounded-full animate-reverse-spin"></div>
      
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] bg-slate-900 border-4 border-sky-400/50 flex flex-col items-center justify-center text-white shadow-[0_0_50px_rgba(56,189,248,0.4)] overflow-hidden animate-jiggle">
        <i className="fa-solid fa-id-card text-5xl text-sky-400 animate-pulse"></i>
        <div className="absolute inset-0 bg-sky-400/5 animate-[liquid-fill_2s_infinite]"></div>
      </div>
    </div>
    
    <div className="text-center px-10 space-y-3 max-w-sm relative z-20">
       <h3 className="text-sky-400 font-black uppercase tracking-[0.4em] text-[10px] animate-pulse">Neural Scan In Progress</h3>
       <div className="min-h-[3rem] flex items-center justify-center">
         <p className={`text-lg font-fun font-bold text-white transition-all duration-500 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}>
           "{message}"
         </p>
       </div>
    </div>
  </div>
);

const VibeCheck: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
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

  const checkVibe = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          { inlineData: { data: image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Analyze the 'vibe' of this person. Generate RPG style stats. Return JSON: { title: string, class: string, powerLevel: number, stats: { sarcasm: number, rizz: number, chaos: number, energy: number }, bio: string }" }
        ],
        config: {
          responseMimeType: 'application/json'
        }
      });
      const data = JSON.parse(response.text || '{}');
      setStats(data);
      audio.playWin();
      setUser(prev => ({ ...prev, exp: prev.exp + 150 }));
    } catch (e) {
      console.error(e);
      alert("Neural calibration error. Your vibe is too complex for the AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tighter italic">VIBE <span className="text-sky-400">CHECK</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Neural Aura Scanner v1.0</p>
      </div>

      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square bg-slate-900 border-4 border-dashed border-slate-800 rounded-[3.5rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-sky-400/50 transition-all group active:scale-95"
        >
          <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-600 group-hover:scale-110 transition-transform group-hover:text-sky-400 shadow-inner border border-white/5">
            <i className="fa-solid fa-id-card text-4xl"></i>
          </div>
          <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Upload Selfie for Scan</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative aspect-square rounded-[3.5rem] overflow-hidden border-4 border-slate-800 shadow-2xl group">
            <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-md scale-110 opacity-40' : ''}`} alt="Selfie" />
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm relative overflow-hidden">
                {/* Scanning Laser Line */}
                <div className="absolute top-0 left-0 w-full h-1 bg-sky-400 shadow-[0_0_15px_rgba(56,189,248,1)] animate-[bounce_2s_infinite] z-30"></div>
                <div className="relative z-40">
                  <ChaosLoader message={loadingMessage} fade={msgFade} />
                </div>
              </div>
            )}
          </div>

          {!stats && !loading && (
            <button 
              onClick={checkVibe}
              className="w-full bg-sky-500 hover:bg-sky-400 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-[0_20px_40px_rgba(56,189,248,0.3)] active:scale-95 transition-all animate-bounce-subtle flex items-center justify-center gap-3"
            >
              <i className="fa-solid fa-fingerprint"></i>
              Analyze My Vibe
            </button>
          )}

          {stats && (
            <div className="bg-slate-900 border-2 border-sky-400/30 p-8 rounded-[3rem] space-y-6 animate-in zoom-in-95 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <div className="text-center">
                <h3 className="text-3xl font-fun font-bold text-white animate-pop-squash">{stats.title}</h3>
                <p className="text-sky-400 font-black uppercase text-[10px] tracking-widest">{stats.class} • Power: {stats.powerLevel}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(stats.stats).map(([key, val]: any, i) => (
                  <div key={key} className="space-y-1 animate-in slide-in-from-bottom-2" style={{ animationDelay: `${i*100}ms` }}>
                    <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                      <span>{key}</span>
                      <span className="text-sky-400">{val}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden relative border border-white/5">
                      <div style={{ width: `${val}%` }} className="h-full bg-sky-400 vibe-juice animate-liquid-pulse"></div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-400 italic text-center leading-relaxed">"{stats.bio}"</p>
              <button onClick={() => { setImage(null); setStats(null); audio.playSlideWhistle(); }} className="w-full py-4 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors">Rescan Identity</button>
            </div>
          )}
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default VibeCheck;
