
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, Post } from '../../types';
import { cartoonizeImage } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const CARTOON_STYLES = [
  { id: 'pixar', name: '3D Pixar', icon: 'fa-cube' },
  { id: 'anime', name: 'Anime', icon: 'fa-sparkles' },
  { id: 'comic', name: 'Comic Book', icon: 'fa-book-open' },
  { id: 'caricature', name: 'Caricature', icon: 'fa-face-laugh-beam' }
];

const LOADING_MESSAGES = [
  "Drafting your animated self...",
  "Applying digital makeup...",
  "Inflating your features...",
  "Consulting with cartoon legends...",
  "Adding the 'wow' factor...",
  "Pixelating the perfection...",
  "Sharpening the pencil...",
  "Choosing the perfect ink...",
  "Exaggerating your best traits...",
  "Animating the soul...",
  "Applying filter level: 9000",
  "Rizzing up the caricature engine..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in zoom-in-95 duration-700">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.8] chaos-gradient blur-[60px] opacity-30 animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-5xl shadow-[0_0_50px_rgba(244,114,182,0.5)] border-4 border-white/20 overflow-hidden animate-jiggle">
        <i className={`fa-solid ${icon}`}></i>
        <div className="absolute inset-0 bg-white/10 animate-[liquid-fill_1.5s_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4">
      <h3 className="text-pink-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Neural Metamorphosis</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-500 min-h-[4rem] flex items-center justify-center ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}>
        "{message}"
      </p>
    </div>
  </div>
);

const CartoonMe: React.FC<Props> = ({ user, setUser }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [cartoonImage, setCartoonImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState('pixar');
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

  const handleUploadClick = () => {
    audio.playPop();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage(reader.result as string);
      setCartoonImage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleCartoonize = async () => {
    if (!originalImage) return;
    setLoading(true);
    audio.playLaser();
    try {
      const styleName = CARTOON_STYLES.find(s => s.id === selectedStyle)?.name || 'cartoon';
      const result = await cartoonizeImage(originalImage, styleName);
      setCartoonImage(result);
      audio.playTaDa();
      setUser(prev => ({ ...prev, laughs: prev.laughs + 50, exp: prev.exp + 100 }));
    } catch (error) {
      console.error(error);
      alert("Failed to cartoonize. Maybe you're too unique?");
    } finally {
      setLoading(false);
    }
  };

  const handlePostToFeed = () => {
    if (!cartoonImage) return;
    audio.playWin();
    const styleName = CARTOON_STYLES.find(s => s.id === selectedStyle)?.name || 'cartoon';
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'image',
      content: cartoonImage,
      caption: `I've been cartoonized! Style: ${styleName} 🎨✨`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      hasLiked: false
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 50 }));
    setCartoonImage(null);
    setOriginalImage(null);
    alert("Cartoon self shared to feed! 🚀");
  };

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white flex items-center justify-center gap-3 italic">
          <i className="fa-solid fa-face-laugh-wink text-amber-400"></i>
          Cartoon Me
        </h2>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Digital Metamorphosis</p>
      </div>

      <div className="space-y-4 flex-1 flex flex-col justify-center">
        {!originalImage && !cartoonImage && (
          <div 
            onClick={handleUploadClick}
            className="aspect-square bg-slate-900 border-4 border-dashed border-slate-800 rounded-[3.5rem] flex flex-col items-center justify-center gap-6 cursor-pointer hover:border-amber-400/50 transition-all group juicy-btn shadow-2xl"
          >
            <div className="w-24 h-24 bg-slate-800 rounded-3xl flex items-center justify-center text-slate-600 group-hover:text-amber-400 group-hover:scale-110 transition-all shadow-inner border border-white/5">
              <i className="fa-solid fa-camera-retro text-5xl"></i>
            </div>
            <p className="text-slate-500 font-black uppercase text-xs tracking-[0.3em] px-10 text-center">Step into the Animator's Desk</p>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
          </div>
        )}

        {(originalImage || cartoonImage) && (
          <div className="relative aspect-square rounded-[3rem] overflow-hidden border-4 border-slate-800 shadow-2xl bg-slate-900 group shimmer-card">
            <img 
              src={cartoonImage || originalImage!} 
              alt="Cartoon Me" 
              className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'scale-110 blur-xl brightness-150' : 'scale-100 blur-0'}`} 
            />
            {loading && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl z-20 flex items-center justify-center">
                <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-face-laugh-wink" />
              </div>
            )}
          </div>
        )}

        {originalImage && !cartoonImage && !loading && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-2 gap-3">
              {CARTOON_STYLES.map(style => (
                <button
                  key={style.id}
                  onClick={() => { audio.playPop(); setSelectedStyle(style.id); }}
                  className={`p-5 rounded-[2rem] border-2 flex flex-col items-center gap-2 transition-all active:scale-95 ${selectedStyle === style.id ? 'bg-amber-500 border-amber-400 text-slate-900 shadow-xl scale-105' : 'bg-slate-800 border-white/5 text-slate-500 hover:border-slate-600'}`}
                >
                  <i className={`fa-solid ${style.icon} text-xl`}></i>
                  <span className="text-[10px] font-black uppercase tracking-widest">{style.name}</span>
                </button>
              ))}
            </div>
            <button 
              onClick={handleCartoonize}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(245,158,11,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3 juicy-btn"
            >
              <i className="fa-solid fa-bolt animate-bounce-subtle"></i>
              Render Animated Identity (+100XP)
            </button>
            <button 
              onClick={() => { setOriginalImage(null); audio.playSlideWhistle(); }}
              className="w-full text-slate-500 font-black text-[10px] uppercase tracking-[0.4em] hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {cartoonImage && !loading && (
          <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-700">
            <button 
              onClick={handlePostToFeed}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-[0_20px_50px_rgba(16,185,129,0.3)] flex items-center justify-center gap-3 juicy-btn"
            >
              <i className="fa-solid fa-paper-plane"></i>
              Post Cartoon Self! (+50XP)
            </button>
            <button 
              onClick={() => { setCartoonImage(null); setOriginalImage(null); audio.playSlideWhistle(); }}
              className="w-full bg-slate-800 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest border border-white/5 juicy-btn"
            >
              Remake Identity 🔄
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartoonMe;
