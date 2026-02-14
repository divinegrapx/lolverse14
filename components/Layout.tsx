
import React, { useEffect, useState, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { UserProfile } from '../types';
import { audio } from '../services/audio';

interface LayoutProps {
  children: React.ReactNode;
  user: UserProfile;
  isOnline: boolean;
}

const CHAOS_EVENTS = [
  "🔥 @Rizzler just posted a 99% accuracy fact!",
  "💀 @MemeGod triggered an Atomic Meltdown in Overreact!",
  "✨ New Legendary badge unlocked by @ChaosQueen",
  "📻 DJ Gemini is live with a fresh brainrot remix!",
  "🍕 The Chaos Exchange just crashed! Buy the dip!",
  "🤖 AI Roast Bot is currently roasting 42 users simultaneously."
];

const Layout: React.FC<LayoutProps> = ({ children, user, isOnline }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const lastExpRef = useRef(user.exp);
  const [popups, setPopups] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('lolverse_theme') as 'dark' | 'light') || 'dark');
  const [showLiveMenu, setShowLiveMenu] = useState(false);

  // Fix: Calculate unreadCount from user notifications
  const unreadCount = user.notifications.filter(n => !n.read).length;

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-mode' : 'dark';
    localStorage.setItem('lolverse_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (user.exp > lastExpRef.current) {
      const diff = user.exp - lastExpRef.current;
      const id = Date.now();
      setPopups(prev => [...prev, { id, x: 150 + Math.random() * 100, y: 150 + Math.random() * 100, text: `+${diff} XP` }]);
      setTimeout(() => setPopups(prev => prev.filter(p => p.id !== id)), 1200);
    }
    lastExpRef.current = user.exp;
  }, [user.exp]);

  const toggleTheme = () => {
    audio.playFunnyPop();
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLiveAction = (path: string) => {
    audio.playTaDa();
    setShowLiveMenu(false);
    navigate(path);
  };

  return (
    <div className={`app-container w-full shadow-2xl flex flex-col relative h-full lg:h-[92vh] overflow-hidden transition-all duration-500 mx-auto ${theme === 'light' ? 'bg-slate-50' : 'bg-slate-950'}`}>
      
      {/* Global Chaos Ticker */}
      <div className="bg-black py-1 overflow-hidden whitespace-nowrap z-[100] border-b border-white/5">
        <div className="flex animate-marquee gap-12">
          {[...CHAOS_EVENTS, ...CHAOS_EVENTS].map((evt, i) => (
            <span key={i} className="text-[9px] font-black uppercase tracking-[0.2em] text-sky-400 italic">
              {evt}
            </span>
          ))}
        </div>
      </div>

      {popups.map(p => (
        <div key={p.id} className="xp-popup" style={{ left: p.x, top: p.y }}>{p.text}</div>
      ))}

      {/* Quick Live Menu Overlay */}
      {showLiveMenu && (
        <div className="absolute inset-0 z-[300] bg-black/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-slate-900 border-2 border-white/10 rounded-[3rem] p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="text-center space-y-2">
                 <div className="w-16 h-16 bg-rose-500/20 rounded-2xl mx-auto flex items-center justify-center text-rose-500 text-3xl animate-pulse">
                    <i className="fa-solid fa-tower-broadcast"></i>
                 </div>
                 <h3 className="text-2xl font-fun font-bold text-white uppercase tracking-tighter italic">Broadcasting Hub</h3>
                 <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Choose your neural frequency</p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                 <LiveOption icon="fa-camera" label="Real-Time Stream" color="text-rose-500" onClick={() => handleLiveAction('/games/golive')} />
                 <LiveOption icon="fa-microphone-lines" label="Live Radio DJ" color="text-sky-400" onClick={() => handleLiveAction('/radio')} />
                 <LiveOption icon="fa-video" label="Brainrot NPC Simulation" color="text-emerald-500" onClick={() => handleLiveAction('/games/brainrotlive')} />
                 <LiveOption icon="fa-clapperboard" label="Viral Video Lab" color="text-sky-300" onClick={() => handleLiveAction('/video-lab')} />
              </div>
              <button 
                onClick={() => setShowLiveMenu(false)}
                className="w-full py-4 text-slate-500 font-black uppercase text-[10px] tracking-widest hover:text-white"
              >
                Maybe later
              </button>
           </div>
        </div>
      )}

      <header className="p-4 flex items-center justify-between glass-card border-b border-white/5 sticky top-0 z-50">
        <div className="flex items-center gap-3 group cursor-pointer" onClick={() => { audio.playPop(); navigate('/'); }}>
          <div className="w-12 h-12 rounded-2xl chaos-gradient flex items-center justify-center text-white text-xl shadow-[0_0_20px_rgba(244,114,182,0.4)] rotate-3 group-hover:rotate-12 group-hover:scale-110 transition-all border-2 border-white/20 animate-pop-squash">
            <i className="fa-solid fa-face-grin-squint"></i>
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold font-fun tracking-tighter leading-none text-white">
              LOL<span className="text-sky-400">VERSE</span>
            </h1>
            <div className="flex items-center gap-2 mt-1">
               <button 
                 onClick={(e) => { e.stopPropagation(); audio.playLaser(); setShowLiveMenu(true); }}
                 className="bg-rose-600/20 border border-rose-500/40 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 hover:bg-rose-600 transition-all group/live active:scale-90"
               >
                 <div className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-heartbeat shadow-[0_0_8px_#f43f5e] group-hover/live:bg-white"></div>
                 <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest group-hover/live:text-white">GO LIVE</span>
               </button>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <NavLink to="/notifications" className="relative group">
            <button className={`w-9 h-9 rounded-xl glass-card flex items-center justify-center text-sky-400 hover:scale-110 active:scale-90 transition-all shadow-lg border border-white/10 ${unreadCount > 0 ? 'animate-wiggle' : ''}`}>
              <i className="fa-solid fa-bell text-base"></i>
            </button>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 rounded-full border-2 border-slate-950 text-[7px] font-black text-white flex items-center justify-center animate-pop-squash shadow-lg">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </NavLink>

          <button onClick={toggleTheme} className="w-9 h-9 rounded-xl glass-card flex items-center justify-center text-yellow-400 hover:scale-110 active:scale-90 transition-all shadow-lg border border-white/10">
            <i className={`fa-solid ${theme === 'light' ? 'fa-moon' : 'fa-sun'} text-base`}></i>
          </button>
          
          <NavLink to="/profile" className="relative group ml-1 active:scale-90 transition-transform">
            <img 
              src={user.avatar} 
              alt="Profile" 
              className="w-9 h-9 rounded-xl border-2 border-slate-700 object-cover group-hover:border-sky-400 transition-all relative z-10"
            />
          </NavLink>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto no-scrollbar relative">
        {children}
      </main>

      <nav className="glass-card border-t border-white/5 px-6 py-5 flex justify-between items-center z-50 rounded-t-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
        <NavTab to="/" icon="fa-house-chimney" label="Home" />
        <NavTab to="/stream" icon="fa-clapperboard" label="Stream" />
        
        <div className="relative">
          <NavLink 
            to="/games" 
            onClick={() => audio.playPop()}
            className={({ isActive }) => 
              `w-16 h-16 rounded-3xl flex flex-col items-center justify-center text-white shadow-[0_0_30px_rgba(244,114,182,0.4)] -mt-14 border-4 border-slate-950 transition-all active:scale-90 ${isActive ? 'bg-sky-500 scale-110 shadow-[0_0_40px_rgba(56,189,248,0.5)]' : 'chaos-gradient hover:scale-105'}`
            }
          >
            <i className="fa-solid fa-gamepad text-2xl animate-bounce-subtle"></i>
            <span className="text-[7px] font-black uppercase mt-1 tracking-widest">Play</span>
          </NavLink>
          <div className="absolute inset-0 -mt-14 w-16 h-16 rounded-3xl bg-white/20 animate-ping pointer-events-none opacity-20"></div>
        </div>

        <NavTab to="/marketplace" icon="fa-shop" label="Shop" />
        <NavTab to="/profile" icon="fa-user-ninja" label="Me" />
      </nav>
    </div>
  );
};

const LiveOption: React.FC<{ icon: string; label: string; color: string; onClick: () => void }> = ({ icon, label, color, onClick }) => (
  <button 
    onClick={onClick}
    className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4 transition-all hover:bg-white/10 hover:border-white/20 group active:scale-95 hover:translate-x-1"
  >
     <div className={`w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-xl ${color} shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3`}>
        <i className={`fa-solid ${icon}`}></i>
     </div>
     <span className="text-sm font-black text-white uppercase tracking-tight">{label}</span>
     <i className="fa-solid fa-chevron-right ml-auto text-slate-600 transition-transform group-hover:translate-x-1"></i>
  </button>
);

const NavTab: React.FC<{ to: string; icon: string; label: string }> = ({ to, icon, label }) => (
  <NavLink 
    to={to} 
    onClick={() => audio.playPop()}
    className={({ isActive }) => 
      `flex flex-col items-center gap-1 transition-all group active:scale-125 ${isActive ? 'text-sky-400 scale-110' : 'text-slate-500 hover:text-slate-300'}`
    }
  >
    <i className={`fa-solid ${icon} text-xl group-hover:scale-110 transition-transform`}></i>
    <span className="text-[7px] font-black uppercase tracking-widest">{label}</span>
  </NavLink>
);

export default Layout;
