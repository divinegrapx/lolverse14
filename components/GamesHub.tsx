
import React, { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { audio } from '../services/audio';

type Category = 'ALL' | 'AI CHAOS' | 'SOCIAL' | 'PHYSICAL' | 'CHALLENGE';

const GAME_MODES = [
  { id: 'rizz', title: 'Rizz Appraisal', icon: 'fa-bolt-lightning', path: '/games/rizz', color: 'from-sky-400 to-indigo-600', size: 'large', desc: 'Score your charisma', trending: true, category: 'SOCIAL' },
  { id: 'horoscope', title: 'Chaos Horoscopes', icon: 'fa-moon-stars', path: '/games/horoscope', color: 'from-purple-500 to-indigo-900', size: 'medium', desc: 'Daily Brainrot Future', category: 'AI CHAOS' },
  { id: 'headline', title: 'Headline Chaos', icon: 'fa-newspaper', path: '/games/headline', color: 'from-orange-500 to-rose-700', size: 'medium', desc: 'Clickbait Crimes', category: 'CHALLENGE' },
  { id: 'caption', title: 'Caption Chaos', icon: 'fa-wand-magic-sparkles', path: '/games/caption', color: 'from-purple-600 to-indigo-700', size: 'medium', desc: 'Meme Maker', trending: true, category: 'AI CHAOS' },
  { id: 'soulmate', title: 'Soulmate Matcher', icon: 'fa-heart-circle-bolt', path: '/games/soulmate', color: 'from-pink-500 to-rose-700', size: 'medium', desc: 'Find your twin', category: 'SOCIAL' },
  { id: 'dadjoke', title: 'Dad Joke Duel', icon: 'fa-person-cane', path: '/games/dadjoke', color: 'from-amber-500 to-orange-700', size: 'medium', desc: 'Pun Wars', category: 'SOCIAL' },
  { id: 'exchange', title: 'Chaos Exchange', icon: 'fa-chart-line', path: '/games/exchange', color: 'from-emerald-600 to-slate-900', size: 'medium', desc: 'Trade humor stocks', category: 'CHALLENGE' },
  { id: 'kringe', title: 'Kringe Council', icon: 'fa-gavel', path: '/games/kringe', color: 'from-purple-600 to-indigo-800', size: 'medium', desc: 'Judge trauma', category: 'SOCIAL' },
  { id: 'npc', title: 'Brainrot Live', icon: 'fa-video', path: '/games/brainrotlive', color: 'from-rose-500 to-pink-700', size: 'medium', desc: 'Gift the NPC', category: 'AI CHAOS' },
  { id: 'steps', title: 'Chaos Steps', icon: 'fa-shoe-prints', path: '/games/steps', color: 'from-emerald-500 to-teal-700', size: 'small', desc: 'Walk for L', category: 'PHYSICAL' },
  { id: 'wellness', title: 'Jester Wellness', icon: 'fa-heart-pulse', path: '/games/wellness', color: 'from-sky-400 to-blue-600', size: 'small', desc: 'Health Scan', category: 'PHYSICAL' },
  { id: 'vibe', title: 'Vibe Check', icon: 'fa-id-card', path: '/games/vibecheck', color: 'from-sky-400 to-indigo-600', size: 'small', desc: 'Scan aura', category: 'AI CHAOS' },
  { id: 'kitchen', title: 'Cursed Kitchen', icon: 'fa-utensils', path: '/games/kitchen', color: 'from-emerald-400 to-teal-700', size: 'small', desc: 'Culinary Crimes', category: 'AI CHAOS' },
  { id: 'aura', title: 'Aura Narrator', icon: 'fa-microphone-lines', path: '/games/aura', color: 'from-sky-500 to-blue-800', size: 'small', desc: 'Docu-roasts', category: 'AI CHAOS' },
  { id: 'brainrot', title: 'Brain Rot', icon: 'fa-brain', path: '/games/brainrot', color: 'from-pink-500 to-rose-600', size: 'small', desc: 'Gen Alpha', category: 'AI CHAOS' },
  { id: 'arena', title: 'Comedy Arena', icon: 'fa-swords', path: '/games/arena', color: 'from-orange-500 to-red-600', size: 'small', desc: '1v1 Roasts', category: 'CHALLENGE' },
  { id: 'cartoon', title: 'Cartoon Me', icon: 'fa-face-laugh-wink', path: '/games/cartoon', color: 'from-amber-400 to-orange-500', size: 'small', desc: 'Animate self', category: 'AI CHAOS' },
  { id: 'hottakes', title: 'Hot Takes', icon: 'fa-fire', path: '/hot-takes', color: 'from-orange-600 to-amber-500', size: 'small', desc: 'Spicy takes', category: 'SOCIAL' },
  { id: 'blurit', title: 'Blur It', icon: 'fa-eye-slash', path: '/blur-it', color: 'from-sky-600 to-blue-700', size: 'small', desc: 'Guess object', category: 'CHALLENGE' },
  { id: 'wrong', title: 'Wrong Answers', icon: 'fa-comment-slash', path: '/wrong-answers', color: 'from-emerald-500 to-teal-600', size: 'small', desc: 'Liars club', category: 'SOCIAL' },
  { id: 'relatable', title: 'Relatable AF', icon: 'fa-heart-pulse', path: '/relatable', color: 'from-indigo-500 to-purple-600', size: 'small', desc: 'Me irl', category: 'SOCIAL' },
  { id: 'facts', title: 'True or Trash', icon: 'fa-skull', path: '/fake-facts', color: 'from-emerald-600 to-emerald-800', size: 'small', desc: 'Fact check', category: 'SOCIAL' },
  { id: 'overreact', title: 'Overreact', icon: 'fa-face-angry', path: '/overreact', color: 'from-rose-500 to-red-700', size: 'small', desc: 'Drama meter', category: 'SOCIAL' },
  { id: 'roulette', title: 'Roulette', icon: 'fa-shuffle', path: '/roulette', color: 'from-cyan-500 to-blue-600', size: 'small', desc: 'Remix chaos', category: 'AI CHAOS' },
  { id: 'sound', title: 'Soundboard', icon: 'fa-drum', path: '/soundboard', color: 'from-yellow-400 to-orange-500', size: 'small', desc: 'Fart button+', category: 'CHALLENGE' },
  { id: 'trial', title: 'Tribunal', icon: 'fa-gavel', path: '/games/trial', color: 'from-slate-600 to-slate-800', size: 'small', desc: 'Social crimes', category: 'SOCIAL' },
];

const CATEGORIES: Category[] = ['ALL', 'AI CHAOS', 'SOCIAL', 'PHYSICAL', 'CHALLENGE'];

const GamesHub: React.FC = () => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category>('ALL');

  const filteredGames = useMemo(() => {
    return GAME_MODES.filter(game => {
      const matchesSearch = game.title.toLowerCase().includes(search.toLowerCase()) || 
                           game.desc.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === 'ALL' || game.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const featured = GAME_MODES.find(g => g.id === 'rizz');

  const handleCategoryClick = (cat: Category) => {
    audio.playPop();
    setActiveCategory(cat);
  };

  return (
    <div className="p-4 md:p-8 space-y-8 pb-20 animate-in fade-in duration-700">
      <div className="text-center py-6">
        <h2 className="text-4xl md:text-5xl font-fun font-bold text-white tracking-tighter drop-shadow-lg">
          GAME <span className="text-sky-400">MODES</span>
        </h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.5em] mt-2">Enter the Chaos</p>
      </div>

      <div className="space-y-4">
        <div className="relative group">
          <input 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search for madness..."
            className="w-full bg-slate-900/80 border-2 border-slate-800 rounded-3xl py-4 pl-14 pr-6 text-white font-bold focus:border-sky-400 outline-none transition-all shadow-inner placeholder:text-slate-600"
          />
          <i className="fa-solid fa-magnifying-glass absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-sky-400 transition-colors"></i>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`px-6 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap border-2 active:scale-90
                ${activeCategory === cat 
                  ? 'bg-sky-500 border-sky-400 text-slate-900 shadow-lg shadow-sky-500/20 scale-105' 
                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300 hover:border-slate-700'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {featured && activeCategory === 'ALL' && !search && (
        <NavLink 
          to={featured.path}
          onClick={() => audio.playPop()}
          className="relative block w-full h-48 md:h-56 rounded-[3rem] overflow-hidden group shadow-2xl animate-in zoom-in-95"
        >
          <div className={`absolute inset-0 bg-gradient-to-br ${featured.color} opacity-90 group-hover:scale-110 transition-transform duration-1000`}></div>
          <div className="absolute inset-0 chaos-gradient opacity-10 group-hover:opacity-20 animate-pulse"></div>
          
          <div className="absolute inset-0 p-8 flex flex-col justify-center">
            <div className="flex items-start justify-between">
              <div>
                <span className="bg-white/20 backdrop-blur-md text-[8px] font-black text-white px-3 py-1 rounded-full uppercase tracking-widest border border-white/20 mb-3 inline-block animate-bounce-subtle">
                  Feature of the day
                </span>
                <h3 className="text-4xl font-fun font-bold text-white tracking-tighter leading-tight">{featured.title}</h3>
                <p className="text-white/70 text-xs font-bold uppercase tracking-widest mt-1">{featured.desc}</p>
              </div>
              <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center text-4xl text-white shadow-inner border border-white/20">
                <i className={`fa-solid ${featured.icon} group-hover:rotate-12 transition-transform`}></i>
              </div>
            </div>
            <button className="mt-4 bg-white text-slate-900 w-fit px-8 py-2.5 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl group-hover:scale-110 transition-transform active:scale-95">
              Play Now
            </button>
          </div>
          
          <div className="absolute -right-10 -bottom-10 opacity-10 text-white text-[12rem] group-hover:scale-110 transition-transform duration-1000">
             <i className={`fa-solid ${featured.icon}`}></i>
          </div>
        </NavLink>
      )}

      <div className="grid grid-cols-2 gap-4 auto-rows-[115px]">
        {filteredGames.length > 0 ? (
          filteredGames.map((game, i) => (
            <NavLink 
              key={game.id} 
              to={game.path}
              onClick={() => audio.playPop()}
              className={`group relative overflow-hidden bg-gradient-to-br ${game.color} rounded-[2rem] md:rounded-[3rem] shadow-[0_15px_30px_rgba(0,0,0,0.3)] hover:scale-[1.03] hover:-rotate-1 active:scale-95 transition-all p-5 md:p-8 border-b-4 border-black/30 animate-in slide-in-from-bottom-8
                ${game.size === 'large' ? 'col-span-2 row-span-2' : game.size === 'medium' ? 'row-span-2' : 'col-span-1 row-span-1'}`}
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className="flex flex-col h-full justify-between relative z-10">
                <div className="flex justify-between items-start">
                  <div className={`bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white shadow-inner border border-white/20 ${game.size === 'small' ? 'w-9 h-9 text-sm' : 'w-14 h-14 text-2xl'}`}>
                    <i className={`fa-solid ${game.icon} group-hover:scale-125 transition-transform duration-500`}></i>
                  </div>
                  {game.trending && (
                    <span className="bg-white/30 backdrop-blur-2xl text-[7px] font-black text-white px-2.5 py-1 rounded-full border border-white/30 animate-pulse tracking-widest shadow-lg">HOT</span>
                  )}
                </div>
                <div>
                  <h3 className={`font-fun font-bold text-white leading-tight ${game.size === 'small' ? 'text-[13px]' : 'text-xl md:text-2xl'}`}>{game.title}</h3>
                  <p className={`font-black text-white/70 uppercase tracking-widest ${game.size === 'small' ? 'text-[6px]' : 'text-[9px]'}`}>{game.desc}</p>
                </div>
              </div>
              <div className="absolute -right-6 -bottom-6 opacity-10 text-white group-hover:scale-110 transition-transform duration-1000 pointer-events-none">
                <i className={`fa-solid ${game.icon} ${game.size === 'large' ? 'text-[12rem]' : 'text-[7rem]'}`}></i>
              </div>
            </NavLink>
          ))
        ) : (
          <div className="col-span-2 py-20 text-center opacity-40 animate-pulse">
             <i className="fa-solid fa-ghost text-6xl mb-4"></i>
             <p className="font-bold uppercase tracking-widest text-white">No madness found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GamesHub;
