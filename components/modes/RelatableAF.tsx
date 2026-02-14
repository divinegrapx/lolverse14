
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, RelatablePost } from '../../types';
import { generateRelatableMoment } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const RelatableAF: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<RelatablePost[]>([]);

  const fetchMore = useCallback(async () => {
    setLoading(true);
    try {
      const newPosts: RelatablePost[] = [];
      for (let i = 0; i < 3; i++) {
        const text = await generateRelatableMoment();
        newPosts.push({
          id: Math.random().toString(),
          text,
          reactions: {
            same: Math.floor(Math.random() * 200) + 10,
            whyMe: Math.floor(Math.random() * 100) + 5,
            noWay: Math.floor(Math.random() * 50) + 2
          }
        });
      }
      setPosts(prev => [...prev, ...newPosts]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMore();
  }, [fetchMore]);

  const react = (postId: string, type: keyof RelatablePost['reactions']) => {
    audio.playPop();
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, reactions: { ...p.reactions, [type]: p.reactions[type] + 1 } };
      }
      return p;
    }));
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + 1,
      exp: prev.exp + 5,
      dailyRelatableReactions: prev.dailyRelatableReactions + 1
    }));
  };

  return (
    <div className="p-4 space-y-6 pb-32 max-w-lg mx-auto">
      <div className="flex flex-col items-center text-center space-y-2 py-8 animate-in fade-in slide-in-from-top-4">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tight italic">RELATABLE <span className="text-purple-400 animate-pulse">AF</span></h2>
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">"Why is this literally me?"</p>
      </div>

      <div className="space-y-8">
        {posts.map((post, i) => {
          const total = post.reactions.same + post.reactions.whyMe + post.reactions.noWay;
          const communityMatch = Math.min(100, Math.round((post.reactions.same / total) * 120));
          
          return (
            <div key={post.id} className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-8 space-y-8 shadow-2xl animate-in slide-in-from-bottom-8 hover:border-purple-500/20 transition-all group" style={{ animationDelay: `${i * 150}ms` }}>
              <div className="relative">
                <p className="text-2xl font-fun font-bold text-white leading-relaxed italic group-hover:scale-[1.01] transition-transform">"{post.text}"</p>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <ReactionBtn onClick={() => react(post.id, 'same')} emoji="😭" label="SAME" count={post.reactions.same} active />
                <ReactionBtn onClick={() => react(post.id, 'whyMe')} emoji="💀" label="WHY" count={post.reactions.whyMe} />
                <ReactionBtn onClick={() => react(post.id, 'noWay')} emoji="😳" label="WOW" count={post.reactions.noWay} />
              </div>

              <div className="pt-4 border-t border-white/5">
                 <div className="flex justify-between items-center mb-1">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Community Match</span>
                    <span className="text-[10px] font-bold text-purple-400 animate-pulse">{communityMatch}%</span>
                 </div>
                 <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden relative border border-white/5">
                    <div style={{ width: `${communityMatch}%` }} className="h-full bg-purple-500 shadow-[0_0_10px_rgba(168,139,250,0.5)] transition-all duration-1000 ease-out vibe-juice animate-liquid-pulse"></div>
                    <div className="absolute inset-0 shimmer-effect opacity-30"></div>
                 </div>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={fetchMore} disabled={loading} className="w-full py-8 text-slate-500 font-black uppercase tracking-widest hover:text-white transition-colors animate-pulse juicy-btn">
        {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : 'More relatable pain ⬇️'}
      </button>
    </div>
  );
};

const ReactionBtn: React.FC<{ onClick: () => void; emoji: string; label: string; count: number; active?: boolean }> = ({ onClick, emoji, label, count, active }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 p-4 rounded-2xl border transition-all active:animate-pop-squash juicy-btn ${active ? 'bg-purple-500/10 border-purple-500/30 shadow-lg shadow-purple-500/5' : 'bg-slate-800 border-white/5 hover:border-white/10 hover:bg-slate-700'}`}>
    <span className="text-3xl mb-1 animate-bounce-subtle">{emoji}</span>
    <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">{label}</span>
    <span className={`text-xs font-black text-white ${active ? 'animate-score-pop' : ''}`}>{count}</span>
  </button>
);

export default RelatableAF;
