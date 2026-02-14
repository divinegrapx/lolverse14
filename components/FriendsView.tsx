
import React, { useState, useMemo, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { UserProfile, FriendRequest } from '../types';
import { audio } from '../services/audio';
import { searchUsers } from '../services/gemini';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const MOCK_FRIENDS = [
  { id: 'f1', username: 'MemeLord_99', avatar: 'https://picsum.photos/seed/ml99/100', level: 12, rank: 'Chaos Captain', laughs: 2540, wins: 68, accuracy: 92, status: 'Online' },
  { id: 'f2', username: 'GigglyWiggly', avatar: 'https://picsum.photos/seed/gw/100', level: 8, rank: 'Satire Sergeant', laughs: 980, wins: 15, accuracy: 75, status: 'Mewing' },
  { id: 'f3', username: 'IronyExpert', avatar: 'https://picsum.photos/seed/ie/100', level: 25, rank: 'Legend of Laughter', laughs: 4800, wins: 112, accuracy: 95, status: 'Streaming' },
  { id: 'f4', username: 'PunMaster', avatar: 'https://picsum.photos/seed/pm/100', level: 15, rank: 'Humor Hero', laughs: 2100, wins: 45, accuracy: 88, status: 'Offline' },
];

type LeaderboardMetric = 'laughs' | 'wins' | 'accuracy';

const FriendsView: React.FC<Props> = ({ user, setUser }) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'leaderboard'>('friends');
  const [metric, setMetric] = useState<LeaderboardMetric>('laughs');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  const leaderboardData = useMemo(() => {
    const combined = [
      ...MOCK_FRIENDS.map(f => ({ ...f, isMe: false })),
      { 
        id: user.id, 
        username: user.username, 
        avatar: user.avatar, 
        level: user.level, 
        rank: user.rankTitle, 
        laughs: user.laughs, 
        wins: user.wins, 
        accuracy: user.accuracy,
        isMe: true 
      }
    ];
    
    return combined.sort((a, b) => (b[metric] as number) - (a[metric] as number));
  }, [user, metric]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    audio.playLaser();
    try {
      const results = await searchUsers(searchQuery);
      setSearchResults(results);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSearching(false);
    }
  };

  const sendFriendRequest = (username: string) => {
    audio.playWin();
    setSentRequests(prev => new Set(prev).add(username));
    setUser(prev => ({ ...prev, exp: prev.exp + 10 }));
  };

  const handleAccept = (reqId: string) => {
    audio.playWin();
    setUser(prev => ({
      ...prev,
      friendRequests: prev.friendRequests.filter(r => r.id !== reqId),
      followers: prev.followers + 1,
      exp: prev.exp + 50
    }));
  };

  const handleDecline = (reqId: string) => {
    audio.playBuzz();
    setUser(prev => ({
      ...prev,
      friendRequests: prev.friendRequests.filter(r => r.id !== reqId)
    }));
  };

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center py-4 space-y-1">
        <h2 className="text-3xl font-fun font-bold text-white tracking-tighter uppercase">THE <span className="text-sky-400">CREW</span></h2>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.5em]">Jesters, Rivals & Soulmates</p>
      </div>

      <div className="flex bg-slate-800/50 p-1.5 rounded-[2rem] border border-white/5 shadow-inner">
        <TabButton active={activeTab === 'friends'} label="Friends" onClick={() => setActiveTab('friends')} />
        <TabButton active={activeTab === 'leaderboard'} label="Hall of Fame" onClick={() => setActiveTab('leaderboard')} />
        <TabButton active={activeTab === 'requests'} label="Alerts" onClick={() => setActiveTab('requests')} hasBadge={user.friendRequests.length > 0} />
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pr-1">
        {activeTab === 'friends' && (
          <div className="space-y-6 animate-in slide-in-from-top-4 duration-500">
            {/* Soulmate CTA Card */}
            <NavLink 
              to="/games/soulmate"
              className="block relative group overflow-hidden bg-gradient-to-br from-pink-500/20 to-purple-600/20 border-2 border-pink-500/30 p-6 rounded-[2.5rem] shadow-xl transition-all hover:scale-[1.02] active:scale-95"
            >
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-1000">
                 <i className="fa-solid fa-heart-pulse text-7xl text-pink-500"></i>
               </div>
               <div className="flex items-center gap-4 relative z-10">
                 <div className="w-14 h-14 bg-pink-500 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg animate-pulse-glow">
                   <i className="fa-solid fa-magnifying-glass-plus"></i>
                 </div>
                 <div>
                   <h4 className="text-sm font-black text-white uppercase tracking-tight">Matching Game</h4>
                   <p className="text-[10px] text-pink-300 font-bold uppercase tracking-widest">Find users with same DNA</p>
                 </div>
                 <i className="fa-solid fa-chevron-right ml-auto text-pink-400/50 group-hover:translate-x-1 transition-transform"></i>
               </div>
            </NavLink>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative group">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search global jesters..." 
                className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-sm text-white focus:outline-none focus:border-sky-500 transition-all font-bold placeholder:opacity-40 shadow-inner"
              />
              <i className="fa-solid fa-magnifying-glass absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-sky-400 transition-colors"></i>
              {isSearching && <i className="fa-solid fa-spinner fa-spin absolute right-5 top-1/2 -translate-y-1/2 text-sky-400"></i>}
            </form>

            {/* Results */}
            {searchResults.length > 0 && (
              <div className="space-y-3 animate-in fade-in zoom-in-95">
                <div className="flex justify-between items-center px-2">
                  <h3 className="text-[9px] font-black text-sky-400 uppercase tracking-widest">Discovery Results</h3>
                  <button onClick={() => setSearchResults([])} className="text-[8px] font-black text-slate-600 uppercase hover:text-white">Clear</button>
                </div>
                {searchResults.map((res, i) => (
                  <div key={i} className="bg-sky-500/10 border border-sky-500/20 p-4 rounded-[2rem] flex items-center justify-between group hover:bg-sky-500/20 transition-all">
                    <div className="flex items-center gap-4">
                      <img src={res.avatar} className="w-12 h-12 rounded-2xl object-cover border-2 border-sky-400/30" alt="" />
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">@{res.username}</h4>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{res.rank} • Lvl {res.level}</p>
                      </div>
                    </div>
                    {sentRequests.has(res.username) ? (
                      <div className="text-emerald-400 text-xs font-black uppercase tracking-widest pr-2 animate-bounce">
                        Sent <i className="fa-solid fa-check ml-1"></i>
                      </div>
                    ) : (
                      <button 
                        onClick={() => sendFriendRequest(res.username)}
                        className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white hover:scale-110 active:scale-90 transition-all shadow-lg"
                      >
                        <i className="fa-solid fa-user-plus"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Friends List */}
            <div className="space-y-4">
              <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] px-2">Your Following ({MOCK_FRIENDS.length})</h3>
              <div className="space-y-3">
                {MOCK_FRIENDS.map(friend => (
                  <div key={friend.id} className="bg-slate-800/40 p-5 rounded-[2.5rem] border border-white/5 flex items-center justify-between group hover:bg-slate-800 transition-all hover:border-white/10 active:scale-[0.98]">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <img src={friend.avatar} className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-700" alt={friend.username} />
                        <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-800 ${friend.status === 'Offline' ? 'bg-slate-500' : 'bg-emerald-500 animate-pulse'}`}></div>
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight">@{friend.username}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                           <span className="text-[8px] font-black text-sky-400 uppercase tracking-widest bg-sky-400/10 px-2 py-0.5 rounded shadow-sm">Lvl {friend.level}</span>
                           <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">{friend.status}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={() => audio.playPop()} className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-slate-500 hover:text-white transition-colors border border-white/5">
                         <i className="fa-solid fa-message text-xs"></i>
                       </button>
                       <button onClick={() => audio.playPop()} className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-slate-500 hover:text-sky-400 transition-colors border border-white/5">
                         <i className="fa-solid fa-swords text-xs"></i>
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex bg-slate-900/50 p-1.5 rounded-full border border-white/5 w-fit mx-auto shadow-inner">
              {(['laughs', 'wins', 'accuracy'] as LeaderboardMetric[]).map((m) => (
                <button
                  key={m}
                  onClick={() => { audio.playPop(); setMetric(m); }}
                  className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${metric === m ? 'bg-white/10 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {leaderboardData.map((player, index) => {
                const rankColor = index === 0 ? 'text-yellow-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-orange-400' : 'text-slate-500';
                return (
                  <div 
                    key={player.id} 
                    className={`p-5 rounded-[2.5rem] border transition-all flex items-center justify-between group ${player.isMe ? 'bg-sky-500/10 border-sky-400/30' : 'bg-slate-800/40 border-white/5 hover:bg-slate-800'}`}
                  >
                    <div className="flex items-center gap-5">
                      <div className={`w-10 font-black font-fun text-2xl text-center ${rankColor} drop-shadow-md`}>
                        #{index + 1}
                      </div>
                      <img src={player.avatar} className={`w-12 h-12 rounded-2xl object-cover border-2 ${player.isMe ? 'border-sky-400 animate-pulse' : 'border-slate-700'}`} alt={player.username} />
                      <div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tight flex items-center gap-2">
                          @{player.username}
                          {player.isMe && <span className="bg-sky-500 text-[7px] px-2 py-0.5 rounded font-black">YOU</span>}
                        </h4>
                        <p className="text-[8px] font-bold text-slate-500 uppercase tracking-[0.2em]">{player.rank}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-black text-white font-fun">
                        {metric === 'accuracy' ? `${player[metric]}%` : player[metric].toLocaleString()}
                      </div>
                      <div className="text-[7px] font-black text-slate-600 uppercase tracking-widest">{metric}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-500 h-full">
            {user.friendRequests.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center py-20 space-y-6 opacity-30">
                <div className="relative">
                  <i className="fa-solid fa-envelope-open-text text-8xl text-slate-700"></i>
                  <div className="absolute top-0 right-0 w-6 h-6 bg-slate-800 rounded-full flex items-center justify-center border-2 border-slate-900">
                    <span className="text-[8px] font-black">0</span>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-500 uppercase tracking-[0.4em] text-center">Inbox is Empty</p>
              </div>
            ) : (
              <div className="space-y-4">
                 <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] px-2">Incoming Transmission ({user.friendRequests.length})</h3>
                 {user.friendRequests.map(req => (
                    <div key={req.id} className="bg-slate-900 border-2 border-sky-400/20 p-6 rounded-[2.5rem] space-y-6 shadow-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                         <i className="fa-solid fa-satellite-dish text-6xl text-sky-400"></i>
                      </div>
                      <div className="flex items-center gap-4 relative z-10">
                        <img src={req.fromAvatar} className="w-16 h-16 rounded-[2rem] object-cover border-4 border-slate-800 shadow-xl" alt={req.fromUsername} />
                        <div className="flex-1">
                          <h4 className="text-lg font-black text-white uppercase tracking-tight">@{req.fromUsername}</h4>
                          <p className="text-[10px] text-sky-400 font-bold uppercase tracking-widest animate-pulse">Requesting Connection</p>
                        </div>
                      </div>
                      <div className="flex gap-3 relative z-10">
                        <button 
                          onClick={() => handleAccept(req.id)}
                          className="flex-1 bg-sky-500 hover:bg-sky-400 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-lg transition-all active:scale-95"
                        >
                          Accept
                        </button>
                        <button 
                          onClick={() => handleDecline(req.id)}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all active:scale-95 border border-white/5"
                        >
                          Nah
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Suggested rivals footer */}
      {activeTab !== 'leaderboard' && (
        <div className="pt-6 border-t border-white/5 space-y-4 shrink-0">
           <div className="bg-slate-900/60 p-6 rounded-[2.5rem] border-2 border-dashed border-slate-800 text-center space-y-4 hover:border-slate-700 transition-colors">
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed italic px-4">"Finding your humor tribe is 50% algorithm, 50% pure chaos. Start matching today!"</p>
              <button className="bg-white text-slate-900 px-10 py-3 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all hover:bg-sky-50">
                Sync Real Friends
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; label: string; onClick: () => void; hasBadge?: boolean }> = ({ active, label, onClick, hasBadge }) => (
  <button 
    onClick={() => { audio.playPop(); onClick(); }}
    className={`flex-1 py-3.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all relative ${active ? 'bg-sky-500 text-white shadow-xl scale-105 z-10' : 'text-slate-500 hover:text-slate-300'}`}
  >
    {label}
    {hasBadge && (
      <span className="absolute top-2 right-4 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-900 animate-ping"></span>
    )}
  </button>
);

export default FriendsView;
