
import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile } from '../../types';
import { findComedyMatch } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const SoulmateMatcher: React.FC<Props> = ({ user, setUser }) => {
  const [matching, setMatching] = useState(false);
  const [match, setMatch] = useState<any>(null);
  const [scanProgress, setScanProgress] = useState(0);
  const [requestSent, setRequestSent] = useState(false);
  const [analysisSteps, setAnalysisSteps] = useState<string[]>([]);

  const steps = [
    "Sequencing Humor DNA...",
    "Analyzing Sarcasm Variance...",
    "Mapping Chaos Thresholds...",
    "Querying the Global Vibe Database...",
    "Calculating Brainrot Overlap...",
    "Finalizing Soul Compatibility..."
  ];

  const startMatching = async () => {
    setMatching(true);
    setMatch(null);
    setRequestSent(false);
    setAnalysisSteps([]);
    audio.playLaser();
    
    // Animate scanning phase
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1;
      setScanProgress(progress);
      
      const stepIdx = Math.floor((progress / 100) * steps.length);
      if (steps[stepIdx] && !analysisSteps.includes(steps[stepIdx])) {
        setAnalysisSteps(prev => [...prev, steps[stepIdx]]);
        audio.playPop();
      }

      if (progress >= 100) clearInterval(interval);
    }, 30);

    try {
      // Gather user's "Interests" based on their highest Humor DNA and Game Stats
      const stats = {
        level: user.level,
        wins: user.wins,
        humorDNA: user.humorDNA,
        accuracy: user.accuracy,
        totalCaptions: user.totalCaptions
      };

      const data = await findComedyMatch(stats);
      setTimeout(() => {
        setMatch(data);
        setMatching(false);
        audio.playWin();
        setUser(prev => ({ ...prev, exp: prev.exp + 100 }));
      }, 3500);
    } catch (e) {
      console.error(e);
      setMatching(false);
      alert("Neural link failed. The humor vacuum is too strong. Try again!");
    }
  };

  const sendRequest = () => {
    if (requestSent) return;
    audio.playTaDa();
    setRequestSent(true);
    
    // Simulate adding to user's "pending outgoing"
    setUser(prev => ({ 
      ...prev, 
      exp: prev.exp + 50,
      following: prev.following + 1 
    }));
    
    // Visual feedback
    const btn = document.getElementById('add-friend-btn');
    if (btn) btn.classList.add('animate-pop-squash');
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col justify-center overflow-hidden">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-pink-500/10 border border-pink-500/20 px-4 py-1.5 rounded-full animate-bounce-subtle">
           <i className="fa-solid fa-microchip text-pink-500 text-[10px]"></i>
           <span className="text-[9px] font-black text-pink-400 uppercase tracking-[0.3em]">Neural Discovery Engine</span>
        </div>
        <h2 className="text-4xl font-fun font-bold text-white italic uppercase tracking-tighter leading-none">
          COMEDY <span className="text-sky-400">TWIN</span>
        </h2>
      </div>

      <div className="relative flex items-center justify-center py-10 min-h-[400px]">
        {!match && !matching && (
          <div className="flex flex-col items-center gap-8">
            <div className="relative group">
              <div className="absolute -inset-10 chaos-gradient rounded-full blur-[60px] opacity-30 group-hover:opacity-50 transition-opacity animate-pulse"></div>
              <button 
                onClick={startMatching}
                className="relative w-56 h-56 rounded-full bg-slate-900 border-8 border-white/5 flex flex-col items-center justify-center text-white shadow-2xl hover:scale-105 active:scale-95 transition-all group overflow-hidden"
              >
                <i className="fa-solid fa-fingerprint text-7xl mb-4 text-sky-400 animate-pulse"></i>
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Scan for Matches</span>
                <div className="absolute inset-0 bg-sky-400/5 translate-y-full group-hover:translate-y-0 transition-transform duration-700"></div>
              </button>
            </div>
            <p className="text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed px-12">
              Analyzes your <span className="text-sky-400">Wit</span>, <span className="text-pink-500">Chaos</span>, and <span className="text-emerald-400">Logic</span> scores to find your perfect comedy rival.
            </p>
          </div>
        )}

        {matching && (
          <div className="relative w-full flex flex-col items-center justify-center gap-10 animate-in zoom-in-95">
             <div className="relative w-64 h-64 flex items-center justify-center">
                <div className="absolute inset-0 border-2 border-dashed border-sky-400/30 rounded-full animate-spin-slow"></div>
                <div className="absolute inset-8 border-2 border-dashed border-pink-500/20 rounded-full animate-reverse-spin"></div>
                <div className="relative w-48 h-48 rounded-full border-4 border-sky-400 flex flex-col items-center justify-center bg-slate-950 overflow-hidden shadow-[0_0_40px_rgba(56,189,248,0.3)]">
                   <div className="absolute top-0 left-0 w-full bg-sky-400/20 transition-all duration-100 ease-linear" style={{ height: `${scanProgress}%` }}></div>
                   <i className="fa-solid fa-dna text-4xl text-sky-400 animate-bounce-subtle mb-2"></i>
                   <span className="text-3xl font-black text-white font-fun">{scanProgress}%</span>
                   <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em]">Analyzing Profile</span>
                </div>
             </div>
             
             <div className="space-y-2 h-12 flex flex-col items-center overflow-hidden">
                {analysisSteps.slice(-1).map((step, i) => (
                  <p key={i} className="text-[10px] font-black text-sky-400 uppercase tracking-widest animate-in slide-in-from-bottom-2">
                    {step}
                  </p>
                ))}
             </div>
          </div>
        )}

        {match && !matching && (
          <div className="w-full space-y-8 animate-in zoom-in-95 duration-700">
             <div className="relative">
                <div className="absolute -inset-10 chaos-gradient rounded-[4rem] blur-[80px] opacity-30 animate-pulse"></div>
                <div className="relative bg-slate-900/90 backdrop-blur-xl border-4 border-white/10 p-8 rounded-[3.5rem] text-center space-y-8 shadow-[0_40px_100px_rgba(0,0,0,0.6)]">
                   
                   <div className="flex justify-center items-center gap-2">
                      <div className="relative">
                        <img src={user.avatar} className="w-20 h-20 rounded-[2rem] border-4 border-slate-900 shadow-xl" alt="Me" />
                        <div className="absolute -bottom-2 -right-2 bg-sky-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-[10px] border-2 border-slate-900">
                          <i className="fa-solid fa-user"></i>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center px-4 animate-pop-squash">
                         <div className="text-3xl font-black text-pink-500 drop-shadow-lg">
                           <i className="fa-solid fa-bolt-lightning"></i>
                         </div>
                         <div className="text-2xl font-fun font-bold text-white leading-none">{match.compatibility}%</div>
                         <div className="text-[7px] font-black text-slate-500 uppercase tracking-widest mt-1">Match</div>
                      </div>

                      <div className="relative">
                        <img src={`https://picsum.photos/seed/${match.avatarSeed}/200`} className="w-20 h-20 rounded-[2rem] border-4 border-slate-900 shadow-xl" alt="Match" />
                        <div className="absolute -bottom-2 -left-2 bg-pink-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-[10px] border-2 border-slate-900 animate-pulse">
                          <i className="fa-solid fa-heart"></i>
                        </div>
                      </div>
                   </div>

                   <div className="space-y-2">
                      <div className="flex flex-col">
                        <h4 className="text-2xl font-black text-white uppercase tracking-tight">@{match.username}</h4>
                        <span className="text-[9px] font-black text-sky-400 uppercase tracking-[0.4em] bg-sky-400/10 px-4 py-1 rounded-full w-fit mx-auto mt-1 border border-sky-400/20">COMEDY SOULMATE FOUND</span>
                      </div>
                      <p className="text-sm text-slate-300 italic px-6 leading-relaxed">
                        <i className="fa-solid fa-quote-left text-slate-700 mr-2"></i>
                        {match.matchReason}
                        <i className="fa-solid fa-quote-right text-slate-700 ml-2"></i>
                      </p>
                   </div>

                   {/* DNA Breakdown Comparison */}
                   <div className="grid grid-cols-2 gap-4 px-4">
                      {match.dna && Object.entries(match.dna).slice(0, 4).map(([key, val]: any) => (
                        <div key={key} className="space-y-1.5">
                           <div className="flex justify-between text-[7px] font-black uppercase text-slate-500">
                              <span>{key} Alignment</span>
                              <span className="text-white">{val}%</span>
                           </div>
                           <div className="h-1 bg-slate-800 rounded-full overflow-hidden border border-white/5 relative">
                              <div style={{ width: `${val}%` }} className="h-full bg-sky-500/50 absolute left-0"></div>
                              <div style={{ width: `${user.humorDNA[key as keyof typeof user.humorDNA] || 50}%` }} className="h-full bg-pink-500 absolute left-0 opacity-40"></div>
                           </div>
                        </div>
                      ))}
                   </div>

                   <div className="grid grid-cols-2 gap-3 pt-4">
                      <button 
                        id="add-friend-btn"
                        onClick={sendRequest}
                        disabled={requestSent}
                        className={`py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${requestSent ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white text-slate-900 shadow-xl active:scale-95 hover:scale-[1.02]'}`}
                      >
                         {requestSent ? (
                           <>
                             <i className="fa-solid fa-check"></i>
                             Request Sent
                           </>
                         ) : (
                           <>
                             <i className="fa-solid fa-user-plus"></i>
                             Add Friend
                           </>
                         )}
                      </button>
                      <button onClick={startMatching} className="bg-slate-800 text-slate-400 py-5 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] border border-white/5 active:scale-95 transition-all hover:bg-slate-700 hover:text-white">
                         Next Soulmate
                      </button>
                   </div>
                </div>
             </div>
             
             <p className="text-center text-[8px] text-slate-600 font-bold uppercase tracking-[0.4em] px-12 leading-relaxed animate-pulse">
               Matches refresh based on your chaotic interactions in game modes. More play = Better matches.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SoulmateMatcher;
