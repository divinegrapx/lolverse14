
import React, { useState, useRef } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { analyzeFit } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const FitRoast: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    audio.playPop();
  };

  const startRoast = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const data = await analyzeFit(image);
      setResult(data);
      audio.playRimshot();
      setUser(prev => ({ ...prev, exp: prev.exp + 150, laughs: prev.laughs + 50 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const shareToFeed = () => {
    if (!result || !image) return;
    const post: Post = {
      id: `fit_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: image,
      caption: `Fit Roast Verdict: "${result.title}" - Score: ${result.score}/100. AI Says: ${result.roast}`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.FIT_ROAST
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 100 }));
    audio.playTaDa();
    alert("Roast blasted to the feed! 👗🔥");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">FIT <span className="text-sky-400">ROAST</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Style Audit v1.1</p>
      </div>

      <div className={`relative aspect-[3/4] bg-slate-900 border-4 ${loading ? 'border-sky-400 animate-pulse shadow-[0_0_40px_rgba(56,189,248,0.5)]' : 'border-slate-800'} rounded-[3.5rem] overflow-hidden shadow-2xl flex flex-col items-center justify-center group`}>
        {image ? (
          <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-2xl grayscale scale-125' : ''}`} alt="Fit" />
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-6 cursor-pointer group">
             <div className="w-24 h-24 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-700 group-hover:text-sky-400 transition-all border border-white/5 shadow-inner">
                <i className="fa-solid fa-shirt text-5xl"></i>
             </div>
             <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-12 text-center leading-relaxed">Present your aesthetic for neural evaluation</p>
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
             <div className="w-16 h-16 border-4 border-sky-400 border-t-transparent rounded-full animate-spin mb-8"></div>
             <p className="text-white font-fun font-bold text-xl animate-pulse">Scanning for fashion crimes...</p>
          </div>
        )}
      </div>

      {result && !loading && (
        <div className="bg-slate-900 border-4 border-sky-400/30 p-8 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95 relative overflow-hidden group">
           <div className="text-center space-y-4 relative z-10">
              <div className="inline-flex items-center gap-2 bg-sky-400/10 px-4 py-1.5 rounded-full border border-sky-400/20 text-sky-400 font-black text-[10px] uppercase tracking-widest">{result.title}</div>
              <div className="text-6xl font-fun font-bold text-white tracking-tighter">{result.score}<span className="text-2xl text-sky-400">/100</span></div>
              <p className="text-sm text-slate-300 italic">"{result.roast}"</p>
           </div>
           
           <div className="grid grid-cols-3 gap-3 mt-6 relative z-10">
              <BreakdownStat label="Aesthetic" val={result.breakdown.aesthetic} color="bg-pink-500" />
              <BreakdownStat label="Risk" val={result.breakdown.risk} color="bg-orange-500" />
              <BreakdownStat label="Irony" val={result.breakdown.irony} color="bg-sky-500" />
           </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {!image ? (
          <button onClick={() => fileInputRef.current?.click()} className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Submit Vibe</button>
        ) : !result && !loading ? (
          <button onClick={startRoast} className="w-full bg-sky-500 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">Begin Audit</button>
        ) : result && !loading ? (
          <div className="grid grid-cols-2 gap-3">
             <button onClick={shareToFeed} className="bg-emerald-500 text-slate-900 py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95">Post to Feed</button>
             <button onClick={() => { setResult(null); setImage(null); }} className="bg-slate-800 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/5 active:scale-95">Another Victim</button>
          </div>
        ) : null}
      </div>

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

const BreakdownStat: React.FC<{ label: string, val: number, color: string }> = ({ label, val, color }) => (
  <div className="bg-black/40 p-3 rounded-2xl border border-white/5 flex flex-col items-center gap-1">
     <span className="text-[7px] font-black text-slate-500 uppercase tracking-tighter">{label}</span>
     <span className="text-sm font-bold text-white">{val}%</span>
     <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
        <div style={{ width: `${val}%` }} className={`h-full ${color}`}></div>
     </div>
  </div>
);

export default FitRoast;
