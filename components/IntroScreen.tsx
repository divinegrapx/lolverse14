
import React, { useEffect, useState } from 'react';
import { audio } from '../services/audio';

const INTRO_MESSAGES = [
  "Reticulating Humor...",
  "Loading Jokes...",
  "Calibrating Chaos...",
  "Polishing Emojis...",
  "Simulating Laughter...",
  "Charging Sarcasm...",
  "Inflating Egos...",
  "Herding Internet Trolls..."
];

const CHAOS_LEVELS = ["BORING", "MILD", "SPICY", "UNHINGED", "GOD-TIER CHAOS"];

const IntroScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [phase, setPhase] = useState(0);
  const [logoRotation, setLogoRotation] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isFaceOpen, setIsFaceOpen] = useState(false);

  useEffect(() => {
    const playIntroSequence = async () => {
      await new Promise(r => setTimeout(r, 200));
      audio.playIntroJingle();
      
      const interval = setInterval(() => {
        setMsgIndex(prev => (prev + 1) % INTRO_MESSAGES.length);
        setProgress(p => Math.min(100, p + 5 + Math.random() * 10));
      }, 400);

      const faceInterval = setInterval(() => {
        setIsFaceOpen(prev => !prev);
      }, 600);

      await new Promise(r => setTimeout(r, 800));
      audio.playSplat();
      setPhase(1);
      
      await new Promise(r => setTimeout(r, 800));
      audio.playSlideWhistle();
      setPhase(2);
      
      await new Promise(r => setTimeout(r, 800));
      audio.playFunnyPop();
      setPhase(3); 
      
      await new Promise(r => setTimeout(r, 600));
      audio.playTaDa();
      setPhase(4); 
      
      await new Promise(r => setTimeout(r, 800));
      clearInterval(interval);
      clearInterval(faceInterval);
      onComplete();
    };
    playIntroSequence();

    const rotateInterval = setInterval(() => {
      setLogoRotation(prev => (prev + (Math.random() > 0.5 ? 8 : 4)) % 360);
    }, 40);
    return () => {
      clearInterval(rotateInterval);
    };
  }, [onComplete]);

  const chaosIdx = Math.min(CHAOS_LEVELS.length - 1, Math.floor((progress / 100) * CHAOS_LEVELS.length));

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center overflow-hidden">
      {/* Dynamic Chaos Particles */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(20)].map((_, i) => (
          <FloatingEmoji key={i} emoji={["🤡", "🤣", "🔥", "🍕", "💩", "👻", "👾", "🍭"][i % 8]} delay={i * 0.3} />
        ))}
      </div>

      <div className={`transition-all duration-700 transform ${phase >= 1 ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
        <div className="relative group">
          {/* Animated Glow Backlight */}
          <div className="absolute inset-0 scale-[1.8] chaos-gradient blur-[80px] opacity-40 animate-pulse rounded-full"></div>
          
          <div 
            className={`w-44 h-44 rounded-[3.5rem] chaos-gradient flex flex-col items-center justify-center text-white text-7xl shadow-[0_0_100px_rgba(244,114,182,0.6)] border-8 border-white/20 transition-all duration-500 relative overflow-hidden ${phase === 4 ? 'scale-150 rotate-[45deg] blur-2xl opacity-0' : 'animate-jiggle'}`}
            style={{ transform: `rotate(${logoRotation}deg)` }}
          >
            {/* Funny Face Layers */}
            <div className="flex gap-4 mb-2">
               <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                  <div className={`w-3 h-3 bg-black rounded-full transition-transform duration-100 ${isFaceOpen ? 'translate-y-1 scale-110' : '-translate-y-1 scale-90'}`}></div>
               </div>
               <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-inner">
                  <div className={`w-3 h-3 bg-black rounded-full transition-transform duration-100 ${isFaceOpen ? 'translate-y-1 scale-110' : '-translate-y-1 scale-90'}`}></div>
               </div>
            </div>
            
            <div className={`transition-all duration-200 ${isFaceOpen ? 'h-10 w-16 bg-rose-600 rounded-full scale-110' : 'h-2 w-12 bg-white/20 rounded-full'} border-4 border-slate-900 shadow-xl flex items-center justify-center`}>
              {isFaceOpen && <div className="w-8 h-4 bg-rose-400 rounded-full mt-2"></div>}
            </div>

            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none"></div>
          </div>
          
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce shadow-2xl border-4 border-slate-950 rotate-12 z-20">
            <i className="fa-solid fa-bolt text-slate-900 text-4xl"></i>
          </div>
        </div>
      </div>
      
      <div className={`mt-16 text-center transition-all duration-500 ${phase >= 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <h1 className="text-7xl font-black font-fun tracking-tighter text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
          {"LOLVERSE".split("").map((l, i) => (
            <span key={i} className={`inline-block animate-bounce-subtle ${l === "V" || l === "E" || l === "R" || l === "S" || l === "E" ? 'text-sky-400' : ''}`} style={{ animationDelay: `${0.8 + (i * 0.1)}s` }}>{l}</span>
          ))}
        </h1>
        
        <div className="flex flex-col items-center gap-6 mt-8">
          <div className="flex flex-col items-center">
            <p className="text-pink-400 font-black uppercase tracking-[0.5em] text-[12px] h-6 transition-all duration-300">
              {INTRO_MESSAGES[msgIndex]}
            </p>
            <div className="flex gap-3 mt-3">
              <span className="w-3 h-3 bg-pink-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(244,114,182,0.8)]"></span>
              <span className="w-3 h-3 bg-sky-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(56,189,248,0.8)]" style={{ animationDelay: '0.1s' }}></span>
              <span className="w-3 h-3 bg-yellow-500 rounded-full animate-bounce shadow-[0_0_10px_rgba(234,179,8,0.8)]" style={{ animationDelay: '0.2s' }}></span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-24 flex flex-col items-center w-full px-12 gap-3">
        <div className="flex justify-between w-80 text-[10px] font-black uppercase tracking-widest text-slate-500">
           <span>Tension Meter:</span>
           <span className="text-sky-400 font-black animate-pulse">{CHAOS_LEVELS[chaosIdx]}</span>
        </div>
        <div className="w-80 h-6 bg-slate-900 rounded-full overflow-hidden border-2 border-white/5 p-1 shadow-inner relative">
          <div 
            className="h-full chaos-gradient rounded-full transition-all duration-300 ease-in-out relative z-10 vibe-juice" 
            style={{ 
              width: `${progress}%`,
              filter: phase === 4 ? 'brightness(2)' : 'none'
            }}
          ></div>
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-white/50 z-20">
            {Math.floor(progress)}%
          </span>
        </div>
      </div>
    </div>
  );
};

const FloatingEmoji: React.FC<{ emoji: string; delay: number }> = ({ emoji, delay }) => (
  <div 
    className="absolute text-5xl animate-float opacity-0"
    style={{ 
      left: `${Math.random() * 90 + 5}%`, 
      bottom: '-10%',
      animationDelay: `${delay}s`,
      animationDuration: `${4 + Math.random() * 3}s`
    }}
  >
    {emoji}
  </div>
);

export default IntroScreen;
