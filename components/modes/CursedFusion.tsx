
import React, { useState, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateImageForChaos, ai } from '../../services/gemini';
import { audio } from '../../services/audio';
import ShareModal from '../ShareModal';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ITEMS = [
  { emoji: '🦆', label: 'Duck' }, { emoji: '🍔', label: 'Burger' }, { emoji: '🤡', label: 'Clown' },
  { emoji: '🌵', label: 'Cactus' }, { emoji: '🐙', label: 'Octopus' }, { emoji: '🎸', label: 'Guitar' },
  { emoji: '🚽', label: 'Toilet' }, { emoji: '🍕', label: 'Pizza' }, { emoji: '💀', label: 'Skull' },
  { emoji: '🦄', label: 'Unicorn' }, { emoji: '🦍', label: 'Gorilla' }, { emoji: '🍌', label: 'Banana' }
];

const LOADING_MESSAGES = [
  "Sequencing cursed DNA...",
  "Combining biological errors...",
  "Splitting irony atoms...",
  "Incubating the monster...",
  "Adding a pinch of chaos...",
  "Consulting the Mad Scientist...",
  "Calibrating the horror levels...",
  "Igniting the fusion reactor...",
  "Deleting the laws of physics..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-6 animate-in fade-in zoom-in-95 duration-700">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] bg-emerald-500/20 blur-[40px] animate-pulse rounded-full"></div>
      <div className="relative z-10 w-24 h-24 rounded-[2rem] bg-emerald-500 flex items-center justify-center text-slate-900 text-4xl shadow-[0_0_40px_rgba(16,185,129,0.4)] border-4 border-white/20 animate-spin-slow">
        <i className={`fa-solid ${icon}`}></i>
      </div>
    </div>
    <div className="text-center px-6 space-y-2">
      <h3 className="text-emerald-400 font-black uppercase tracking-[0.4em] text-[8px] animate-pulse">Bio-Chaos Detected</h3>
      <p className={`text-sm font-fun font-bold text-white transition-all duration-500 min-h-[3rem] flex items-center justify-center ${fade ? 'opacity-100' : 'opacity-0'}`}>
        "{message}"
      </p>
    </div>
  </div>
);

const CursedFusion: React.FC<Props> = ({ user, setUser }) => {
  const [selected, setSelected] = useState<typeof ITEMS>([]);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);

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

  const handleSelect = (item: typeof ITEMS[0]) => {
    if (selected.find(s => s.label === item.label)) {
      setSelected(prev => prev.filter(p => p.label !== item.label));
      audio.playPop();
      return;
    }
    if (selected.length >= 2) return;
    setSelected(prev => [...prev, item]);
    audio.playPop();
  };

  const fuse = async () => {
    if (selected.length < 2) return;
    setLoading(true);
    setResult(null);
    audio.playLaser();
    try {
      const prompt = `A highly detailed, realistic, but extremely cursed and funny fusion of a ${selected[0].label} and a ${selected[1].label}. Cinematic lighting, surreal meme aesthetic.`;
      const img = await generateImageForChaos(prompt);
      setResult(img);
      audio.playWin();
      setUser(prev => ({ ...prev, exp: prev.exp + 150, laughs: prev.laughs + 50 }));
    } catch (e) {
      console.error(e);
      alert("The fusion reactor overloaded! Try again.");
    } finally {
      setLoading(false);
    }
  };

  const shareToFeed = () => {
    if (!result) return;
    const post: Post = {
      id: `fusion_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: result,
      caption: `I created a monster: ${selected[0].emoji} + ${selected[1].emoji} = 🧪`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.CURSED_FUSION
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 100 }));
    audio.playTaDa();
    alert("Specimen shared to the world! 🧪🔥");
  };

  const currentFusionPost: Post | null = result ? {
    id: `ext_fusion_${Date.now()}`,
    userId: user.id,
    username: user.username,
    userAvatar: user.avatar,
    type: 'image',
    content: result,
    caption: `UNHOLY FUSION: ${selected[0]?.emoji} + ${selected[1]?.emoji} = 🧪`,
    likes: Math.floor(Math.random() * 800) + 100,
    comments: [],
    timestamp: Date.now()
  } : null;

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      {showShareModal && currentFusionPost && (
        <ShareModal 
          post={currentFusionPost} 
          user={user} 
          onClose={() => setShowShareModal(false)} 
          onShareSuccess={() => { setUser(p => ({...p, exp: p.exp + 50})); setShowShareModal(false); }}
        />
      )}

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">CURSED <span className="text-emerald-400">FUSION</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">The Forbidden Lab v0.1</p>
      </div>

      <div className="relative aspect-square bg-slate-900 border-4 border-slate-800 rounded-[3.5rem] overflow-hidden shadow-2xl flex flex-col items-center justify-center group">
         {result ? (
           <img src={result} className="w-full h-full object-cover animate-in zoom-in-110 duration-1000" alt="Fusion" />
         ) : loading ? (
           <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-flask-vial" />
         ) : (
           <div className="flex gap-8 items-center">
              <FusionSlot item={selected[0]} />
              <i className="fa-solid fa-plus text-slate-700 text-3xl"></i>
              <FusionSlot item={selected[1]} />
           </div>
         )}
         {loading && <div className="absolute inset-0 bg-emerald-400/5 animate-pulse pointer-events-none"></div>}
      </div>

      {!result && !loading && (
        <div className="space-y-6">
          <div className="grid grid-cols-4 gap-3">
             {ITEMS.map(item => (
               <button 
                 key={item.label}
                 onClick={() => handleSelect(item)}
                 className={`aspect-square rounded-2xl flex items-center justify-center text-3xl transition-all border-2 ${selected.find(s => s.label === item.label) ? 'bg-emerald-500/20 border-emerald-400 scale-110' : 'bg-slate-800 border-white/5 opacity-50'}`}
               >
                 {item.emoji}
               </button>
             ))}
          </div>
          <button 
            onClick={fuse}
            disabled={selected.length < 2}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-30"
          >
            FUSE SPECIMENS
          </button>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-3 animate-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-2 gap-3">
              <button onClick={shareToFeed} className="bg-emerald-500 text-slate-900 py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95">Add to Specimen Bag</button>
              <button onClick={() => setShowShareModal(true)} className="bg-sky-500 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95">
                 <i className="fa-solid fa-share-nodes mr-2"></i> Blast to World
              </button>
           </div>
           <button onClick={() => { setResult(null); setSelected([]); }} className="w-full bg-slate-800 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest active:scale-95 border border-white/5">Start New Experiment 🧪</button>
        </div>
      )}
    </div>
  );
};

const FusionSlot: React.FC<{ item?: typeof ITEMS[0] }> = ({ item }) => (
  <div className={`w-24 h-24 rounded-3xl border-4 border-dashed border-slate-800 flex items-center justify-center text-5xl transition-all ${item ? 'border-emerald-500/50 bg-emerald-500/5 scale-110 animate-bounce-subtle' : 'bg-slate-950'}`}>
    {item?.emoji || <i className="fa-solid fa-flask text-slate-800 text-3xl"></i>}
  </div>
);

export default CursedFusion;
