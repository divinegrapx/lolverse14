
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { UserProfile, DadJoke, Post, GameMode } from '../../types';
import { generateDadJoke } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const DadJokeDuel: React.FC<Props> = ({ user, setUser }) => {
  const [jokes, setJokes] = useState<DadJoke[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Generate some rival jokes on mount
  const fetchRivalJoke = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const jokeText = await generateDadJoke();
      const rivalJoke: DadJoke = {
        id: `rival_${Date.now()}`,
        userId: 'rival_bot',
        username: 'PunnyPops',
        userAvatar: 'https://picsum.photos/seed/dad/100',
        joke: jokeText,
        groans: Math.floor(Math.random() * 50),
        timestamp: Date.now()
      };
      setJokes(prev => [rivalJoke, ...prev.slice(0, 9)]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initJokes = async () => {
      // Mock some initial data
      const initial = [
        { id: 'j1', userId: 'u1', username: 'MemeLord', userAvatar: 'https://picsum.photos/seed/j1/100', joke: "I'm reading a book on anti-gravity. It's impossible to put down!", groans: 12, timestamp: Date.now() - 100000 },
        { id: 'j2', userId: 'u2', username: 'ComedyDad', userAvatar: 'https://picsum.photos/seed/j2/100', joke: "Did you hear about the guy who invented the Lifesaver? They say he made a mint.", groans: 45, timestamp: Date.now() - 200000 }
      ];
      setJokes(initial);
      await fetchRivalJoke();
    };
    initJokes();
  }, [fetchRivalJoke]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    audio.playRimshot();
    const newJoke: DadJoke = {
      id: `user_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      joke: input,
      groans: 0,
      timestamp: Date.now()
    };
    
    setJokes(prev => [newJoke, ...prev]);
    setInput('');
    setUser(prev => ({ 
      ...prev, 
      exp: prev.exp + 30, 
      laughs: prev.laughs + 10,
      totalCaptions: prev.totalCaptions + 1 
    }));

    // Post to feed too
    const post: Post = {
      id: `post_joke_${Date.now()}`,
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      type: 'text',
      content: input,
      caption: "Dad Joke of the Day! 👴🔥",
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      gameMode: GameMode.DAD_JOKE_DUEL
    };
    setUser(prev => ({ ...prev, posts: [post, ...prev.posts] }));
  };

  const handleGroan = (jokeId: string) => {
    audio.playSadTrombone();
    setJokes(prev => prev.map(j => {
      if (j.id === jokeId) {
        return { ...j, groans: j.groans + 1 };
      }
      return j;
    }));
    setUser(prev => ({ ...prev, laughs: prev.laughs + 2, exp: prev.exp + 5 }));
  };

  const leaderboard = useMemo(() => {
    return [...jokes].sort((a, b) => b.groans - a.groans);
  }, [jokes]);

  if (loading) return (
    <div className="min-h-full flex flex-col items-center justify-center p-8 space-y-6">
      <div className="w-24 h-24 rounded-[2.5rem] bg-amber-500 flex items-center justify-center text-white text-5xl shadow-2xl animate-bounce">
        <i className="fa-solid fa-person-cane"></i>
      </div>
      <p className="text-amber-500 font-black uppercase tracking-widest animate-pulse">Polishing the Puns...</p>
    </div>
  );

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg border-2 border-white/20 animate-pop-squash">
            <i className="fa-solid fa-person-cane text-2xl"></i>
          </div>
          <div>
            <h2 className="text-2xl font-fun font-bold text-white leading-none uppercase">Dad Joke Duel</h2>
            <p className="text-[7px] font-black text-slate-500 uppercase tracking-widest mt-1">Groan for Glory</p>
          </div>
        </div>
        <button 
          onClick={() => { audio.playPop(); setShowLeaderboard(!showLeaderboard); }}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border ${showLeaderboard ? 'bg-amber-500 border-amber-400 text-white shadow-lg' : 'bg-slate-800 border-white/5 text-slate-500'}`}
        >
          <i className="fa-solid fa-crown"></i>
        </button>
      </div>

      {!showLeaderboard ? (
        <>
          <form onSubmit={handleSubmit} className="space-y-3 shrink-0">
             <textarea 
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Drop your cheesiest pun..."
               className="w-full bg-slate-900 border-2 border-slate-800 rounded-3xl p-5 text-sm text-white focus:border-amber-500 outline-none transition-all shadow-inner font-bold resize-none h-24"
             />
             <button 
               className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 py-4 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-amber-500/10 transition-all active:scale-95 flex items-center justify-center gap-2"
               disabled={!input.trim()}
             >
                <i className="fa-solid fa-bolt"></i>
                Submit Pun (+10L)
             </button>
          </form>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pr-1">
             <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Recent Dueling Jokes</h3>
                <button onClick={fetchRivalJoke} disabled={isRefreshing} className="text-sky-400 text-[10px] font-black uppercase tracking-widest hover:underline flex items-center gap-1">
                   <i className={`fa-solid fa-rotate ${isRefreshing ? 'animate-spin' : ''}`}></i> Summon Rival
                </button>
             </div>
             {jokes.map((j, i) => (
                <div key={j.id} className="bg-slate-800/40 border border-white/5 p-5 rounded-[2.5rem] space-y-4 animate-in slide-in-from-bottom-4 group hover:bg-slate-800 transition-all" style={{ animationDelay: `${i*50}ms` }}>
                   <div className="flex items-center gap-3">
                      <img src={j.userAvatar} className="w-10 h-10 rounded-xl object-cover border-2 border-slate-700" alt="" />
                      <div>
                         <h4 className="text-xs font-black text-white uppercase tracking-tight">@{j.username}</h4>
                         <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">Master Punner</p>
                      </div>
                   </div>
                   <p className="text-lg font-fun font-bold text-white italic leading-tight px-2">"{j.joke}"</p>
                   <div className="flex justify-end pt-2 border-t border-white/5">
                      <button 
                        onClick={() => handleGroan(j.id)}
                        className="flex items-center gap-2 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 rounded-xl transition-all active:scale-90 group/btn"
                      >
                         <i className="fa-solid fa-face-tired text-rose-500 transition-transform group-hover/btn:rotate-12"></i>
                         <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">GROAN</span>
                         <span className={`text-xs font-black text-white ${j.groans > 0 ? 'animate-score-pop' : ''}`}>{j.groans}</span>
                      </button>
                   </div>
                </div>
             ))}
          </div>
        </>
      ) : (
        <div className="flex-1 space-y-6 animate-in zoom-in-95 overflow-y-auto no-scrollbar">
           <div className="text-center py-4 bg-amber-500/10 border-2 border-dashed border-amber-500/30 rounded-[3rem]">
              <i className="fa-solid fa-crown text-4xl text-amber-500 mb-2 animate-bounce-subtle"></i>
              <h3 className="text-2xl font-fun font-bold text-white uppercase">King of Puns</h3>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">The Groaniest Legends</p>
           </div>

           <div className="space-y-3">
              {leaderboard.map((j, i) => (
                 <div key={j.id} className="bg-slate-900 border border-white/5 p-4 rounded-3xl flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                       <div className="w-8 font-black font-fun text-xl text-amber-500 text-center">#{i+1}</div>
                       <img src={j.userAvatar} className="w-10 h-10 rounded-xl object-cover border-2 border-slate-800" alt="" />
                       <div className="min-w-0">
                          <h4 className="text-xs font-black text-white uppercase truncate">@{j.username}</h4>
                          <p className="text-[8px] text-slate-500 italic truncate w-32">"{j.joke}"</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <div className="text-lg font-black text-rose-500">{j.groans}</div>
                       <div className="text-[7px] font-black text-slate-600 uppercase tracking-widest">Groans</div>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      <p className="text-center text-[8px] text-slate-600 font-bold uppercase tracking-widest px-10">
        Dad jokes are provided for maximum social friction. LOLVERSE takes no responsibility for lost friends due to terrible puns.
      </p>
    </div>
  );
};

export default DadJokeDuel;
