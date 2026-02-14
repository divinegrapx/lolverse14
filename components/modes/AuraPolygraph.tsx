
import React, { useState } from 'react';
import { UserProfile, Post, GameMode } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const AuraPolygraph: React.FC<Props> = ({ user, setUser }) => {
  const [step, setStep] = useState<'write' | 'guess' | 'reveal'>('write');
  const [story, setStory] = useState('');
  const [isTrue, setIsTrue] = useState(true);
  const [judgment, setJudgment] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const submitStory = async () => {
    if (!story.trim()) return;
    setLoading(true);
    audio.playLaser();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I just told this story: "${story}". It is ${isTrue ? 'TRUE' : 'A LIE'}. 
        Act as an unhinged, sarcastic lie detector AI. 
        Give a verdict JSON: { suspicionLevel: number, analysis: string, roastedVerdict: string }
        Keep it funny and biting.`,
        config: { responseMimeType: 'application/json' }
      });
      const data = JSON.parse(response.text || '{}');
      setJudgment(data);
      setStep('guess');
      audio.playBloop();
    } catch (e) {
      console.error(e);
      alert("Neural calibration failed. Try a more believable lie.");
    } finally {
      setLoading(false);
    }
  };

  const reveal = (guess: boolean) => {
    const correct = guess === isTrue;
    if (correct) {
      audio.playWin();
      setUser(prev => ({ ...prev, laughs: prev.laughs + 50, exp: prev.exp + 100 }));
    } else {
      audio.playSadTrombone();
      setUser(prev => ({ ...prev, exp: prev.exp + 20 }));
    }
    setStep('reveal');
  };

  const shareToFeed = () => {
    const post: Post = {
      id: `poly_${Date.now()}`,
      userId: user.id, username: user.username, userAvatar: user.avatar,
      type: 'text', content: story,
      caption: `Aura Polygraph Results: ${isTrue ? 'NO CAP' : 'TOTAL CAP'}. ${judgment?.roastedVerdict}`,
      likes: 0, comments: [], timestamp: Date.now(), gameMode: GameMode.AURA_POLYGRAPH
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts], exp: prev.exp + 50 }));
    audio.playTaDa();
    alert("Profile integrity updated. Feed blasted. ⚡️");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">AURA <span className="text-rose-500">POLYGRAPH</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Truth Extraction v9.9</p>
      </div>

      <div className="flex justify-center gap-1">
        {[1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${ (i===1 && step==='write') || (i===2 && step==='guess') || (i===3 && step==='reveal') ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-slate-800'}`}></div>
        ))}
      </div>

      {step === 'write' && (
        <div className="space-y-6 animate-in slide-in-from-right-4">
           <div className="bg-slate-900 border-4 border-slate-800 p-8 rounded-[3.5rem] shadow-2xl relative overflow-hidden group">
              <textarea 
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Tell a crazy story or 'fact' about yourself..."
                className="w-full bg-transparent text-white font-bold text-lg focus:outline-none min-h-[150px] relative z-10"
              />
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                 <i className="fa-solid fa-fingerprint text-9xl"></i>
              </div>
           </div>
           
           <div className="flex bg-slate-800/50 p-2 rounded-[2rem] border border-white/5">
              <button onClick={() => { setIsTrue(true); audio.playPop(); }} className={`flex-1 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${isTrue ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-500'}`}>Truth</button>
              <button onClick={() => { setIsTrue(false); audio.playPop(); }} className={`flex-1 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all ${!isTrue ? 'bg-rose-500 text-white shadow-lg' : 'text-slate-500'}`}>Lie</button>
           </div>

           <button 
             onClick={submitStory}
             disabled={loading || !story.trim()}
             className="w-full bg-white text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
           >
             {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : <><i className="fa-solid fa-bolt-lightning"></i> CALIBRATE AURA</>}
           </button>
        </div>
      )}

      {step === 'guess' && (
        <div className="space-y-8 animate-in zoom-in-95 text-center">
           <div className="bg-slate-900 p-10 rounded-[3.5rem] border-4 border-rose-500/20 shadow-2xl relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-rose-500 text-white px-6 py-2 rounded-full text-[10px] font-black uppercase animate-pulse">Detecting Suspect</div>
              <p className="text-2xl font-fun font-bold text-white italic leading-tight">"{story}"</p>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <button onClick={() => reveal(true)} className="bg-emerald-500/10 hover:bg-emerald-500 border-2 border-emerald-500 text-emerald-400 hover:text-white py-6 rounded-3xl font-black uppercase tracking-widest transition-all active:scale-90">NO CAP</button>
              <button onClick={() => reveal(false)} className="bg-rose-500/10 hover:bg-rose-500 border-2 border-rose-500 text-rose-400 hover:text-white py-6 rounded-3xl font-black uppercase tracking-widest transition-all active:scale-90">TOTAL CAP</button>
           </div>
        </div>
      )}

      {step === 'reveal' && (
        <div className="space-y-8 animate-in zoom-in-110 duration-700">
           <div className={`p-10 rounded-[4rem] text-center border-8 shadow-2xl relative overflow-hidden ${isTrue ? 'bg-emerald-500/10 border-emerald-500' : 'bg-rose-500/10 border-rose-500'}`}>
              <h3 className={`text-6xl font-fun font-bold uppercase mb-4 ${isTrue ? 'text-emerald-400' : 'text-rose-400'}`}>{isTrue ? 'TRUTH' : 'LIE'}</h3>
              <p className="text-white text-lg font-bold italic mb-6">"{judgment?.roastedVerdict}"</p>
              <div className="bg-black/20 p-4 rounded-2xl italic text-xs text-slate-300">
                 "{judgment?.analysis}"
              </div>
           </div>
           <div className="grid grid-cols-2 gap-3">
              <button onClick={shareToFeed} className="bg-sky-500 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl active:scale-95">Post Verdict</button>
              <button onClick={() => { setStep('write'); setStory(''); }} className="bg-slate-800 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-widest active:scale-95 border border-white/5">Next Victim</button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AuraPolygraph;
