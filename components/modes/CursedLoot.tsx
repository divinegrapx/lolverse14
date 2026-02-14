
import React, { useState, useRef } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { generateLootCard } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const CursedLoot: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [card, setCard] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    audio.playPop();
  };

  const identifyItem = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const data = await generateLootCard(image);
      setCard(data);
      audio.playWow();
      setUser(prev => ({ ...prev, exp: prev.exp + 125, laughs: prev.laughs + 75 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const shareToFeed = () => {
    if (!card || !image) return;
    const post: Post = {
      id: `loot_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: image,
      caption: `I found a ${card.rarity} Artifact: "${card.name}"! Effect: ${card.effect} ⚔️📜`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.CURSED_LOOT
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 100 }));
    audio.playTaDa();
    alert("Artifact documented in the collection! ⚔️");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">CURSED <span className="text-amber-500">LOOT</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Neural Inventory Scanner v2.0</p>
      </div>

      <div className="relative group">
        <div className={`absolute inset-0 transition-all duration-1000 blur-3xl opacity-10 ${loading ? 'chaos-gradient opacity-30 animate-pulse' : 'bg-amber-500/5'}`}></div>
        
        {/* The Card */}
        <div className={`relative bg-slate-900 border-8 ${card?.rarity === 'Mythic' ? 'border-amber-500 animate-pulse-glow shadow-[0_0_50px_rgba(245,158,11,0.3)]' : 'border-slate-800'} rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-700 h-[500px] flex flex-col`}>
          <div className="h-1/2 relative bg-black">
             {image ? (
               <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-md grayscale brightness-150' : ''}`} alt="Artifact" />
             ) : (
               <div onClick={() => fileInputRef.current?.click()} className="w-full h-full flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-900 transition-colors group">
                  <i className="fa-solid fa-scroll text-5xl text-slate-700 group-hover:text-amber-400 group-hover:rotate-12 transition-transform"></i>
                  <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest px-12 text-center">Place object on the neural altar</p>
               </div>
             )}
             {loading && (
               <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                  <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
               </div>
             )}
             {card && (
               <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg border border-white/10 text-[10px] font-black text-amber-400 uppercase tracking-widest">
                  {card.rarity}
               </div>
             )}
          </div>

          <div className="flex-1 p-6 flex flex-col justify-between space-y-4">
             {card ? (
               <div className="space-y-4 animate-in slide-in-from-bottom-4">
                  <div>
                    <h3 className="text-xl font-fun font-bold text-white leading-tight">{card.name}</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{card.rarity} Artifact</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                     {Object.entries(card.stats).map(([k, v]: any) => (
                       <div key={k} className="bg-black/40 p-2 rounded-xl border border-white/5 text-center">
                          <p className="text-[7px] font-black text-slate-600 uppercase">{k}</p>
                          <p className="text-[10px] font-bold text-white">{v}</p>
                       </div>
                     ))}
                  </div>

                  <div className="space-y-1">
                     <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest">Artifact Effect</p>
                     <p className="text-xs text-slate-200 font-medium italic">"{card.effect}"</p>
                  </div>

                  <div className="pt-2 border-t border-white/5">
                     <p className="text-[8px] text-slate-600 font-bold leading-relaxed">{card.lore}</p>
                  </div>
               </div>
             ) : (
               <div className="flex-1 flex flex-col items-center justify-center opacity-20 text-center space-y-2">
                  <i className="fa-solid fa-wand-sparkles text-4xl"></i>
                  <p className="text-[10px] font-black uppercase tracking-widest">Data Stream Pending</p>
               </div>
             )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {!image ? (
          <button onClick={() => fileInputRef.current?.click()} className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Scan Object</button>
        ) : !card && !loading ? (
          <button onClick={identifyItem} className="w-full bg-amber-500 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">Document Loot</button>
        ) : card && !loading ? (
          <div className="grid grid-cols-2 gap-3">
             <button onClick={shareToFeed} className="bg-emerald-500 text-slate-900 py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95">Claim Artifact</button>
             <button onClick={() => { setCard(null); setImage(null); }} className="bg-slate-800 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/5 active:scale-95">Next Item</button>
          </div>
        ) : null}
      </div>

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default CursedLoot;
