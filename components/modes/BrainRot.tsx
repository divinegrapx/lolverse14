
import React, { useState, useEffect } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const LOADING_MESSAGES = [
  "Rizzing up the processor...",
  "Paying the Fanum tax...",
  "Translating to Skibidi...",
  "Escaping from Ohio...",
  "Mewing in progress...",
  "Increasing the gyatt levels...",
  "Summoning the sigma..."
];

const ChaosLoader: React.FC<{ message: string; fade: boolean; icon: string }> = ({ message, fade, icon }) => (
  <div className="flex flex-col items-center justify-center h-full gap-8 py-20 animate-in fade-in duration-500">
    <div className="relative">
      <div className="absolute inset-0 scale-[1.5] bg-pink-500/20 blur-3xl animate-pulse rounded-full"></div>
      <div className="relative z-10 w-32 h-32 rounded-[2.5rem] bg-pink-500 flex items-center justify-center text-white text-6xl shadow-[0_0_50px_rgba(244,114,182,0.5)] border-4 border-white/20 overflow-hidden group">
        <i className={`fa-solid ${icon} animate-jiggle`}></i>
      </div>
    </div>
    <p className={`text-xl font-fun font-bold text-white transition-all duration-300 text-center px-10 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
      {message}
    </p>
  </div>
);

const BrainRot: React.FC<Props> = ({ user, setUser }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [msgFade, setMsgFade] = useState(true);

  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setMsgFade(false);
        setTimeout(() => {
          setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
          setMsgFade(true);
        }, 300);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [loading]);

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    audio.playLaser();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Translate this normal text into extremely unhinged Gen Alpha "Brain Rot" slang. 
        Use terms like: skibidi, rizzler, fanum tax, ohio, gyatt, mogging, sigma, mewing. 
        Text: "${input}"
        Keep it to 1-2 hilarious sentences.`,
      });
      setResult(response.text || "Your text was too sigma for the AI to handle.");
      audio.playFunnyPop();
      setUser(prev => ({ ...prev, exp: prev.exp + 50 }));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = () => {
    if (!result) return;
    const newPost: Post = {
      id: `rot_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: result,
      caption: `Original: "${input}" | Brain Rot Enabled 🧠`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.BRAIN_ROT
    };
    setUser(prev => ({ ...prev, posts: [newPost, ...prev.posts], exp: prev.exp + 50 }));
    audio.playTaDa();
    alert("Slang posted to the void! 💀");
    setResult('');
    setInput('');
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">BRAIN <span className="text-pink-500">ROT</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Gen-Alpha Translator v4.20</p>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-900 border-4 border-slate-800 p-8 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type normal human speech here..."
            className="w-full bg-transparent text-white font-bold text-lg focus:outline-none min-h-[120px] relative z-10"
          />
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <i className="fa-solid fa-brain text-9xl"></i>
          </div>
        </div>

        <button 
          onClick={translate}
          disabled={loading || !input}
          className="w-full bg-pink-500 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 hover:scale-[1.02]"
        >
          {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <><i className="fa-solid fa-wand-sparkles"></i> Brain Rot It</>}
        </button>

        {loading && (
          <div className="min-h-[200px] flex items-center justify-center">
            <ChaosLoader message={loadingMessage} fade={msgFade} icon="fa-brain" />
          </div>
        )}

        {result && !loading && (
          <div className="bg-slate-800 border-2 border-pink-500/50 p-8 rounded-[3rem] animate-in zoom-in-95 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 shimmer-effect opacity-10"></div>
            <p className="text-[10px] font-black text-pink-400 uppercase tracking-widest mb-2 relative z-10">Translation Result</p>
            <p className="text-2xl font-fun font-bold text-white italic relative z-10 animate-pop-squash">"{result}"</p>
            <button onClick={handlePost} className="w-full mt-6 bg-emerald-500 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 transition-all hover:bg-emerald-400 relative z-10">Publish to Feed</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrainRot;
