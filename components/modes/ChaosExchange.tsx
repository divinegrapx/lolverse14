
import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

interface HumorAsset {
  id: string;
  name: string;
  ticker: string;
  price: number;
  history: number[]; // 7-day history
  trend: 'up' | 'down';
  description: string;
}

const INITIAL_ASSETS: HumorAsset[] = [
  { id: 'skibidi', name: 'Skibidi Toilet', ticker: 'SKBD', price: 420.69, history: [380, 450, 410, 390, 440, 460, 420], trend: 'down', description: 'Brainrot baseline currency.' },
  { id: 'pizza', name: 'Pineapple Pizza', ticker: 'PPZA', price: 12.50, history: [15, 12, 18, 22, 19, 14, 12], trend: 'down', description: 'Highly volatile culinary crime.' },
  { id: 'rizz', name: 'Infinite Rizz', ticker: 'RIZZ', price: 999.00, history: [800, 850, 910, 940, 970, 985, 999], trend: 'up', description: 'Pure concentrated charisma.' },
  { id: 'ohio', name: 'Ohio Reality', ticker: 'OHIO', price: 0.01, history: [5, 4, 3, 2, 1, 0.5, 0.01], trend: 'down', description: 'Crashed harder than dial-up.' },
  { id: 'fart', name: 'Wet Fart SFX', ticker: 'GASS', price: 69.00, history: [60, 72, 65, 68, 70, 66, 69], trend: 'up', description: 'Old reliable of comedy.' }
];

const ChaosExchange: React.FC<Props> = ({ user, setUser }) => {
  const [assets, setAssets] = useState<HumorAsset[]>(INITIAL_ASSETS);
  const [news, setNews] = useState("Market is quiet... too quiet.");
  const [loading, setLoading] = useState(false);

  const fetchMarketInsights = async () => {
    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "You are a chaotic financial reporter for the LOLVERSE Humor Stock Exchange. Give a 1-sentence unhinged update about meme trends (mention assets like SKBD, PPZA, RIZZ).",
      });
      setNews(response.text || "Meme stocks are decoupling from reality.");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketInsights();
    const interval = setInterval(() => {
      setAssets(prev => prev.map(a => {
        const volatility = (Math.random() - 0.5) * 20;
        const newPrice = Math.max(0.01, a.price + volatility);
        return { ...a, price: newPrice, trend: volatility > 0 ? 'up' : 'down' };
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleTrade = (asset: HumorAsset) => {
    if (user.laughs < 50) {
      audio.playBuzz();
      alert("Not enough laughs to buy the dip!");
      return;
    }
    audio.playTaDa();
    setUser(prev => ({ ...prev, laughs: prev.laughs - 50, exp: prev.exp + 100 }));
    alert(`You bought 1 unit of ${asset.ticker}! To the moon! 🚀`);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">CHAOS <span className="text-emerald-400">EXCHANGE</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">NYSE (Not Your Standard Exchange)</p>
      </div>

      <div className="bg-slate-900/80 border-2 border-emerald-500/20 p-6 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
         <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">Live Ticker</span>
            <button onClick={fetchMarketInsights} disabled={loading} className="text-slate-500 hover:text-white transition-colors">
               <i className={`fa-solid fa-rotate-right ${loading ? 'animate-spin' : ''}`}></i>
            </button>
         </div>
         <p className="text-sm font-bold text-slate-100 italic leading-relaxed">
            "{news}"
         </p>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pr-1">
        {assets.map((asset) => (
          <div key={asset.id} className="bg-slate-800/40 border border-white/5 p-6 rounded-[2.5rem] hover:bg-slate-800 transition-all group">
             <div className="flex justify-between items-start mb-4">
                <div>
                   <h3 className="text-lg font-black text-white uppercase tracking-tight">{asset.name}</h3>
                   <span className="text-[10px] font-bold text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full">{asset.ticker}</span>
                </div>
                <div className="text-right">
                   <div className={`text-xl font-fun font-bold ${asset.trend === 'up' ? 'text-emerald-400' : 'text-rose-500'}`}>
                      {asset.price.toFixed(2)} L
                   </div>
                   <span className={`text-[8px] font-black uppercase ${asset.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {asset.trend === 'up' ? '▲ Bussin\'' : '▼ Canceled'}
                   </span>
                </div>
             </div>

             {/* 7-Day Chart */}
             <div className="h-16 w-full mb-4 relative">
                <Sparkline data={asset.history} trend={asset.trend} />
                <div className="absolute inset-0 flex justify-between items-end px-1 opacity-20 pointer-events-none">
                   {[...Array(7)].map((_, i) => <div key={i} className="w-px h-full bg-white/10"></div>)}
                </div>
             </div>

             <div className="flex items-center justify-between gap-4">
                <p className="text-[9px] text-slate-400 italic flex-1 truncate">"{asset.description}"</p>
                <button 
                   onClick={() => handleTrade(asset)}
                   className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-90 shadow-lg"
                >
                   HODL
                </button>
             </div>
          </div>
        ))}
      </div>

      <p className="text-center text-[8px] text-slate-600 font-bold uppercase tracking-widest px-10">
        Trading humor stocks involves significant risk of losing your dignity. Past performance does not guarantee future laughs.
      </p>
    </div>
  );
};

const Sparkline: React.FC<{ data: number[], trend: 'up' | 'down' }> = ({ data, trend }) => {
  const width = 300;
  const height = 60;
  const padding = 5;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * (width - 2 * padding) + padding;
    const y = height - ((val - min) / range) * (height - 2 * padding) - padding;
    return `${x},${y}`;
  }).join(' ');

  const color = trend === 'up' ? '#34d399' : '#f43f5e';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full preserve-3d">
      <defs>
        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d={`M ${points}`}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="drop-shadow-lg"
      />
      <path
        d={`M ${points} V ${height} H 0 Z`}
        fill={`url(#grad-${color})`}
      />
    </svg>
  );
};

export default ChaosExchange;
