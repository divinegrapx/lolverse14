
import React, { useState } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { judgeKringe } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const KringeCouncil: React.FC<Props> = ({ user, setUser }) => {
  const [story, setStory] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!story.trim() || loading) return;
    setLoading(true);
    audio.playLaser();
    try {
      const data = await judgeKringe(story);
      setResult(data);
      audio.playWow();
      setUser(prev => ({ ...prev, exp: prev.exp + 75, laughs: prev.laughs + 50 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const shareResult = () => {
    if (!result) return;
    const post: Post = {
      id: `kringe_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: story,
      caption: `The Kringe Council gave me ${result.soulDamage}% Soul Damage. Verdict: "${result.judges[0].comment}"`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.KRINGE_COUNCIL
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 100 }));
    audio.playTaDa();
    alert("Trauma shared! 💀");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">KRINGE <span className="text-purple-500">COUNCIL</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Confess your sins</p>
      </div>

      {!result && (
        <form onSubmit={handleSubmit} className="space-y-4">
           <div className="bg-slate-900 border-4 border-slate-800 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
              <textarea 
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Confess your cringiest memory..."
                className="w-full bg-transparent text-white font-bold text-lg focus:outline-none min-h-[150px] relative z-10"
                disabled={loading}
              />
              <div className="absolute top-0 right-0 p-4 opacity-5">
                 <i className="fa-solid fa-gavel text-9xl"></i>
              </div>
           </div>
           <button 
             className="w-full bg-purple-600 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:scale-[1.02] flex items-center justify-center gap-3 disabled:opacity-50"
             disabled={loading || !story.trim()}
           >
             {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <><i className="fa-solid fa-gavel"></i> Receive Judgment</>}
           </button>
        </form>
      )}

      {result && (
        <div className="space-y-6 animate-in zoom-in-95">
           <div className="bg-slate-900 border-2 border-purple-500/30 p-8 rounded-[3rem] space-y-6 shadow-2xl">
              <div className="text-center">
                 <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Soul Damage</p>
                 <h3 className="text-5xl font-fun font-bold text-white mb-2">{result.soulDamage}%</h3>
                 <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div style={{ width: `${result.soulDamage}%` }} className="h-full bg-purple-500 animate-liquid-pulse"></div>
                 </div>
              </div>

              <div className="space-y-4">
                 {result.judges.map((j: any, i: number) => (
                    <div key={i} className="bg-white/5 p-4 rounded-2xl border border-white/5">
                       <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{j.name}</span>
                       <p className="text-xs text-slate-200 italic">"{j.comment}"</p>
                    </div>
                 ))}
              </div>
           </div>
           <div className="grid grid-cols-2 gap-3">
              <button onClick={shareResult} className="bg-emerald-500 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl">Post Trauma</button>
              <button onClick={() => { setResult(null); setStory(''); }} className="bg-slate-800 text-slate-400 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/5">Try Again</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default KringeCouncil;
