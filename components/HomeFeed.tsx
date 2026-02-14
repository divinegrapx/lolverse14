
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, Post, GameMode } from '../types';
import { audio } from '../services/audio';
import { generateCursedAd } from '../services/gemini';
import ShareModal from './ShareModal';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const STREAK_RIVALS = [
  { id: 'r1', name: 'MemeGod', avatar: 'https://picsum.photos/seed/mg/100', streak: 12, live: true, chaos: 90 },
  { id: 'r2', name: 'SavageBot', avatar: 'https://picsum.photos/seed/sb/100', streak: 8, live: false, chaos: 40 },
  { id: 'r3', name: 'PizzaRat', avatar: 'https://picsum.photos/seed/pr/100', streak: 5, live: true, chaos: 75 },
  { id: 'r4', name: 'GhostFace', avatar: 'https://picsum.photos/seed/gf/100', streak: 4, live: false, chaos: 10 },
  { id: 'r5', name: 'NyanCoder', avatar: 'https://picsum.photos/seed/ny/100', streak: 21, live: true, chaos: 99 },
];

const MOCK_POSTS: Post[] = [
  {
    id: 'p1', userId: 'u2', username: 'MemeQueen', userAvatar: 'https://picsum.photos/seed/queen/100',
    type: 'image', content: 'https://picsum.photos/seed/meme1/600', caption: 'Last pizza slice struggle 🍕🐈',
    likes: 1242, comments: [], timestamp: Date.now() - 3600000, hasLiked: false, gifts: []
  },
  {
    id: 'p2', userId: 'u3', username: 'ChaosKing', userAvatar: 'https://picsum.photos/seed/king/100',
    type: 'text', content: 'Pineapple on pizza is engineering.', caption: '#PizzaDebate',
    likes: 85, comments: [], timestamp: Date.now() - 7200000, hasLiked: true, gifts: [], chaosEffect: 'glitch', isTrending: true
  },
  {
    id: 'p3', userId: 'u4', username: 'Rizzler_Official', userAvatar: 'https://picsum.photos/seed/rizz/100',
    type: 'image', content: 'https://picsum.photos/seed/style/600', caption: 'Rate the fit or perish. 💀',
    likes: 540, comments: [], timestamp: Date.now() - 15000000, hasLiked: false, gifts: [], gameMode: GameMode.FIT_ROAST
  }
];

const HomeFeed: React.FC<Props> = ({ user, setUser }) => {
  const navigate = useNavigate();
  // Initialize with MOCK_POSTS + user.posts so user sees something immediately
  const [posts, setPosts] = useState<Post[]>(() => [...MOCK_POSTS, ...user.posts]);
  const [sharingPost, setSharingPost] = useState<Post | null>(null);
  
  // Robust check for dark mode based on body class
  const [isDark, setIsDark] = useState(document.body.classList.contains('dark'));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.body.classList.contains('dark'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const initializeFeed = async () => {
      try {
        const adData = await generateCursedAd();
        const adPost: Post = {
          id: 'ad_1', userId: 'ad_bot', username: 'SPONSORED_CHAOS', userAvatar: 'https://picsum.photos/seed/ad/100',
          type: 'text', content: adData.description, caption: adData.tagline,
          likes: 9999, comments: [], timestamp: Date.now(), isAd: true, adLink: '#'
        };
        // Refresh with the ad inserted
        setPosts([adPost, ...MOCK_POSTS, ...user.posts]);
      } catch (e) {
        // If ad fails, we already have mock posts from initialization
      }
    };
    initializeFeed();
  }, [user.posts]);

  const handleLike = (e: React.MouseEvent, postId: string) => {
    audio.playPop();
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const newLikes = p.hasLiked ? p.likes - 1 : p.likes + 1;
        return { ...p, likes: newLikes, hasLiked: !p.hasLiked };
      }
      return p;
    }));
    setUser(prev => ({ ...prev, exp: prev.exp + 5 }));
  };

  return (
    <div className="flex flex-col gap-6 p-4 pb-32 animate-in fade-in duration-700 overflow-x-hidden">
      {sharingPost && (
        <ShareModal 
          post={sharingPost} 
          user={user} 
          onClose={() => setSharingPost(null)} 
          onShareSuccess={() => setUser(p => ({...p, exp: p.exp+25}))}
        />
      )}

      {/* Dynamic Stories Hub */}
      <div className="flex gap-5 overflow-x-auto no-scrollbar py-2 px-1 shrink-0 snap-x snap-mandatory">
        
        {/* GO LIVE CARD */}
        <div className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer snap-center" onClick={() => { audio.playLaser(); navigate('/games/golive'); }}>
           <div className="w-16 h-16 rounded-[1.5rem] border-2 border-rose-500/50 p-1 group-hover:border-rose-500 transition-all relative group-active:scale-90">
              <div className="w-full h-full rounded-[1.2rem] bg-rose-600 flex flex-col items-center justify-center relative overflow-hidden shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-heartbeat">
                 <i className="fa-solid fa-tower-broadcast text-white text-xl group-hover:scale-125 transition-transform"></i>
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] text-rose-600 shadow-lg animate-pop-squash">
                <i className="fa-solid fa-plus font-black"></i>
              </div>
           </div>
           <span className="text-[8px] font-black uppercase text-rose-500 tracking-widest">GO LIVE</span>
        </div>

        {/* PROFILE/POST STORY */}
        <div className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer snap-center" onClick={() => navigate('/profile')}>
           <div className="w-16 h-16 rounded-[1.5rem] border-2 border-dashed border-slate-700 p-1 group-hover:border-sky-400 transition-all relative group-active:scale-90">
              <div className="w-full h-full rounded-[1.2rem] bg-slate-800 flex items-center justify-center relative overflow-hidden">
                 <img src={user.avatar} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="Me" />
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="fa-solid fa-plus text-white text-xs"></i>
                 </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-sky-500 rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] text-white shadow-lg">
                <i className="fa-solid fa-camera"></i>
              </div>
           </div>
           <span className="text-[8px] font-black uppercase text-slate-500 tracking-widest">My Aura</span>
        </div>

        {STREAK_RIVALS.map(rival => (
          <div key={rival.id} className="flex flex-col items-center gap-2 shrink-0 group cursor-pointer snap-center">
            <div className={`w-16 h-16 rounded-[1.5rem] p-1 border-2 transition-all group-active:scale-90 ${rival.live ? 'border-rose-500 animate-pulse-glow shadow-[0_0_15px_rgba(244,63,94,0.3)]' : 'border-slate-800'}`}>
              <div className="w-full h-full rounded-[1.2rem] bg-slate-900 border-2 border-slate-950 overflow-hidden relative">
                 <img src={rival.avatar} className={`w-full h-full object-cover transition-transform group-hover:scale-110 ${rival.chaos > 80 ? 'animate-wiggle' : ''}`} alt="" />
                 {rival.live && <div className="absolute top-0 left-0 right-0 bg-rose-600 text-[6px] font-black text-center text-white py-0.5 animate-pulse">LIVE</div>}
              </div>
            </div>
            <span className="text-[8px] font-black uppercase text-slate-400 truncate w-16 text-center">@{rival.name}</span>
          </div>
        ))}
      </div>

      <div className={`p-4 rounded-[2.5rem] border shadow-xl flex items-center gap-4 transition-all hover:scale-[1.01] active:scale-95 group ${isDark ? 'bg-slate-900/60 border-white/5' : 'bg-white border-slate-100'}`}>
        <div className="relative group-hover:rotate-3 transition-transform">
          <img src={user.avatar} className="w-11 h-11 rounded-[1rem] object-cover border border-slate-700" alt="" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 animate-heartbeat"></div>
        </div>
        <div onClick={() => { audio.playPop(); navigate('/games'); }} className={`flex-1 px-5 py-3 rounded-2xl cursor-pointer font-bold text-sm ${isDark ? 'bg-slate-800/50 text-slate-500' : 'bg-slate-100 text-slate-400'} group-hover:text-sky-400 transition-colors`}>
          What's the spice today?
        </div>
        <i className="fa-solid fa-wand-magic-sparkles text-slate-700 group-hover:text-sky-400 transition-colors pr-2 animate-bounce-subtle"></i>
      </div>

      <div className="space-y-12">
        {posts.map((post, i) => (
          <div key={post.id} className={`relative rounded-[3.5rem] border overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.3)] group transition-all duration-500 hover:shadow-[0_30px_70px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-8 ${isDark ? 'bg-slate-900/40 border-white/5' : 'bg-white border-slate-100'}`} style={{ animationDelay: `${i * 100}ms` }}>
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative group-hover:scale-105 transition-transform">
                  <img src={post.userAvatar} className="w-12 h-12 rounded-[1.2rem] object-cover border-2 border-slate-800 group-hover:border-sky-400 transition-colors" alt="" />
                  {(post.isTrending || post.isAd) && (
                    <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-950 flex items-center justify-center shadow-lg animate-pop-squash ${post.isAd ? 'bg-emerald-400' : 'bg-yellow-400'}`}>
                       <i className={`fa-solid ${post.isAd ? 'fa-dollar-sign' : 'fa-bolt'} text-[8px] text-slate-900`}></i>
                    </div>
                  )}
                </div>
                <div>
                  <h4 className={`text-sm font-black uppercase tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>@{post.username}</h4>
                  <p className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.3em]">{post.isAd ? 'SPONSORED' : (post.gameMode?.replace('_', ' ') || 'Universe Feed')}</p>
                </div>
              </div>
              <button className="text-slate-600 hover:text-white transition-colors p-2 active:scale-90"><i className="fa-solid fa-ellipsis"></i></button>
            </div>

            <div className="px-3">
              <div className={`relative rounded-[2.5rem] overflow-hidden ${isDark ? 'bg-slate-950' : 'bg-slate-100'} border border-white/5 group-hover:shadow-[0_0_40px_rgba(0,0,0,0.4)] transition-all`}>
                {post.type === 'image' ? (
                  <img src={post.content} className="w-full aspect-square object-cover group-hover:scale-[1.05] transition-transform duration-1000" alt="" />
                ) : post.type === 'video' ? (
                  <video src={post.content} className="w-full aspect-square object-cover" autoPlay loop muted playsInline />
                ) : (
                  <div className="p-12 text-center flex flex-col items-center justify-center aspect-square relative overflow-hidden">
                    <i className={`fa-solid ${post.isAd ? 'fa-rectangle-ad' : 'fa-quote-left'} absolute top-8 left-8 text-white/5 text-7xl group-hover:scale-110 transition-transform`}></i>
                    <p className={`text-2xl font-fun font-bold italic relative z-10 leading-tight ${isDark ? 'text-white' : 'text-slate-800'} animate-in zoom-in-90 duration-500`}>"{post.content}"</p>
                  </div>
                )}
                
                {post.caption && (
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                     <p className="text-white font-bold italic text-sm leading-snug drop-shadow-lg group-hover:translate-y-[-4px] transition-transform duration-500">"{post.caption}"</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 flex items-center justify-around">
              <ReactionItem icon="fa-heart" label="LOL" count={post.likes} active={post.hasLiked} onClick={(e) => handleLike(e, post.id)} color="text-rose-500" isDark={isDark} />
              <ReactionItem icon="fa-comment" label="Spit" count={post.comments.length} color="text-sky-400" isDark={isDark} />
              <ReactionItem icon="fa-fire-flame-curved" label="Spice" color="text-orange-500" isDark={isDark} />
              <ReactionItem icon="fa-share-nodes" label="Blast" color="text-emerald-400" isDark={isDark} onClick={() => setSharingPost(post)} />
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <div className="py-20 text-center opacity-40 animate-pulse">
             <i className="fa-solid fa-feed text-6xl mb-4 text-slate-500"></i>
             <p className="font-bold uppercase tracking-widest text-slate-400">Feed is vacuuming chaos...</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ReactionItem: React.FC<{ icon: string; label: string; count?: number; active?: boolean; color: string; onClick?: (e: any) => void; isDark: boolean }> = ({ icon, label, count, active, color, onClick, isDark }) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1.5 transition-all group active:scale-125 group">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${active ? 'bg-white/10 shadow-lg' : 'hover:bg-white/5 active:bg-white/10'}`}>
       <i className={`fa-solid ${icon} text-2xl transition-all ${active ? color + ' animate-pop-squash' : (isDark ? 'text-slate-600' : 'text-slate-300')} group-hover:${color} group-hover:scale-110`}></i>
    </div>
    <div className="flex flex-col items-center">
       <span className="text-[7px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
       {count !== undefined && <span className={`text-[9px] font-black transition-all ${active ? (isDark ? 'text-white' : 'text-slate-900') : 'text-slate-600'} ${active ? 'animate-bounce-subtle' : ''}`}>{count}</span>}
    </div>
  </button>
);

export default HomeFeed;
