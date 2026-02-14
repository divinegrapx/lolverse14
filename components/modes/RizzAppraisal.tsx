
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { analyzeRizz } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const RizzAppraisal: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    setScanStep(0);
    audio.playLaser();
    
    // Aesthetic scanning simulation
    const stepsInterval = setInterval(() => {
      setScanStep(prev => (prev < 100 ? prev + 5 : 100));
    }, 150);

    try {
      const data = await analyzeRizz(image);
      clearInterval(stepsInterval);
      setScanStep(100);
      setResult(data);
      audio.playWin();
      setUser(prev => ({ ...prev, exp: prev.exp + 150 }));
      
      const container = document.getElementById('rizz-container');
      container?.classList.add('animate-chaotic-shake');
      setTimeout(() => container?.classList.remove('animate-chaotic-shake'), 300);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const shareToFeed = () => {
    if (!result || !image) return;
    const post: Post = {
      id: `rizz_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: image,
      caption: `Rizz Audit: "${result.title}" - Score: ${result.score}/100. ${result.roast}`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.RIZZ_APPRAISAL
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 100 }));
    audio.playTaDa();
    alert("Rizz levels published to the multiverse! ⚡️😎");
  };

  return (
    <div id="rizz-container" className="p-6 space-y-10 animate-in fade-in duration-500 max-w-lg mx-auto pb-32 h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-fun font-bold text-white italic uppercase tracking-tighter">RIZZ <span className="text-sky-400">APPRAISAL</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Biometric Charisma Audit v6.9</p>
      </div>

      <div className={`relative aspect-square bg-slate-900 border-4 ${loading ? 'border-sky-400 animate-pulse shadow-[0_0_40px_rgba(56,189,248,0.5)]' : 'border-slate-800'} rounded-[4rem] overflow-hidden shadow-2xl flex flex-col items-center justify-center group transition-all duration-500`}>
        {image ? (
          <div className="relative w-full h-full">
            <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-xl grayscale scale-110' : ''}`} alt="Target" />
            {loading && (
              <>
                <div className="absolute top-0 left-0 w-full h-1 bg-sky-400 shadow-[0_0_20px_#38bdf8] animate-[bounce_2s_infinite] z-30"></div>
                <div className="absolute inset-0 bg-sky-400/10 flex flex-col items-center justify-center p-8 text-center z-40 backdrop-blur-sm">
                   <div className="w-24 h-24 rounded-full border-4 border-sky-400 border-t-transparent animate-spin mb-6"></div>
                   <p className="text-white font-fun font-bold text-2xl animate-pulse">EXTRACTING AURA...</p>
                   <p className="text-sky-400 font-black text-[10px] mt-2 uppercase tracking-[0.5em]">{scanStep}% COMPLETE</p>
                </div>
              </>
            )}
          </div>
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-6 cursor-pointer group hover:scale-105 transition-all">
             <div className="w-24 h-24 bg-slate-800 rounded-[2rem] flex items-center justify-center text-slate-700 group-hover:text-sky-400 transition-all border border-white/5 shadow-inner">
                <i className="fa-solid fa-user-check text-5xl"></i>
             </div>
             <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-12 text-center leading-relaxed group-hover:text-slate-400 transition-colors">Submit visual proof of charisma for evaluation</p>
          </div>
        )}
      </div>

      {result && !loading && (
        <div className="bg-slate-900 border-4 border-sky-400/30 p-10 rounded-[4rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] animate-in zoom-in-95 relative overflow-hidden group">
           {/* Holographic Shimmer Overlay */}
           <div className="absolute inset-0 shimmer-holo opacity-40 pointer-events-none"></div>
           
           <div className="text-center space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 bg-sky-400/10 px-6 py-2 rounded-full border border-sky-400/20 text-sky-400 font-black text-xs uppercase tracking-widest animate-bounce-subtle">{result.title}</div>
              <div className="relative inline-block">
                <div className="text-8xl font-fun font-bold text-white tracking-tighter animate-pop-squash">{result.score}<span className="text-2xl text-sky-400">/100</span></div>
                <div className="absolute -top-4 -right-4 w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-slate-900 text-xl rotate-12 shadow-xl border-2 border-slate-950 animate-bounce-subtle"><i className="fa-solid fa-star"></i></div>
              </div>
              <p className="text-lg font-bold text-slate-200 italic px-4 leading-snug">"{result.roast}"</p>
           </div>
           
           <div className="grid grid-cols-3 gap-3 mt-10 relative z-10">
              <AppraisalStat label="Confidence" val={result.stats.confidence} color="bg-emerald-500" />
              <AppraisalStat label="Aura" val={result.stats.aura} color="bg-purple-500" />
              <AppraisalStat label="Irony" val={result.stats.irony} color="bg-sky-500" />
           </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {!image ? (
          <button onClick={() => fileInputRef.current?.click()} className="w-full bg-white text-slate-900 py-6 rounded-[2.5rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all juicy-btn flex items-center justify-center gap-3">
            <i className="fa-solid fa-camera"></i>
            Capture Vibe
          </button>
        ) : !result && !loading ? (
          <button onClick={startAnalysis} className="w-full bg-sky-500 text-slate-900 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.3em] shadow-xl active:scale-95 transition-all juicy-btn animate-pulse">
            Appraise My Rizz
          </button>
        ) : result && !loading ? (
          <div className="grid grid-cols-2 gap-4">
             <button onClick={shareToFeed} className="bg-emerald-500 text-slate-900 py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 juicy-btn">Post to Feed</button>
             <button onClick={() => { setResult(null); setImage(null); audio.playSlideWhistle(); }} className="bg-slate-800 text-white py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest border border-white/5 active:scale-95 juicy-btn">Scan Next</button>
          </div>
        ) : null}
      </div>

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

const AppraisalStat: React.FC<{ label: string, val: number, color: string }> = ({ label, val, color }) => (
  <div className="bg-black/40 p-4 rounded-[1.8rem] border border-white/5 flex flex-col items-center gap-2 group hover:bg-black/60 transition-colors">
     <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter group-hover:text-slate-300">{label}</span>
     <span className={`text-lg font-black text-white ${val > 0 ? 'animate-score-pop' : ''}`}>{val}%</span>
     <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden relative border border-white/5">
        <div style={{ width: `${val}%` }} className={`h-full ${color} vibe-juice animate-liquid-pulse`}></div>
     </div>
  </div>
);

export default RizzAppraisal;
