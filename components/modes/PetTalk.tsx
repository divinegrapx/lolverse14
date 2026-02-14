
import React, { useState, useRef } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { translatePetThoughts } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const PetTalk: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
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

  const readMind = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const data = await translatePetThoughts(image);
      setResult(data);
      audio.playTaDa();
      setUser(prev => ({ ...prev, exp: prev.exp + 100, laughs: prev.laughs + 25 }));
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const shareToFeed = () => {
    if (!result || !image) return;
    const post: Post = {
      id: `pet_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'image', content: image,
      caption: `I translated ${result.name}'s thoughts: "${result.thought}" | Goal: ${result.career} 🐾`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.PET_TALK
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 50 }));
    audio.playWin();
    alert("Animal whispers posted! 🐈✨");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">PET <span className="text-pink-500">TALK</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Animal Mind Reader v0.1</p>
      </div>

      <div className={`relative aspect-square bg-slate-900 border-4 ${loading ? 'border-pink-500' : 'border-slate-800'} rounded-[4rem] overflow-hidden shadow-2xl flex flex-col items-center justify-center group`}>
        {image ? (
          <img src={image} className={`w-full h-full object-cover transition-all duration-1000 ${loading ? 'blur-xl scale-110' : ''}`} alt="Pet" />
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-6 cursor-pointer group">
             <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center text-slate-700 group-hover:text-pink-400 transition-all border border-white/5 shadow-inner">
                <i className="fa-solid fa-cat text-5xl group-hover:rotate-12 transition-transform"></i>
             </div>
             <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] px-12 text-center leading-relaxed">Capture your beast for telepathic sync</p>
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 bg-pink-500/10 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center">
             <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center text-white text-3xl animate-bounce">💬</div>
             <p className="text-white font-fun font-bold text-xl mt-4">Sequencing neural barks...</p>
          </div>
        )}
      </div>

      {result && !loading && (
        <div className="bg-slate-900 border-2 border-pink-500/30 p-8 rounded-[3.5rem] shadow-2xl animate-in zoom-in-95 relative overflow-hidden group">
           <div className="text-center space-y-6 relative z-10">
              <div>
                 <h4 className="text-3xl font-fun font-bold text-white leading-none">{result.name}</h4>
                 <span className="text-[9px] font-black text-pink-400 uppercase tracking-widest">{result.alignment}</span>
              </div>
              
              <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10">
                 <p className="text-xl font-bold text-white italic leading-tight">"{result.thought}"</p>
              </div>

              <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aspirational Career</p>
                 <p className="text-lg font-bold text-white uppercase tracking-tighter">{result.career}</p>
              </div>
           </div>
           <i className="fa-solid fa-paw absolute -right-4 -bottom-4 text-9xl text-pink-500 opacity-5 rotate-12"></i>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {!image ? (
          <button onClick={() => fileInputRef.current?.click()} className="w-full bg-pink-500 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Select Beast</button>
        ) : !result && !loading ? (
          <button onClick={readMind} className="w-full bg-pink-600 text-white py-6 rounded-3xl font-black uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all">Read Minds</button>
        ) : result && !loading ? (
          <div className="grid grid-cols-2 gap-3">
             <button onClick={shareToFeed} className="bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95">Share Secrets</button>
             <button onClick={() => { setResult(null); setImage(null); }} className="bg-slate-800 text-white py-5 rounded-2xl font-black uppercase text-[10px] tracking-widest border border-white/5 active:scale-95">Next Pet</button>
          </div>
        ) : null}
      </div>

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default PetTalk;
