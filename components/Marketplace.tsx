
import React from 'react';
import { UserProfile, ChaosEffect } from '../types';
import { audio } from '../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ITEMS = [
  { id: 'glitch', name: 'Chaos Glitch', desc: 'Add a digital reality-breaking shake', cost: 250, icon: 'fa-bolt', effect: 'glitch' as ChaosEffect },
  { id: 'fire', name: 'Inferno Border', desc: 'Set your next post on literal fire', cost: 500, icon: 'fa-fire', effect: 'fire' as ChaosEffect },
  { id: 'sparkles', name: 'Princess Sparkles', desc: 'For the ironic elite', cost: 300, icon: 'fa-sparkles', effect: 'sparkles' as ChaosEffect },
  { id: 'rainbow', name: 'Rainbow Blast', desc: 'Maximum eye-searing vibrance', cost: 400, icon: 'fa-rainbow', effect: 'rainbow' as ChaosEffect },
];

const CURRENCY_PACKS = [
  { id: 'p1', name: 'Pinch of Chaos', amount: 1000, price: '$0.99', icon: 'fa-box-open' },
  { id: 'p2', name: 'Jester Sack', amount: 5000, price: '$4.99', icon: 'fa-sack-dollar' },
  { id: 'p3', name: 'Meme Vault', amount: 25000, price: '$19.99', icon: 'fa-vault', hot: true },
];

const Marketplace: React.FC<Props> = ({ user, setUser }) => {
  const buyEffect = (effect: ChaosEffect, cost: number) => {
    if (user.laughs < cost) {
      audio.playBuzz();
      alert("Too poor for this much swag. Go win some games!");
      return;
    }
    audio.playWin();
    setUser(prev => ({
      ...prev,
      laughs: prev.laughs - cost,
      exp: prev.exp + (cost / 2)
    }));
    alert("Effect Unlocked! This will apply to your next post.");
  };

  const buyLaughs = (amount: number, price: string) => {
    audio.playTaDa();
    setUser(prev => ({
      ...prev,
      laughs: prev.laughs + amount,
      exp: prev.exp + (amount / 10)
    }));
    alert(`Cha-ching! You acquired ${amount} Laughs. Global humor dominance awaits!`);
  };

  return (
    <div className="p-6 space-y-10 pb-32 animate-in fade-in duration-500 h-full flex flex-col overflow-y-auto no-scrollbar">
      <div className="text-center space-y-2">
         <div className="w-16 h-16 bg-yellow-500/20 rounded-3xl mx-auto flex items-center justify-center text-yellow-400 text-3xl shadow-xl border-2 border-yellow-500/30 animate-bounce-subtle">
           <i className="fa-solid fa-store"></i>
         </div>
         <h2 className="text-3xl font-fun font-bold text-white tracking-tighter uppercase italic">CHAOS <span className="text-sky-400">SHOP</span></h2>
         <div className="flex items-center justify-center gap-2 bg-slate-800/80 w-fit mx-auto px-6 py-2 rounded-full border border-white/5 shadow-inner">
           <i className="fa-solid fa-face-laugh-beam text-yellow-400 text-lg animate-wiggle"></i>
           <span className="text-xl font-black text-white">{user.laughs.toLocaleString()} <span className="text-slate-500 text-xs">L</span></span>
         </div>
      </div>

      {/* Laugh Dealer Section */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-sky-400 uppercase tracking-[0.5em] px-2 flex items-center gap-2">
          <i className="fa-solid fa-coins animate-pulse"></i> Laugh Dealer
        </h3>
        <div className="grid grid-cols-1 gap-3">
           {CURRENCY_PACKS.map(pack => (
             <button 
               key={pack.id}
               onClick={() => buyLaughs(pack.amount, pack.price)}
               className={`relative p-6 rounded-[2.5rem] border-2 transition-all active:scale-95 group overflow-hidden ${pack.hot ? 'bg-sky-500/10 border-sky-400 animate-pulse-glow' : 'bg-slate-900 border-slate-800 hover:border-slate-700'}`}
             >
                <div className="flex justify-between items-center relative z-10">
                   <div className="flex items-center gap-5">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg ${pack.hot ? 'bg-sky-400 text-slate-900' : 'bg-slate-800 text-sky-400'}`}>
                         <i className={`fa-solid ${pack.icon}`}></i>
                      </div>
                      <div className="text-left">
                         <h4 className="text-sm font-black text-white uppercase tracking-tight">{pack.name}</h4>
                         <p className="text-[10px] text-sky-400 font-bold">+{pack.amount.toLocaleString()} Laughs</p>
                      </div>
                   </div>
                   <div className="bg-white text-slate-900 px-6 py-2 rounded-xl text-xs font-black shadow-xl">
                      {pack.price}
                   </div>
                </div>
                {pack.hot && <span className="absolute top-2 right-4 text-[7px] font-black text-sky-400 tracking-widest uppercase">Best Value</span>}
                <div className="absolute inset-0 bg-sky-400/5 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
             </button>
           ))}
        </div>
      </section>

      {/* Effects Section */}
      <section className="space-y-4">
        <h3 className="text-[10px] font-black text-pink-500 uppercase tracking-[0.5em] px-2 flex items-center gap-2">
          <i className="fa-solid fa-wand-magic-sparkles"></i> Swag Upgrades
        </h3>
        <div className="grid grid-cols-1 gap-4">
          {ITEMS.map(item => (
            <button 
              key={item.id}
              onClick={() => buyEffect(item.effect, item.cost)}
              className="bg-slate-800/40 border-2 border-slate-700/50 p-6 rounded-[2.5rem] flex items-center justify-between group hover:border-pink-500 transition-all active:scale-95 shimmer-card"
            >
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-slate-700 rounded-2xl flex items-center justify-center text-white text-2xl group-hover:scale-110 group-hover:rotate-12 transition-all border border-white/5">
                  <i className={`fa-solid ${item.icon}`}></i>
                </div>
                <div className="text-left">
                  <h4 className="text-sm font-black text-white uppercase tracking-tight">{item.name}</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">{item.desc}</p>
                </div>
              </div>
              <div className="bg-slate-900 px-5 py-2 rounded-2xl border border-white/5 shadow-inner">
                 <span className="text-xs font-black text-yellow-500">{item.cost} L</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <p className="text-center text-[9px] text-slate-600 font-bold uppercase tracking-[0.4em] px-10 leading-relaxed italic">
        All purchases are final. No refunds on digital chaos. 
        Laughs are for entertainment only and have zero real-world value. 🤡
      </p>
    </div>
  );
};

export default Marketplace;
