
import React, { useState } from 'react';
import { Post, UserProfile } from '../types';
import { audio } from '../services/audio';

interface Props {
  post: Post;
  user: UserProfile;
  onClose: () => void;
  onShareSuccess: () => void;
}

const ShareModal: React.FC<Props> = ({ post, user, onClose, onShareSuccess }) => {
  const [isCopying, setIsCopying] = useState(false);
  const shareUrl = window.location.origin + window.location.pathname + `#/post/${post.id}`;
  const shareText = `Check out this chaos on LOLVERSE! @${post.username} just dropped some pure brainrot: "${post.caption || post.content}"`;

  const handleCopyLink = () => {
    audio.playSlideWhistle();
    setIsCopying(true);
    navigator.clipboard.writeText(shareUrl);
    setTimeout(() => {
      setIsCopying(false);
      onShareSuccess();
    }, 1500);
  };

  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    discord: `https://discord.com/channels/@me`, // Direct link to Discord doesn't support pre-filled messages well, but we'll copy to clipboard
    instagram: `https://www.instagram.com/` // Instagram web doesn't support direct story posting, navigator.share is preferred
  };

  const handleSocialShare = (platform: keyof typeof shareLinks) => {
    audio.playWin();
    if (platform === 'instagram' || platform === 'discord') {
      if (navigator.share) {
        navigator.share({
          title: 'LOLVERSE CHAOS',
          text: shareText,
          url: shareUrl,
        }).then(onShareSuccess).catch(() => {});
      } else {
        window.open(shareLinks[platform], '_blank');
      }
    } else {
      window.open(shareLinks[platform], '_blank');
      onShareSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-[250] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300 overflow-y-auto">
      <div className="w-full max-w-sm space-y-6 my-auto animate-in zoom-in-95 slide-in-from-bottom-10 duration-500">
        
        {/* The MEME CARD DESIGN */}
        <div className="relative group overflow-hidden rounded-[3rem] border-4 border-white/20 bg-slate-900 shadow-[0_50px_100px_rgba(0,0,0,0.9)] scale-100 hover:scale-[1.02] transition-transform">
          <div className="absolute inset-0 chaos-gradient opacity-20 animate-pulse"></div>
          
          <div className="p-6 space-y-5 relative z-10">
            {/* Meme Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img src={post.userAvatar} className="w-12 h-12 rounded-2xl border-2 border-sky-400 object-cover shadow-lg" alt="" />
                  <div className="absolute -top-1 -right-1 bg-sky-400 w-4 h-4 rounded-full flex items-center justify-center text-[6px] text-slate-900 font-black"><i className="fa-solid fa-check"></i></div>
                </div>
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-tighter">@{post.username}</h4>
                  <p className="text-[8px] font-bold text-sky-400 uppercase tracking-widest">Certified Chaos King</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">LOLVERSE</span>
              </div>
            </div>

            {/* Meme Content Area */}
            <div className="aspect-square rounded-[2rem] overflow-hidden bg-black border-2 border-white/5 relative shadow-inner">
              {post.type === 'image' || post.type === 'video' ? (
                <img src={post.content} className="w-full h-full object-cover" alt="" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-slate-800 to-slate-900">
                  <p className="text-2xl font-fun font-bold text-white italic leading-tight drop-shadow-lg">
                    "{post.content}"
                  </p>
                </div>
              )}
              
              {/* Overlays */}
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <div className="bg-rose-500 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl animate-bounce">
                  VIRAL ALERT
                </div>
              </div>

              {/* Meme Caption Style Overlay */}
              {post.caption && (
                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                   <p className="text-white font-bold italic text-sm leading-snug drop-shadow-md">"{post.caption}"</p>
                </div>
              )}
              
              {/* Watermark */}
              <div className="absolute bottom-4 right-4 opacity-30 select-none pointer-events-none">
                 <p className="text-[10px] font-black text-white uppercase tracking-[0.5em] rotate-[-5deg]">@LOLVERSE</p>
              </div>
            </div>

            {/* Card Footer Statistics */}
            <div className="flex items-center justify-around py-2 border-t border-white/10">
               <div className="flex flex-col items-center">
                 <span className="text-pink-500 text-lg font-black">{post.likes.toLocaleString()}</span>
                 <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest">Laughs</span>
               </div>
               <div className="w-px h-6 bg-white/10"></div>
               <div className="flex flex-col items-center">
                 <span className="text-sky-400 text-lg font-black">99.9%</span>
                 <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest">Chaos Vibe</span>
               </div>
            </div>
          </div>
        </div>

        {/* SOCIAL SHARE BUTTONS */}
        <div className="bg-slate-800/80 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-6 space-y-6 shadow-2xl">
          <div className="space-y-4">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] text-center">Blast to the Multi-Verse</p>
            <div className="grid grid-cols-4 gap-4">
              <ShareActionBtn 
                icon="fa-whatsapp" 
                label="WhatsApp" 
                color="bg-[#25D366]" 
                onClick={() => handleSocialShare('whatsapp')} 
              />
              <ShareActionBtn 
                icon="fa-x-twitter" 
                label="Twitter" 
                color="bg-black" 
                onClick={() => handleSocialShare('twitter')} 
              />
              <ShareActionBtn 
                icon="fa-instagram" 
                label="Stories" 
                color="bg-gradient-to-tr from-yellow-500 via-pink-500 to-purple-600" 
                onClick={() => handleSocialShare('instagram')} 
              />
              <ShareActionBtn 
                icon="fa-discord" 
                label="Discord" 
                color="bg-[#5865F2]" 
                onClick={() => handleSocialShare('discord')} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
             <button 
               onClick={handleCopyLink}
               className={`py-4 rounded-2xl flex items-center justify-center gap-2 font-black uppercase text-[10px] tracking-widest transition-all ${isCopying ? 'bg-emerald-500 text-slate-900' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
             >
               <i className={`fa-solid ${isCopying ? 'fa-check' : 'fa-link'}`}></i>
               {isCopying ? 'Link Copied!' : 'Copy Link'}
             </button>
             <button 
               onClick={onClose}
               className="py-4 rounded-2xl bg-slate-900 text-slate-500 border border-white/5 font-black uppercase text-[10px] tracking-widest active:scale-95"
             >
               Close
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ShareActionBtn: React.FC<{ icon: string; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button 
    onClick={(e) => { e.stopPropagation(); onClick(); }} 
    className="flex flex-col items-center gap-2 group active:scale-90 transition-transform"
  >
    <div className={`w-14 h-14 ${color} rounded-[1.5rem] flex items-center justify-center text-white shadow-lg transition-all group-hover:scale-110 group-hover:rotate-6 border border-white/10`}>
      <i className={`fa-brands ${icon} text-2xl`}></i>
    </div>
    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest text-center">{label}</span>
  </button>
);

export default ShareModal;
