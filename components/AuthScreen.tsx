
import React, { useState } from 'react';
import { audio } from '../services/audio';

interface Props {
  onLogin: () => void;
}

const AuthScreen: React.FC<Props> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    audio.playWin();
    onLogin();
  };

  return (
    <div className="fixed inset-0 z-[150] bg-slate-950 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute top-0 -left-20 w-80 h-80 bg-pink-500/20 rounded-full blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-0 -right-20 w-80 h-80 bg-sky-500/20 rounded-full blur-[100px] animate-pulse delay-1000"></div>

      <div className="w-full max-w-sm space-y-8 relative z-10">
        <div className="space-y-2">
          <div className="w-20 h-20 chaos-gradient rounded-3xl mx-auto flex items-center justify-center text-white text-4xl shadow-2xl rotate-6 animate-jiggle mb-6">
            <i className="fa-solid fa-face-grin-squint"></i>
          </div>
          <h1 className="text-4xl font-fun font-bold text-white tracking-tighter">
            LOL<span className="text-sky-400">VERSE</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">The Social Hub for Chaos</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="email" 
            placeholder="Comedy Handle (Email)" 
            className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-sky-500 transition-all outline-none"
            required
          />
          <input 
            type="password" 
            placeholder="Secret Phrase (Password)" 
            className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-sky-500 transition-all outline-none"
            required
          />
          <button className="w-full chaos-gradient text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-pink-500/20 active:scale-95 transition-all">
            {mode === 'login' ? 'Enter Chaos' : 'Join the Universe'}
          </button>
        </form>

        <div className="space-y-6">
          <div className="flex items-center gap-4 text-slate-600">
            <div className="h-px bg-slate-800 flex-1"></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Or Continue With</span>
            <div className="h-px bg-slate-800 flex-1"></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <SocialBtn icon="fa-brands fa-google" label="Google" color="bg-white text-slate-900" onClick={onLogin} />
            <SocialBtn icon="fa-brands fa-discord" label="Discord" color="bg-[#5865F2] text-white" onClick={onLogin} />
          </div>

          <p className="text-slate-500 text-xs">
            {mode === 'login' ? "New inhabitant?" : "Already a jester?"}
            <button 
              onClick={() => { audio.playPop(); setMode(mode === 'login' ? 'signup' : 'login'); }}
              className="text-sky-400 font-bold ml-2 hover:underline"
            >
              {mode === 'login' ? 'Create Account' : 'Log In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

const SocialBtn: React.FC<{ icon: string, label: string, color: string, onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button onClick={() => { audio.playWin(); onClick(); }} className={`${color} flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-sm shadow-lg active:scale-95 transition-all`}>
    <i className={icon}></i>
    {label}
  </button>
);

export default AuthScreen;
