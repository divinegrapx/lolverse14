
import React, { useState, useRef } from 'react';
import { UserProfile } from '../../types';
import { analyzeHealthVibe } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const JesterWellness: React.FC<Props> = ({ user, setUser }) => {
  const [image, setImage] = useState<string | null>(null);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
    audio.playPop();
  };

  const runDiagnostics = async () => {
    if (!image) return;
    setLoading(true);
    audio.playLaser();
    try {
      const data = await analyzeHealthVibe(image, `User steps today: ${user.dailySteps}, Water glasses: ${user.waterIntake}`);
      setReport(data);
      audio.playWin();
      setUser(prev => ({ ...prev, exp: prev.exp + 100 }));
    } catch (e) { 
      console.error(e);
      alert("AI Medical Droid is busy with other patients. Try again soon!");
    } finally { 
      setLoading(false); 
    }
  };

  const drinkWater = () => {
    audio.playBloop();
    setUser(prev => ({ 
      ...prev, 
      waterIntake: prev.waterIntake + 1,
      exp: prev.exp + 10,
      laughs: prev.laughs + 2
    }));
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">JESTER <span className="text-sky-400">WELLNESS</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Neural Health Monitor v1.0</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
         <div className="bg-slate-900 p-6 rounded-[2rem] border-2 border-slate-800 text-center space-y-2">
            <i className="fa-solid fa-droplet text-sky-400 text-2xl animate-bounce-subtle"></i>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Hydration</p>
            <p className="text-2xl font-black text-white">{user.waterIntake} <span className="text-[10px] text-slate-600 italic">glasses</span></p>
            <button onClick={drinkWater} className="w-full bg-sky-500/10 text-sky-400 py-2 rounded-xl text-[8px] font-black uppercase border border-sky-400/20 active:scale-90">Gulp</button>
         </div>
         <div className="bg-slate-900 p-6 rounded-[2rem] border-2 border-slate-800 text-center space-y-2">
            <i className="fa-solid fa-person-running text-emerald-400 text-2xl"></i>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Activity</p>
            <p className="text-2xl font-black text-white">{user.dailySteps} <span className="text-[10px] text-slate-600 italic">steps</span></p>
            <p className="text-[7px] text-slate-500 font-bold uppercase">Today's Grudge</p>
         </div>
      </div>

      <div className={`relative aspect-video rounded-[2.5rem] overflow-hidden border-4 ${loading ? 'border-sky-400' : 'border-slate-800'} bg-slate-950 shadow-2xl`}>
        {image ? (
          <img src={image} className={`w-full h-full object-cover transition-all ${loading ? 'blur-md scale-110' : ''}`} alt="Diagnostic Target" />
        ) : (
          <div onClick={() => fileInputRef.current?.click()} className="w-full h-full flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-900 transition-colors">
            <i className="fa-solid fa-hospital-user text-5xl text-slate-700"></i>
            <p className="text-[10px] font-black text-slate-600 uppercase text-center px-10 leading-relaxed">Upload Posture or Face for AI Diagnosis</p>
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 bg-sky-500/10 backdrop-blur-sm flex flex-col items-center justify-center">
             <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-white font-black text-[10px] uppercase tracking-[0.5em] animate-pulse">Running Neural Scan...</p>
          </div>
        )}
      </div>

      {!report && image && !loading && (
        <button onClick={runDiagnostics} className="w-full bg-sky-500 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">
          Begin Jester Exam
        </button>
      )}

      {report && (
        <div className="bg-slate-900 border-2 border-sky-400/30 p-8 rounded-[3rem] space-y-6 animate-in zoom-in-95 shadow-2xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              <i className="fa-solid fa-stethoscope text-6xl text-sky-400"></i>
           </div>
           <div>
              <p className="text-[10px] font-black text-sky-400 uppercase tracking-widest">Diagnosis</p>
              <h3 className="text-2xl font-fun font-bold text-white leading-tight">{report.diagnosis}</h3>
           </div>
           
           <div className="space-y-4">
              {report.stats && Object.entries(report.stats).map(([key, val]: any, i) => (
                <div key={key} className="space-y-1">
                   <div className="flex justify-between text-[8px] font-black uppercase text-slate-500">
                      <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-sky-400">{val}%</span>
                   </div>
                   <div className="h-1 bg-slate-800 rounded-full overflow-hidden border border-white/5">
                      <div style={{ width: `${val}%` }} className="h-full bg-sky-400 vibe-juice"></div>
                   </div>
                </div>
              ))}
           </div>

           <div className="p-4 bg-white/5 rounded-2xl border border-white/10 italic">
              <p className="text-xs text-slate-300">"Doctor's Advice: {report.funnyAdvice}"</p>
           </div>
           <button onClick={() => { setReport(null); setImage(null); }} className="w-full py-2 text-slate-500 font-black text-[10px] uppercase tracking-widest hover:text-white transition-colors">Dismiss Droid</button>
        </div>
      )}

      <input type="file" ref={fileInputRef} onChange={handleUpload} accept="image/*" className="hidden" />
    </div>
  );
};

export default JesterWellness;
