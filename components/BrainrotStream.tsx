
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post, UserProfile } from '../types';
import { audio } from '../services/audio';
import { ai } from '../services/gemini';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const MOCK_STREAM: Post[] = [
  { id: 's1', userId: 'u2', username: 'SkibidiGod', userAvatar: 'https://picsum.photos/seed/s1/100', type: 'video', content: 'https://cdn.pixabay.com/video/2023/10/24/186358-877717462_large.mp4', caption: 'When the rizz is too strong 💀', likes: 14200, comments: [], timestamp: Date.now(), isTrending: true },
  { id: 's2', userId: 'u3', username: 'PizzaRat', userAvatar: 'https://picsum.photos/seed/s2/100', type: 'video', content: 'https://cdn.pixabay.com/video/2021/04/12/70796-536531393_large.mp4', caption: 'Subway secrets they dont want you to know', likes: 8900, comments: [], timestamp: Date.now() },
  { id: 's3', userId: 'u4', username: 'ChaosCat', userAvatar: 'https://picsum.photos/seed/s3/100', type: 'video', content: 'https://cdn.pixabay.com/video/2020/06/18/42436-433100586_large.mp4', caption: 'Cat vs Salami battle of the century', likes: 25600, comments: [], timestamp: Date.now() }
];

const BrainrotStream: React.FC<Props> = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [activeIdx, setActiveIdx] = useState(0);
  const [neuralComment, setNeuralComment] = useState("");
  const [showAd, setShowAd] = useState(false);
  const [adTimer, setAdTimer] = useState(5);
  const streamRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNeuralComment = async () => {
      try {
        const post = MOCK_STREAM[activeIdx];
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: `You are an unhinged brainrot AI. Comment on this post caption: "${post.caption}". Be extremely ironic, short, and use Gen-Alpha slang.`,
        });
        setNeuralComment(response.text || "Skibidi Ohio Rizz!");
      } catch (e) {
        setNeuralComment("Aura level: infinite.");
      }
    };

    // Trigger ad every 3 videos
    if (activeIdx > 0 && activeIdx % 3 === 0) {
      triggerAd();
    } else {
      fetchNeuralComment();
    }
  }, [activeIdx]);

  const triggerAd = () => {
    audio.playLaser();
    setShowAd(true);
    setAdTimer(5);
    const interval = setInterval(() => {
      setAdTimer(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const skipAd = () => {
    if (adTimer > 0) return;
    setShowAd(false);
    audio.playTaDa();
    setUser(prev => ({ ...prev, laughs: prev.laughs + 50, exp: prev.exp + 100 }));
    alert("Reward Claimed! +50 Laughs for enduring the chaos.");
  };

  const handleScroll = () => {
    if (!streamRef.current || showAd) return;
    const scrollPos = streamRef.current.scrollTop;
    const height = streamRef.current.clientHeight;
    const newIdx = Math.round(scrollPos / height);
    if (newIdx !== activeIdx) {
      audio.playPop();
      setActiveIdx(newIdx);
    }
  };

  const handleBet = (postId: string) => {
    if (user.laughs < 100) {
      audio.playBuzz();
      alert("Not enough Laughs to prophesy!");
      return;
    }
    audio.playTaDa();
    setUser(prev => ({ ...prev, laughs: prev.laughs - 100, activeBets: prev.activeBets + 1 }));
    alert("Prophecy cast! If this hits 50k likes, you'll 5x your Laughs!");
  };

  const handleGoLive = () => {
    audio.playLaser();
    navigate('/games/golive');
  };

  return (
    <div 
      ref={streamRef}
      onScroll={handleScroll}
      className={`h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar bg-black relative ${showAd ? 'overflow-hidden' : ''}`}
    >
      {/* Top Floating GO LIVE Button */}
      {!showAd && (
        <div className="absolute top-6 left-0 right-0 z-20 flex justify-center pointer-events-none">
           <button 
             onClick={handleGoLive}
             className="pointer-events-auto bg-rose-600/90 backdrop-blur-md px-6 py-2.5 rounded-full flex items-center gap-3 border-2 border-white/20 shadow-[0_0_30px_rgba(244,63,94,0.6)] animate-bounce-subtle hover:scale-110 active:scale-95 transition-all group"
           >
              <div className="w-2 h-2 bg-white rounded-full animate-heartbeat shadow-[0_0_8px_#fff]"></div>
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Start Live Stream</span>
              <i className="fa-solid fa-camera-retro text-white/80 group-hover:rotate-12 transition-transform"></i>
           </button>
        </div>
      )}

      {showAd && (
        <div className="absolute inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
           <div className="absolute inset-0 chaos-gradient opacity-20 animate-pulse"></div>
           <div className="relative z-10 space-y-8 animate-in zoom-in-95">
              <div className="w-32 h-32 rounded-[2.5rem] bg-sky-400 mx-auto flex items-center justify-center text-slate-900 text-5xl shadow-[0_0_50px_rgba(56,189,248,0.5)] border-4 border-white animate-jiggle">
                 <i className="fa-solid fa-dollar-sign"></i>
              </div>
              <div className="space-y-2">
                 <h2 className="text-3xl font-fun font-bold text-white uppercase tracking-tighter">CURSED COMMERCIAL</h2>
                 <p className="text-sky-400 font-black uppercase text-[10px] tracking-[0.4em]">Sponsored by The Brainrot Foundation</p>
              </div>
              <div className="bg-black/40 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 max-w-xs">
                 <p className="text-white text-lg font-bold italic leading-snug">"Buy our new Dehydrated Water! Just add water to enjoy instantly!"</p>
              </div>
              <button 
                onClick={skipAd}
                disabled={adTimer > 0}
                className={`w-full py-5 rounded-[2rem] font-black uppercase tracking-widest transition-all ${adTimer > 0 ? 'bg-slate-800 text-slate-500 border border-white/5' : 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 scale-110 active:scale-95'}`}
              >
                {adTimer > 0 ? `SKIP IN ${adTimer}s` : 'CLAIM 50 LAUGHS'}
              </button>
           </div>
        </div>
      )}

      {MOCK_STREAM.map((post, idx) => (
        <div key={post.id} className="h-full w-full snap-start relative">
          <video 
            src={post.content} 
            className="w-full h-full object-cover"
            autoPlay={idx === activeIdx && !showAd}
            loop
            muted
            playsInline
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none"></div>

          {/* Neural Overlay */}
          {idx === activeIdx && !showAd && (
            <div className="absolute top-1/4 left-0 w-full overflow-hidden pointer-events-none h-20">
               <div className="whitespace-nowrap animate-[float_10s_linear_infinite] text-sky-400 font-black text-xl uppercase italic opacity-60">
                 {neuralComment} • {neuralComment} • {neuralComment}
               </div>
            </div>
          )}

          {/* Sidebar Actions */}
          <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6 z-10">
            <div className="flex flex-col items-center gap-1 group">
               <div className="w-12 h-12 rounded-full border-2 border-white overflow-hidden shadow-xl">
                 <img src={post.userAvatar} className="w-full h-full object-cover" alt="" />
               </div>
               <div className="bg-rose-500 text-white rounded-full w-5 h-5 flex items-center justify-center -mt-3 text-[10px] shadow-lg"><i className="fa-solid fa-plus"></i></div>
            </div>

            <StreamAction icon="fa-heart" label={post.likes >= 1000 ? `${(post.likes/1000).toFixed(1)}k` : post.likes} color="text-rose-500" />
            <StreamAction icon="fa-comment-dots" label="420" color="text-white" />
            <StreamAction icon="fa-share" label="Share" color="text-white" />
            
            <button 
              onClick={() => handleBet(post.id)}
              className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex flex-col items-center justify-center text-white shadow-[0_0_20px_rgba(245,158,11,0.5)] animate-pulse active:scale-90 transition-all border border-white/20"
            >
               <i className="fa-solid fa-crystal-ball text-xl"></i>
               <span className="text-[6px] font-black uppercase mt-0.5">Bet L</span>
            </button>
          </div>

          {/* Bottom Info */}
          <div className="absolute left-4 bottom-8 right-16 space-y-3 z-10">
            <h4 className="text-white font-black text-lg flex items-center gap-2">
               @{post.username}
               {post.isTrending && <i className="fa-solid fa-circle-check text-sky-400 text-xs"></i>}
            </h4>
            <p className="text-white/90 text-sm leading-snug">{post.caption}</p>
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full w-fit border border-white/5">
               <i className="fa-solid fa-music text-[10px] text-white/60 animate-spin-slow"></i>
               <span className="text-[10px] text-white font-medium uppercase tracking-widest">DJ Gemini - Skibidi Remix</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const StreamAction: React.FC<{ icon: string; label: string | number; color: string }> = ({ icon, label, color }) => (
  <button className="flex flex-col items-center gap-1 group active:scale-125 transition-transform">
    <div className={`text-3xl ${color} drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]`}>
      <i className={`fa-solid ${icon}`}></i>
    </div>
    <span className="text-[10px] font-black text-white uppercase drop-shadow-md">{label}</span>
  </button>
);

export default BrainrotStream;
