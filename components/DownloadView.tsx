
import React from 'react';
import { audio } from '../services/audio';

interface Props {
  installPrompt: any;
}

const DownloadView: React.FC<Props> = ({ installPrompt }) => {
  const handleInstall = async () => {
    if (!installPrompt) {
      alert("Ready to go! Tap your browser menu and select 'Add to Home Screen' or 'Install App' to finish.");
      return;
    }
    audio.playWin();
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    console.log(`User response to the install prompt: ${outcome}`);
  };

  return (
    <div className="p-6 space-y-8 pb-32 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center space-y-4">
        <div className="relative mx-auto w-24 h-24">
          <div className="absolute inset-0 chaos-gradient blur-2xl opacity-40 animate-pulse"></div>
          <div className="relative w-24 h-24 chaos-gradient rounded-[2.5rem] flex items-center justify-center text-white text-5xl shadow-2xl animate-bounce">
            <i className="fa-solid fa-cloud-arrow-down"></i>
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="text-4xl font-fun font-bold text-white tracking-tighter">Get the App</h2>
          <p className="text-[10px] text-sky-400 font-black uppercase tracking-[0.4em]">v1.0.4 Premium Edition</p>
        </div>
      </div>

      {/* Hero Install Action */}
      <button 
        onClick={handleInstall}
        className="w-full bg-white text-slate-900 p-8 rounded-[3rem] flex flex-col items-center gap-3 shadow-[0_20px_50px_rgba(56,189,248,0.3)] hover:scale-[1.02] active:scale-95 transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
        <div className="flex gap-6 mb-2 relative z-10">
          <i className="fa-brands fa-windows text-4xl text-sky-500"></i>
          <i className="fa-brands fa-apple text-4xl text-slate-400"></i>
          <i className="fa-brands fa-android text-4xl text-emerald-500"></i>
        </div>
        <span className="text-2xl font-black uppercase tracking-tighter relative z-10">Free Download</span>
        <div className="flex items-center gap-2 bg-slate-100 px-4 py-1.5 rounded-full relative z-10">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Safe & Verified</span>
          <i className="fa-solid fa-circle-check text-emerald-500 text-[10px]"></i>
        </div>
      </button>

      {/* Step-by-Step Hub */}
      <div className="space-y-6">
        <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] text-center">Select Your Platform</h3>
        
        <PlatformCard 
          icon="fa-brands fa-apple" 
          title="iOS / iPhone" 
          steps={["Open in Safari", "Tap 'Share' (Square icon)", "Select 'Add to Home Screen'"]} 
          color="bg-slate-800/80"
          accent="text-white"
        />

        <PlatformCard 
          icon="fa-brands fa-android" 
          title="Android / Samsung" 
          steps={["Open in Chrome", "Tap ⋮ Menu", "Select 'Install App'"]} 
          color="bg-emerald-500/10"
          accent="text-emerald-400"
        />

        <PlatformCard 
          icon="fa-desktop" 
          title="PC / Windows" 
          steps={["Open in Chrome/Edge", "Look for ⊕ in Address Bar", "Select 'Install'"]} 
          color="bg-sky-500/10"
          accent="text-sky-400"
        />
      </div>

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-[2.5rem] border border-white/5 text-center shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-sky-500/20 flex items-center justify-center text-sky-400 text-xl mx-auto mb-4">
          <i className="fa-solid fa-bolt"></i>
        </div>
        <p className="text-xs font-bold text-slate-200 uppercase tracking-widest mb-2">Why No App Store?</p>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          LOLVERSE uses **PWA Technology**. This means it is faster, lighter (only 2MB), and never needs updates—it refreshes itself every time you open it!
        </p>
      </div>
    </div>
  );
};

const PlatformCard: React.FC<{ icon: string; title: string; steps: string[]; color: string; accent: string }> = ({ icon, title, steps, color, accent }) => (
  <div className={`${color} p-6 rounded-[2rem] border border-white/5 space-y-4 hover:border-white/20 transition-all`}>
    <div className="flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl ${accent}`}>
        <i className={icon}></i>
      </div>
      <div>
        <h4 className="text-sm font-black text-white uppercase tracking-tight">{title}</h4>
        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Quick Setup</p>
      </div>
    </div>
    <div className="space-y-3 pl-2">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center gap-4 text-xs text-slate-300 group">
          <span className="w-6 h-6 rounded-lg bg-slate-900 border border-white/10 flex items-center justify-center text-[10px] font-black text-sky-400 shrink-0 group-hover:scale-110 transition-transform">{i+1}</span>
          <span className="font-medium">{step}</span>
        </div>
      ))}
    </div>
  </div>
);

export default DownloadView;
