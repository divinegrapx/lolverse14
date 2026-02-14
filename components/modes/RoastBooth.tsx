
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';
import ShareModal from '../ShareModal';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Sharpening the virtual knives...",
  "Searching for deepest insecurities...",
  "Consulting the lord of insults...",
  "Deconstructing your aesthetic...",
  "Brewing maximum shade...",
  "Scanning for lack of rizz...",
  "Optimizing the destruction...",
  "Gathering the meanest pixels...",
  "Calculating the coefficient of cringe..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in zoom-in-95 duration-700">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.8] chaos-gradient blur-[60px] opacity-30 animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] bg-rose-600 flex items-center justify-center text-white text-5xl shadow-[0_0_50px_rgba(244,63,94,0.5)] border-4 border-white/20 overflow-hidden animate-jiggle">
        <i className={`fa-solid ${icon}`}></i>
        <div className="absolute inset-0 bg-white/10 animate-[liquid-fill_1.5s_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4">
      <h3 className="text-rose-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Analyzing Weakness</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-500 min-h-[4rem] flex items-center justify-center ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}>
        "{message}"
      </p>
    </div>
  </div>
);

const RoastBooth: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [roast, setRoast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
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
        }, 500);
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

  const generateRoast = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          {
            inlineData: {
              data: image.split(',')[1],
              mimeType: 'image/jpeg'
            }
          },
          { text: "You are a professional internet roaster. Roast this person's 'vibe' based on this image. Be savage, witty, and hilariously mean, but keep it within community safety guidelines. Just 2-3 biting sentences." }
        ]
      });
      setRoast(response.text || "You're so boring even the AI fell asleep.");
      audio.playRimshot();
      setUser(prev => ({ ...prev, exp: prev.exp + 100 }));
    } catch (e) {
      console.error(e);
      alert("The AI is too stunned by your appearance to roast you properly. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const shareToFeed = () => {
    if (!roast || !image) return;
    const newPost: Post = {
      id: `roast_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'image',
      content: image,
      caption: `I got absolutely DESTROYED by the Roast Bot: "${roast}"`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.ROAST_BOOTH,
      gifts: []
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 50 }));
    audio.playTaDa();
    alert("Roast shared! RIP your reputation. 💀");
    setImage(null);
    setRoast(null);
  };

  const currentPostForExternalShare: Post | null = roast && image ? {
    id: `ext_roast_${Date.now()}`,
    userId: user.id,
    username: user.username,
    userAvatar: user.avatar,
    type: 'image',
    content: image,
    caption: `Roast Bot Verdict: "${roast}"`,
    likes: Math.floor(Math.random() * 500) + 50,
    comments: [],
    timestamp: Date.now()
  } : null;

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-700 max-w-lg mx-auto h-full flex flex-col">
      {showShareModal && currentPostForExternalShare && (
        <ShareModal 
          post={currentPostForExternalShare} 
          user={user} 
          onClose={() => setShowShareModal(false)} 
          onShareSuccess={() => { setUser(p => ({...p, exp: p.exp + 25})); setShowShareModal(false); }}
        />
      )}

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tighter italic uppercase">THE ROAST <span className="text-rose-500">BOOTH</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Personality Destroyer v2.0</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        <div className={`relative w-full aspect-square rounded-[3.5rem] overflow-hidden border-4 ${loading ? 'border-rose-500' : 'border-slate-800'} bg-slate-950 shadow-[0_40px_80px_rgba(0,0,0,0.4)] shimmer-card`}>
          {image ? (
            <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-2xl grayscale scale-125 rotate-3' : 'blur-0'}`} alt="Target" />
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-full flex flex-col items-center justify-center gap-6 cursor-pointer hover:bg-slate-900 transition-all juicy-btn group"
            >
              <div className="w-24 h-24 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-700 group-hover:text-rose-500 group-hover:scale-110 transition-all shadow-inner border border-white/5">
                 <i className="fa-solid fa-camera-retro text-5xl"></i>
              </div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-12 text-center">Step into the light for absolute destruction</p>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md z-30">
               <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-fire-burner" />
            </div>
          )}
        </div>

        {roast && !loading && (
          <div className="bg-slate-800 border-4 border-rose-500/30 p-8 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95 duration-500 relative overflow-hidden group">
             <div className="absolute inset-0 bg-rose-500/5 animate-pulse"></div>
             <i className="fa-solid fa-quote-left text-rose-500 text-3xl mb-4 opacity-50 group-hover:scale-125 transition-transform"></i>
             <p className="text-xl font-bold text-white italic leading-snug relative z-10 animate-pop-squash">"{roast}"</p>
             <div className="mt-6 flex justify-end relative z-10">
               <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">— THE ROAST BOT</span>
             </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 pb-8">
        {!image ? (
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all juicy-btn"
          >
            Sacrifice Identity
          </button>
        ) : !roast && !loading ? (
          <button 
            onClick={generateRoast}
            className="w-full bg-rose-600 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(225,29,72,0.3)] active:scale-95 transition-all animate-bounce-subtle juicy-btn"
          >
            Destroy My Life
          </button>
        ) : roast && !loading ? (
          <div className="space-y-3 animate-in slide-in-from-bottom-2 duration-500">
             <div className="grid grid-cols-2 gap-4">
                <button onClick={shareToFeed} className="bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 juicy-btn">To Global Feed</button>
                <button onClick={() => setShowShareModal(true)} className="bg-sky-500 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 juicy-btn">
                   <i className="fa-solid fa-share-nodes mr-2"></i> External Blast
                </button>
             </div>
             <button onClick={() => { setImage(null); setRoast(null); }} className="w-full bg-slate-800 text-slate-400 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 border border-white/5 juicy-btn">Another Victim 🔄</button>
          </div>
        ) : null}
      </div>

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default RoastBooth;
