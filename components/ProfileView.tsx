
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, Achievement, Mission, ProfileTheme, Badge } from '../types';
import { audio } from '../services/audio';
import { BADGES } from '../App';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const THEME_OPTIONS: { id: ProfileTheme; label: string; bg: string; accent: string; bar: string }[] = [
  { id: 'midnight', label: 'Midnight', bg: 'from-slate-900 via-slate-950 to-sky-950', accent: 'text-sky-400', bar: 'bg-sky-400' },
  { id: 'rose', label: 'Neon Rose', bg: 'from-slate-900 via-slate-950 to-rose-950', accent: 'text-rose-400', bar: 'bg-rose-400' },
  { id: 'emerald', label: 'Emerald City', bg: 'from-slate-900 via-slate-950 to-emerald-950', accent: 'text-emerald-400', bar: 'bg-emerald-400' },
  { id: 'gold', label: 'Golden Jester', bg: 'from-slate-900 via-slate-950 to-amber-950', accent: 'text-amber-400', bar: 'bg-amber-400' },
  { id: 'violet', label: 'Cyber Violet', bg: 'from-slate-900 via-slate-950 to-violet-950', accent: 'text-violet-400', bar: 'bg-violet-400' },
  { id: 'acid', label: 'Acid Leak', bg: 'from-slate-900 via-slate-950 to-lime-950', accent: 'text-lime-400', bar: 'bg-lime-400' },
  { id: 'vaporwave', label: 'Vaporwave', bg: 'from-fuchsia-900 via-indigo-950 to-cyan-900', accent: 'text-cyan-300', bar: 'bg-fuchsia-400' },
];

const ProfileView: React.FC<Props> = ({ user, setUser }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'trophies' | 'customize'>('stats');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: user.username, bio: user.bio });
  const [showConfetti, setShowConfetti] = useState(false);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const currentTheme = THEME_OPTIONS.find(t => t.id === user.profileTheme) || THEME_OPTIONS[0];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    audio.playPop();
    const reader = new FileReader();
    reader.onload = () => {
      setUser(prev => ({ ...prev, avatar: reader.result as string, exp: prev.exp + 50 }));
      audio.playTaDa();
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    audio.playWin();
    setUser(prev => ({ ...prev, username: editForm.username, bio: editForm.bio }));
    setIsEditing(false);
  };

  const userBadges = BADGES.filter(b => user.badges.includes(b.id));

  return (
    <div className={`p-0 pb-24 animate-in fade-in duration-500 max-w-lg mx-auto relative transition-colors duration-1000 bg-gradient-to-b ${currentTheme.bg} min-h-full h-full overflow-y-auto no-scrollbar`}>
      
      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="w-full bg-slate-900 border-2 border-white/10 rounded-[3rem] p-8 space-y-6 shadow-2xl animate-in zoom-in-95">
              <div className="text-center space-y-2">
                 <h3 className="text-2xl font-fun font-bold text-white italic uppercase tracking-tighter">Modify Jester Identity</h3>
              </div>
              <div className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-sky-400 uppercase tracking-widest ml-4">Funny Username</label>
                    <input 
                      value={editForm.username}
                      onChange={e => setEditForm(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-6 py-4 text-white font-bold focus:border-sky-400 outline-none"
                    />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-sky-400 uppercase tracking-widest ml-4">Chaos Bio</label>
                    <textarea 
                      value={editForm.bio}
                      onChange={e => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                      className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-6 py-4 text-white font-medium focus:border-sky-400 outline-none min-h-[100px]"
                    />
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                 <button onClick={handleSaveProfile} className="bg-sky-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest juicy-btn">Save</button>
                 <button onClick={() => setIsEditing(false)} className="bg-slate-800 text-slate-400 py-4 rounded-2xl font-black uppercase tracking-widest juicy-btn border border-white/5">Cancel</button>
              </div>
           </div>
        </div>
      )}

      {/* Header Profile Section */}
      <div className="relative mb-16 pt-8">
        <div className="flex flex-col items-center">
          <div className="relative group">
            {/* Visual Aura Glow */}
            <div className={`absolute -inset-4 rounded-full blur-2xl transition-all duration-1000 ${user.winStreak >= 3 ? 'chaos-gradient opacity-60 animate-pulse' : 'bg-white/5 opacity-20'}`}></div>
            
            <div className="relative w-40 h-40 rounded-[3rem] border-4 border-slate-900 shadow-2xl bg-slate-800 overflow-hidden group-hover:scale-105 transition-transform duration-500">
               <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
               <div onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                  <i className="fa-solid fa-camera text-white text-2xl"></i>
               </div>
            </div>
            
            <div className="absolute -bottom-4 right-0 bg-sky-500 text-white w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-xl border-4 border-slate-950 animate-pop-squash">
              <i className="fa-solid fa-bolt"></i>
            </div>
          </div>
          
          <div className="mt-8 text-center px-6">
            <h2 className="text-3xl font-black text-white uppercase tracking-tighter group cursor-pointer flex items-center justify-center gap-2" onClick={() => setIsEditing(true)}>
               @{user.username}
               <i className="fa-solid fa-pen text-xs opacity-30 hover:opacity-100 transition-opacity"></i>
            </h2>
            <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${currentTheme.accent} mt-1 mb-4`}>{user.rankTitle} • LVL {user.level}</p>
            <p className="text-xs text-slate-400 leading-relaxed italic max-w-[280px] mx-auto">"{user.bio}"</p>
          </div>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-4 gap-2 px-4 mb-8">
         <StatBox label="Laughs" val={user.laughs} icon="fa-face-laugh-beam" color="text-yellow-400" />
         <StatBox label="Wins" val={user.wins} icon="fa-trophy" color="text-sky-400" />
         <StatBox label="Streak" val={user.participationStreak} icon="fa-fire" color="text-orange-500" />
         <StatBox label="IQ" val={user.accuracy} unit="%" icon="fa-brain" color="text-purple-400" />
      </div>

      {/* Tab Navigation */}
      <div className="px-4">
        <div className="flex bg-black/40 backdrop-blur-md p-1.5 rounded-[2rem] border border-white/5 mb-6">
          <TabBtn active={activeTab === 'stats'} label="Humor DNA" icon="fa-dna" onClick={() => setActiveTab('stats')} />
          <TabBtn active={activeTab === 'trophies'} label="Badges" icon="fa-medal" onClick={() => setActiveTab('trophies')} />
          <TabBtn active={activeTab === 'customize'} label="Themes" icon="fa-palette" onClick={() => setActiveTab('customize')} />
        </div>

        <div className="animate-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'stats' && (
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 space-y-6 shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                  <i className="fa-solid fa-dna text-9xl"></i>
               </div>
               <DNABar label="Wit" val={Math.min(100, 40 + user.totalCaptions)} color="bg-sky-400" />
               <DNABar label="Chaos" val={Math.min(100, 20 + user.totalRemixes * 10)} color="bg-rose-500" />
               <DNABar label="Drama" val={Math.min(100, 10 + user.totalMeltdowns * 5)} color="bg-amber-400" />
               <DNABar label="Logic" val={user.accuracy} color="bg-emerald-400" />
               
               <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest text-center mt-6">Play more games to evolve your Humor DNA</p>
            </div>
          )}

          {activeTab === 'trophies' && (
            <div className="grid grid-cols-1 gap-3">
               {userBadges.length > 0 ? userBadges.map(badge => (
                  <div key={badge.id} className="bg-slate-900 border-2 border-white/5 p-5 rounded-[2rem] flex items-center gap-5 hover:border-sky-400/50 transition-all relative overflow-hidden group">
                     <div className="absolute inset-0 shimmer-holo opacity-0 group-hover:opacity-20 pointer-events-none"></div>
                     <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl ${badge.color} shadow-lg animate-bounce-subtle`}>
                        <i className={`fa-solid ${badge.icon}`}></i>
                     </div>
                     <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">{badge.title}</h4>
                        <p className="text-[10px] text-slate-500 font-medium leading-tight">{badge.description}</p>
                     </div>
                  </div>
               )) : (
                 <div className="py-12 text-center opacity-40 italic text-slate-500">
                    No badges earned yet. Go cause some chaos!
                 </div>
               )}
            </div>
          )}

          {activeTab === 'customize' && (
            <div className="grid grid-cols-2 gap-3">
               {THEME_OPTIONS.map(opt => (
                  <button 
                    key={opt.id}
                    onClick={() => { audio.playPop(); setUser(prev => ({ ...prev, profileTheme: opt.id })); }}
                    className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all active:scale-95 ${user.profileTheme === opt.id ? 'border-white bg-white/10 shadow-xl' : 'border-white/5 bg-slate-950 opacity-60'}`}
                  >
                     <div className={`w-full h-8 rounded-lg bg-gradient-to-r ${opt.bg} border border-white/10`}></div>
                     <span className="text-[9px] font-black uppercase text-white tracking-widest">{opt.label}</span>
                  </button>
               ))}
            </div>
          )}
        </div>
      </div>

      <input type="file" ref={avatarInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
    </div>
  );
};

const StatBox: React.FC<{ label: string, val: number, icon: string, color: string, unit?: string }> = ({ label, val, icon, color, unit }) => (
  <div className="bg-white/5 border border-white/5 p-3 rounded-2xl flex flex-col items-center gap-1 group active:scale-90 transition-all">
     <i className={`fa-solid ${icon} ${color} text-xs group-hover:animate-bounce`}></i>
     <span className="text-sm font-black text-white group-hover:animate-score-pop">{val}{unit}</span>
     <span className="text-[6px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
  </div>
);

const TabBtn: React.FC<{ active: boolean, label: string, icon: string, onClick: () => void }> = ({ active, label, icon, onClick }) => (
  <button onClick={onClick} className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-[1.5rem] transition-all ${active ? 'bg-white text-slate-900 shadow-xl scale-105 z-10' : 'text-slate-500 hover:text-slate-300'}`}>
     <i className={`fa-solid ${icon} text-xs`}></i>
     <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

const DNABar: React.FC<{ label: string, val: number, color: string }> = ({ label, val, color }) => (
  <div className="space-y-1.5">
     <div className="flex justify-between items-center px-1">
        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label} Resonance</span>
        <span className="text-xs font-black text-white">{val}%</span>
     </div>
     <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5 relative p-0.5">
        <div 
          style={{ width: `${val}%` }} 
          className={`h-full ${color} rounded-full transition-all duration-1000 vibe-juice animate-liquid-pulse`}
        ></div>
     </div>
  </div>
);

export default ProfileView;
