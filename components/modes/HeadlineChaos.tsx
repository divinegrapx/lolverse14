
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateHeadlineScenario, generateImageForChaos } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const HeadlineChaos: React.FC<Props> = ({ user, setUser }) => {
  const [scenario, setScenario] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [headline, setHeadline] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const fetchRound = useCallback(async () => {
    setLoading(true);
    setSubmitted(false);
    setHeadline('');
    try {
      const data = await generateHeadlineScenario();
      setScenario(data);
      const img = await generateImageForChaos(data.imagePrompt);
      setImageUrl(img);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchRound();
  }, [fetchRound]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) return;
    audio.playWin();
    setSubmitted(true);
    setUser(prev => ({ ...prev, exp: prev.exp + 100, laughs: prev.laughs + 25 }));
    
    // Post to feed
    const post: Post = {
      id: `headline_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: imageUrl,
      caption: `BREAKING NEWS: ${headline}`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.HEADLINE_CHAOS
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts] }));
  };

  if (loading) return (
    <div className="h-full flex flex-col items-center justify-center p-8 space-y-8">
       <div className="w-24 h-24 rounded-3xl bg-rose-600 flex items-center justify-center text-white text-5xl shadow-2xl animate-bounce">
          <i className="fa-solid fa-newspaper"></i>
       </div>
       <p className="text-rose-500 font-black uppercase tracking-[0.4em] animate-pulse">Printing Chaos...</p>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter italic">CLICKBAIT <span className="text-rose-600">CRIMES</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-1">Write the Breaking News</p>
      </div>

      <div className="relative aspect-video rounded-[2.5rem] overflow-hidden border-4 border-slate-800 shadow-2xl bg-black">
         <img src={imageUrl} className="w-full h-full object-cover" alt="Breaking News" />
         <div className="absolute top-4 left-4 bg-rose-600 px-4 py-1.5 rounded-lg text-white font-black text-[10px] uppercase animate-pulse shadow-xl border border-rose-400/30">BREAKING</div>
      </div>

      <div className="bg-slate-900/60 p-6 rounded-[2rem] border border-white/5 italic text-slate-300 text-sm leading-relaxed text-center">
         "{scenario.scenario}"
      </div>

      {!submitted ? (
        <form onSubmit={handleSubmit} className="space-y-4">
           <textarea 
             value={headline}
             onChange={(e) => setHeadline(e.target.value)}
             placeholder="Write the most unhinged clickbait headline..."
             className="w-full bg-slate-800 border-2 border-slate-700 rounded-3xl p-5 text-sm text-white focus:border-rose-500 outline-none transition-all shadow-inner font-bold resize-none h-28"
           />
           <button 
             className="w-full bg-rose-600 hover:bg-rose-500 text-white py-5 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 juicy-btn"
             disabled={!headline.trim()}
           >
              <i className="fa-solid fa-paper-plane"></i>
              Blast to the Feed
           </button>
        </form>
      ) : (
        <div className="space-y-6 animate-in zoom-in-95">
           <div className="bg-emerald-500/10 border-2 border-emerald-500/30 p-8 rounded-[3rem] text-center">
              <i className="fa-solid fa-check-circle text-4xl text-emerald-500 mb-4 animate-bounce"></i>
              <h4 className="text-xl font-fun font-bold text-white uppercase mb-2">Headline Published!</h4>
              <p className="text-xs text-slate-400">You earned +100XP and +25L for your journalistic integrity.</p>
           </div>
           <button 
             onClick={fetchRound}
             className="w-full bg-slate-800 text-white py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-widest border border-white/5 active:scale-95 transition-all"
           >
             Next Scoop 🔄
           </button>
        </div>
      )}

      <p className="text-center text-[7px] text-slate-600 font-bold uppercase tracking-widest px-10">
        LOLVERSE Daily News is for entertainment only. Most reports are 100% artificial chaos.
      </p>
    </div>
  );
};

export default HeadlineChaos;
