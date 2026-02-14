
import React, { useState, useEffect, useCallback } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateFunnyImagePrompt, generateImageForChaos, remixImageChaos } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const CHAOS_INGREDIENTS = [
  { id: 'hats', label: 'Tiny Hats', icon: 'fa-hat-cowboy', prompt: 'Add tiny, ridiculous hats to every subject in the image.' },
  { id: 'synth', label: 'Synthwave', icon: 'fa-clapperboard', prompt: 'Transform this into an 80s synthwave neon masterpiece.' },
  { id: 'cheese', label: 'Pure Cheese', icon: 'fa-cheese', prompt: 'Turn all inanimate objects and some skin into glowing yellow Swiss cheese.' },
  { id: 'lasers', label: 'Laser Eyes', icon: 'fa-bolt', prompt: 'Give every living creature glowing, destructive laser eyes.' },
  { id: 'oil', label: 'Oil Painting', icon: 'fa-palette', prompt: 'Make it look like a 17th century Victorian oil painting with dramatic lighting.' },
  { id: 'pizza', label: 'Pizza Rain', icon: 'fa-pizza-slice', prompt: 'Make it raining giant, greasy pepperoni pizza slices.' }
];

const LOADING_MESSAGES = [
  "Mixing the Chaos Soup...",
  "Infecting pixels with irony...",
  "Summoning the Meme Lords...",
  "De-resing your reality...",
  "Injecting 400% absurdity...",
  "Applying layer of pure brainrot...",
  "Bribing the algorithm with cookies...",
  "Rewiring the irony circuits...",
  "Consulting with the council of clowns..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in zoom-in-95 duration-700">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.8] chaos-gradient blur-[60px] opacity-30 animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-5xl shadow-[0_0_50px_rgba(56,189,248,0.5)] border-4 border-white/20 overflow-hidden animate-jiggle">
        <i className={`fa-solid ${icon}`}></i>
      </div>
    </div>
    <div className="text-center px-10 space-y-4">
      <h3 className="text-sky-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Neural Fluxing</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-500 min-h-[4rem] flex items-center justify-center ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-110'}`}>
        "{message}"
      </p>
    </div>
  </div>
);

const MemeRoulette: React.FC<Props> = ({ user, setUser }) => {
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [chaosCount, setChaosCount] = useState(0);
  const [isRemixing, setIsRemixing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading || isRemixing) {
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
  }, [loading, isRemixing]);

  const fetchBase = useCallback(async () => {
    setLoading(true);
    setChaosCount(0);
    try {
      const prompt = await generateFunnyImagePrompt();
      const img = await generateImageForChaos(prompt);
      setImageUrl(img);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBase();
  }, [fetchBase]);

  const handleChaos = async (ingredientPrompt?: string) => {
    if (chaosCount >= 3) return;
    setIsRemixing(true);
    audio.playLaser();
    try {
      const theme = ingredientPrompt || CHAOS_INGREDIENTS[Math.floor(Math.random() * CHAOS_INGREDIENTS.length)].prompt;
      const remixed = await remixImageChaos(imageUrl, theme);
      setImageUrl(remixed);
      setChaosCount(prev => prev + 1);
      setUser(prev => ({ 
        ...prev, 
        laughs: prev.laughs + 25,
        exp: prev.exp + 50, 
        totalRemixes: prev.totalRemixes + 1
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsRemixing(false);
    }
  };

  const handlePostToFeed = () => {
    audio.playTaDa();
    const newPost: Post = {
      id: `post_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'image',
      content: imageUrl,
      caption: `Maximum Chaos Level Reached! 👾🔥`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.MEME_ROULETTE,
      hasLiked: false
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 100 }));
    alert("Remix posted to global feed! 👾");
  };

  if (loading) return (
    <div className="min-h-full flex items-center justify-center bg-slate-950">
       <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-shuffle" />
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="text-center space-y-1">
        <h2 className="text-2xl font-fun font-bold text-white flex items-center justify-center gap-2">
          <i className="fa-solid fa-shuffle text-sky-400"></i>
          Meme Roulette
        </h2>
        <div className="flex items-center justify-center gap-1">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${chaosCount > i ? 'bg-sky-400' : 'bg-slate-800'}`}></div>
          ))}
        </div>
      </div>

      <div className="relative aspect-square rounded-[3rem] overflow-hidden border-4 border-slate-800 shadow-2xl bg-slate-900 group">
        <img 
          src={imageUrl} 
          alt="Meme" 
          className={`w-full h-full object-cover transition-all duration-700 ${isRemixing ? 'scale-110 blur-xl brightness-150' : 'scale-100 blur-0'}`} 
        />
        {isRemixing && (
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
             <div className="w-16 h-16 border-4 border-sky-400 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(56,189,248,0.5)] mb-8"></div>
             <div className="space-y-4">
                <p className="text-sky-400 font-black uppercase tracking-[0.3em] text-[10px] animate-pulse">Modifying Reality</p>
                <p className={`text-lg font-fun font-bold text-white transition-all duration-500 ${msgFade ? 'opacity-100' : 'opacity-0'}`}>
                  "{loadingMessage}"
                </p>
             </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {CHAOS_INGREDIENTS.map(item => (
            <button 
              key={item.id}
              onClick={() => handleChaos(item.prompt)}
              disabled={isRemixing || chaosCount >= 3}
              className="bg-slate-800/50 border border-white/5 p-3 rounded-2xl flex flex-col items-center gap-1 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-30 group"
            >
              <i className={`fa-solid ${item.icon} text-slate-500 group-hover:text-sky-400`}></i>
              <span className="text-[8px] font-black text-slate-500 uppercase group-hover:text-white">{item.label}</span>
            </button>
          ))}
        </div>

        {chaosCount >= 3 ? (
          <div className="grid grid-cols-2 gap-3 animate-in slide-in-from-bottom-2">
             <button onClick={handlePostToFeed} className="bg-emerald-500 text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl">Post to Feed</button>
             <button onClick={fetchBase} className="bg-slate-800 text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest">Restart</button>
          </div>
        ) : (
          <button 
            onClick={() => handleChaos()}
            disabled={isRemixing}
            className="w-full bg-sky-500 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl shadow-sky-500/20 active:scale-95 transition-all disabled:opacity-50"
          >
            RANDOM CHAOS 🎲
          </button>
        )}
      </div>
    </div>
  );
};

export default MemeRoulette;
