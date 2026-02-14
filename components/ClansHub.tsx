
import React, { useState } from 'react';
import { UserProfile, Clan } from '../types';
import { audio } from '../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const MOCK_CLANS: Clan[] = [
  { id: 'c1', name: 'Pineapple Sinners', tag: 'PINE', logo: '🍍', memberCount: 1240, totalLaughs: 850000, rank: 1 },
  { id: 'c2', name: 'Ohio Overlords', tag: 'OHIO', logo: '🌽', memberCount: 890, totalLaughs: 420000, rank: 2 },
  { id: 'c3', name: 'Rizzlers United', tag: 'RIZZ', logo: '😎', memberCount: 2100, totalLaughs: 310000, rank: 3 },
  { id: 'c4', name: 'The NPC Collective', tag: 'GANG', logo: '🍦', memberCount: 540, totalLaughs: 120000, rank: 4 }
];

const ClansHub: React.FC<Props> = ({ user, setUser }) => {
  const [joined, setJoined] = useState(user.clanId);

  const handleJoin = (clanId: string) => {
    audio.playWin();
    setJoined(clanId);
    setUser(prev => ({ ...prev, clanId, exp: prev.exp + 500 }));
    alert("You joined the clan! Welcome to the tribe. +500 XP");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32">
      <div className="text-center space-y-2">
         <h2 className="text-3xl font-fun font-bold text-white tracking-tighter uppercase">COMEDY <span className="text-sky-400">CLANS</span></h2>
         <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.5em]">Pick your tribe, win the war</p>
      </div>

      {joined ? (
        <div className="bg-slate-900 border-4 border-sky-400/50 p-8 rounded-[3rem] text-center space-y-6 relative overflow-hidden group shadow-[0_20px_50px_rgba(56,189,248,0.2)]">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-1000">
              <i className="fa-solid fa-shield-halved text-8xl text-sky-400"></i>
           </div>
           <div className="text-6xl mb-2">{MOCK_CLANS.find(c => c.id === joined)?.logo}</div>
           <h3 className="text-2xl font-fun font-bold text-white uppercase">{MOCK_CLANS.find(c => c.id === joined)?.name}</h3>
           <div className="grid grid-cols-3 gap-2">
              <ClanStat label="Rank" value={`#${MOCK_CLANS.find(c => c.id === joined)?.rank}`} />
              <ClanStat label="Members" value={`${MOCK_CLANS.find(c => c.id === joined)?.memberCount}`} />
              <ClanStat label="Laughs" value="1.2M" />
           </div>
           <button className="w-full bg-rose-600/20 text-rose-500 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-rose-500/30 hover:bg-rose-600 hover:text-white transition-all">Leave Clan</button>
        </div>
      ) : (
        <div className="bg-slate-800/40 p-6 rounded-[2.5rem] border border-white/5 text-center space-y-4">
           <i className="fa-solid fa-users-rays text-5xl text-sky-400 animate-bounce-subtle"></i>
           <p className="text-xs text-slate-300 font-bold uppercase tracking-widest leading-relaxed">
             You are a Ronin. Join a clan to earn multipliers and enter the weekly ROAST WARS.
           </p>
        </div>
      )}

      <div className="space-y-4">
         <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Top Tribes</h3>
         <div className="space-y-3">
            {MOCK_CLANS.map(clan => (
               <div key={clan.id} className="bg-slate-900 border border-white/5 p-5 rounded-[2.5rem] flex items-center justify-between group hover:bg-slate-800 transition-all">
                  <div className="flex items-center gap-5">
                     <div className="w-14 h-14 bg-slate-800 rounded-3xl flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 transition-transform">
                        {clan.logo}
                     </div>
                     <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
                           {clan.name}
                           <span className="text-[8px] bg-sky-500/20 text-sky-400 px-2 rounded-full">[{clan.tag}]</span>
                        </h4>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{clan.memberCount} jesters</p>
                     </div>
                  </div>
                  {!joined ? (
                    <button 
                      onClick={() => handleJoin(clan.id)}
                      className="bg-white text-slate-900 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg"
                    >
                       Join
                    </button>
                  ) : joined === clan.id ? (
                    <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest pr-4">Active</span>
                  ) : null}
               </div>
            ))}
         </div>
      </div>
    </div>
  );
};

const ClanStat: React.FC<{ label: string, value: string }> = ({ label, value }) => (
  <div className="bg-black/20 p-3 rounded-2xl border border-white/5">
     <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
     <p className="text-lg font-black text-white tracking-tighter">{value}</p>
  </div>
);

export default ClansHub;
