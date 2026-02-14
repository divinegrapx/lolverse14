
import React, { useState, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateCursedRecipe } from '../../services/gemini';
import { audio } from '../../services/audio';

// Added missing Props interface to fix 'Cannot find name Props' error
interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Preheating the microwave...",
  "Searching for expired ingredients...",
  "Consulting the dumpster gods...",
  "Bribing a Michelin star chef with chaos...",
  "Inflating the calorie count...",
  "Mixing textures that shouldn't touch...",
  "Asking the AI if this is edible (it isn't)..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(52,211,153,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-emerald-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Summoning Culinary Disaster</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const CursedKitchen: React.FC<Props> = ({ user, setUser }) => {
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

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
        }, 300);
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const cookDish = async () => {
    setLoading(true);
    setRecipe(null);
    audio.playLaser();
    try {
      const data = await generateCursedRecipe();
      setRecipe(data);
      audio.playSplat();
      setUser(prev => ({ ...prev, exp: prev.exp + 40, laughs: prev.laughs + 20 }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const shareDish = () => {
    if (!recipe) return;
    const newPost: Post = {
      id: `food_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: `${recipe.name}: ${recipe.desc}`,
      caption: `Just cooked this up in the Cursed Kitchen. 🤮 ingredients: ${recipe.ingredients.join(', ')}`,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.CURSED_KITCHEN
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 50 }));
    audio.playTaDa();
    alert("Dish served to the feed! Bone-apple-teeth! 🤌");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">CURSED <span className="text-emerald-400">KITCHEN</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Gastronomic Crimes v1.0</p>
      </div>

      <div className={`relative min-h-[400px] bg-slate-900 border-4 ${loading ? 'border-emerald-500' : 'border-slate-800'} p-8 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-center transition-all`}>
        {!recipe && !loading ? (
          <div className="text-center space-y-6">
             <i className="fa-solid fa-utensils text-7xl text-slate-700 animate-bounce-subtle"></i>
             <p className="text-slate-500 font-bold uppercase text-xs tracking-[0.3em] px-8 leading-relaxed">Prepare your stomach for unholy creations</p>
          </div>
        ) : loading ? (
          <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-utensils" />
        ) : (
          <div className="w-full space-y-6 animate-in zoom-in-95 duration-500">
             <div className="text-center">
               <h3 className="text-3xl font-fun font-bold text-white leading-tight">{recipe.name}</h3>
               <p className="text-sm text-slate-400 italic mt-3 px-4">"{recipe.desc}"</p>
             </div>
             
             <div className="space-y-3">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest text-center">Core Ingredients</p>
                <div className="flex flex-wrap justify-center gap-2">
                   {recipe.ingredients.map((ing: string, i: number) => (
                     <span key={i} className="bg-slate-800 text-slate-200 text-[10px] font-bold px-4 py-2 rounded-full border border-white/5 shadow-lg">{ing}</span>
                   ))}
                </div>
             </div>

             <div className="bg-rose-500/10 border border-rose-500/30 p-6 rounded-[2rem]">
                <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-2 flex items-center gap-2 justify-center">
                  <i className="fa-solid fa-triangle-exclamation animate-pulse"></i> Medical Warning
                </p>
                <p className="text-xs text-rose-300 font-medium text-center">{recipe.warning}</p>
             </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 pb-10">
         <button 
           onClick={cookDish}
           disabled={loading}
           className="w-full bg-emerald-500 text-slate-950 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20 active:scale-95 transition-all hover:scale-[1.02] flex items-center justify-center gap-3 disabled:opacity-50"
         >
           <i className="fa-solid fa-fire-burner"></i>
           Stir The Pot
         </button>
         
         {recipe && !loading && (
           <button 
             onClick={shareDish}
             className="w-full bg-slate-800 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 hover:bg-slate-700 transition-all border border-white/5"
           >
             Share Culinary Crime
           </button>
         )}
      </div>
    </div>
  );
};

export default CursedKitchen;
