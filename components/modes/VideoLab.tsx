
import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { UserProfile, Post } from '../../types';
import { generateVideoForMeme } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Consulting with the Lord of Glitches...",
  "Rendering pixels of pure irony...",
  "Applying physics to nonsense...",
  "Injecting caffeine into the AI...",
  "Polishing the final frames of madness...",
  "Negotiating with rendering gods...",
  "Optimizing the meme energy..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] chaos-gradient blur-3xl opacity-20 animate-pulse rounded-full"></div>
      <div className="absolute inset-0 scale-[2] bg-sky-500/10 blur-2xl animate-spin-slow rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] chaos-gradient flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(56,189,248,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
        <div className="absolute inset-0 bg-gradient-to-t from-white/20 to-transparent animate-[spin_2s_linear_infinite]"></div>
      </div>
    </div>
    <div className="text-center px-10 space-y-4 relative z-20">
      <h3 className="text-sky-400 font-black uppercase tracking-[0.5em] text-[10px] animate-pulse">Rendering Viral Content</h3>
      <p className={`text-xl font-fun font-bold text-white transition-all duration-300 min-h-[4rem] max-w-xs ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
        {message}
      </p>
    </div>
  </div>
);

const VideoLab: React.FC<Props> = ({ user, setUser }) => {
  const location = useLocation();
  const state = location.state as { image?: string; prompt?: string };

  const [prompt, setPrompt] = useState(state?.prompt || '');
  const [startingImage, setStartingImage] = useState<string | null>(state?.image || null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);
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
        }, 300);
      }, 7000); // Veo takes longer, so rotate slower
      return () => clearInterval(interval);
    }
  }, [loading]);

  const handleGenerate = async () => {
    if (!prompt.trim() && !startingImage) return;
    
    // Check for API Key selection (mandatory for Veo)
    if (window.aistudio && !(await window.aistudio.hasSelectedApiKey())) {
      await window.aistudio.openSelectKey();
      return; 
    }

    setLoading(true);
    audio.playLaser();
    
    try {
      const url = await generateVideoForMeme(prompt, startingImage || undefined);
      setVideoUrl(url);
      audio.playWin();
      setUser(prev => ({ ...prev, exp: prev.exp + 200, laughs: prev.laughs + 100 }));
    } catch (e) {
      console.error(e);
      alert("Chaos overload! The video failed to render. Please ensure you have a valid paid API key selected.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setStartingImage(reader.result as string);
    reader.readAsDataURL(file);
    audio.playPop();
  };

  const handlePost = () => {
    if (!videoUrl) return;
    audio.playTaDa();
    
    const newPost: Post = {
      id: `vid_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'video',
      content: videoUrl,
      caption: prompt || 'Animated Chaos! 🎬🔥',
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      hasLiked: false
    };

    setUser(prev => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      exp: prev.exp + 150
    }));

    setVideoUrl(null);
    setPrompt('');
    setStartingImage(null);
    alert("Video posted to the Chaos Feed! 🚀");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tighter italic">VIRAL <span className="text-sky-400">VIDEO LAB</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Powered by Veo 3.1</p>
      </div>

      <div className="flex-1 flex flex-col justify-center gap-6">
        <div className={`relative aspect-square bg-slate-950 rounded-[3rem] border-4 ${loading ? 'border-sky-400 animate-pulse' : 'border-slate-800'} overflow-hidden shadow-2xl`}>
          {videoUrl ? (
            <video src={videoUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
          ) : loading ? (
            <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl flex flex-col items-center justify-center">
               <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-clapperboard" />
            </div>
          ) : startingImage ? (
            <div className="relative w-full h-full group">
              <img src={startingImage} className="w-full h-full object-cover" alt="Source" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button 
                  onClick={() => setStartingImage(null)}
                  className="bg-rose-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase shadow-lg active:scale-90"
                >
                  Remove Starting Image
                </button>
              </div>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-full flex flex-col items-center justify-center p-12 text-center space-y-4 cursor-pointer hover:bg-slate-900 transition-all active:scale-95"
            >
               <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 shadow-inner group-hover:text-sky-400 transition-colors">
                 <i className="fa-solid fa-file-video text-4xl"></i>
               </div>
               <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Tap to upload a starting image (Optional)</p>
               <p className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">Veo can animate your existing memes!</p>
            </div>
          )}
        </div>

        <div className="space-y-4">
           <textarea 
             value={prompt}
             onChange={(e) => setPrompt(e.target.value)}
             placeholder="Describe the ultimate chaotic video... (e.g. A cat riding a unicorn through a rain of pizza)"
             className="w-full bg-slate-800 border-2 border-slate-700 rounded-3xl p-5 text-sm text-white focus:outline-none focus:border-sky-400 transition-all min-h-[100px] shadow-inner"
           />
           
           {!videoUrl ? (
             <button 
               onClick={handleGenerate}
               disabled={loading}
               className="w-full chaos-gradient text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-sky-500/20 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.02]"
             >
               <i className="fa-solid fa-bolt"></i>
               {startingImage ? 'Animate Starting Image' : 'Generate Viral Chaos'}
             </button>
           ) : (
             <div className="grid grid-cols-2 gap-3">
                <button onClick={handlePost} className="bg-emerald-500 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95 hover:bg-emerald-400 transition-all">Post to Feed</button>
                <button onClick={() => setVideoUrl(null)} className="bg-slate-800 text-slate-400 py-5 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 hover:text-white transition-all">Discard</button>
             </div>
           )}
        </div>
      </div>
      
      <div className="p-4 bg-sky-500/10 border border-sky-500/20 rounded-2xl">
        <p className="text-[9px] text-sky-400 font-bold uppercase tracking-widest leading-relaxed">
          <i className="fa-solid fa-circle-info mr-2"></i>
          Requires a paid Google Cloud Project API Key. Link your billing at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">ai.google.dev/billing</a>
        </p>
      </div>

      <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default VideoLab;
