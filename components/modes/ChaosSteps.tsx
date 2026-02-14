
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../../types';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const ChaosSteps: React.FC<Props> = ({ user, setUser }) => {
  const [steps, setSteps] = useState(user.dailySteps);
  const [energy, setEnergy] = useState(user.chaosEnergy);
  const [isTracking, setIsTracking] = useState(false);
  const lastX = useRef<number | null>(null);
  const lastY = useRef<number | null>(null);
  const lastZ = useRef<number | null>(null);
  const threshold = 15; // sensitivity for step detection

  const handleMotion = (e: DeviceMotionEvent) => {
    const { x, y, z } = e.accelerationIncludingGravity || { x: 0, y: 0, z: 0 };
    if (lastX.current !== null && x !== null && y !== null && z !== null) {
      const delta = Math.abs(x - lastX.current) + Math.abs(y - lastY.current!) + Math.abs(z - lastZ.current!);
      if (delta > threshold) {
        setSteps(s => s + 1);
        setEnergy(e => Math.min(100, e + 0.1));
        audio.vibrate(10);
      }
    }
    lastX.current = x;
    lastY.current = y;
    lastZ.current = z;
  };

  const startTracking = async () => {
    // Request permission for iOS 13+ devices
    if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      try {
        const response = await (DeviceMotionEvent as any).requestPermission();
        if (response === 'granted') {
          setIsTracking(true);
          window.addEventListener('devicemotion', handleMotion);
          audio.playPop();
        } else {
          alert("Permission to access motion was denied.");
        }
      } catch (err) {
        console.error(err);
        alert("Motion tracking is not supported on this browser context.");
      }
    } else {
      // Standard browsers
      setIsTracking(true);
      window.addEventListener('devicemotion', handleMotion);
      audio.playPop();
    }
  };

  const stopTracking = () => {
    setIsTracking(false);
    window.removeEventListener('devicemotion', handleMotion);
    audio.playPop();
  };

  // Sync with global user state periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setUser(prev => ({
        ...prev,
        dailySteps: steps,
        totalSteps: prev.totalSteps + (steps - prev.dailySteps),
        chaosEnergy: energy
      }));
    }, 5000);
    return () => {
      clearInterval(timer);
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [steps, energy, setUser]);

  const claimRewards = () => {
    if (steps < 100) return;
    audio.playTaDa();
    const rewards = Math.floor(steps / 10);
    setUser(prev => ({ 
      ...prev, 
      laughs: prev.laughs + rewards, 
      exp: prev.exp + (rewards * 2),
      dailySteps: 0 
    }));
    setSteps(0);
    alert(`Energy Conversion Complete! You earned ${rewards} Laughs. Move it or lose it!`);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto h-full flex flex-col">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic">CHAOS <span className="text-emerald-400">STEPS</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Biometric Power Generator</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-12 relative">
        <div className="relative">
          <div className={`absolute inset-0 scale-[2] chaos-gradient blur-3xl opacity-20 transition-all duration-1000 ${isTracking ? 'animate-pulse' : ''}`}></div>
          <div className={`relative w-64 h-64 rounded-full border-8 transition-all duration-500 flex flex-col items-center justify-center shadow-[0_0_50px_rgba(16,185,129,0.3)] ${isTracking ? 'border-emerald-500 scale-110' : 'border-slate-800'}`}>
             <span className="text-6xl font-black text-white tracking-tighter">{steps}</span>
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Steps Recorded</span>
             
             {isTracking && (
               <div className="absolute inset-0 border-4 border-emerald-400/20 rounded-full animate-ping"></div>
             )}
          </div>
        </div>

        <div className="w-full space-y-2 px-8">
           <div className="flex justify-between text-[10px] font-black uppercase text-slate-500">
              <span>Chaos Storage</span>
              <span className="text-emerald-400">{Math.floor(energy)}%</span>
           </div>
           <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5 relative">
              <div style={{ width: `${energy}%` }} className="h-full bg-emerald-500 vibe-juice animate-liquid-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pb-8">
         <button 
           onClick={isTracking ? stopTracking : startTracking}
           className={`py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 ${isTracking ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}
         >
           <i className={`fa-solid ${isTracking ? 'fa-circle-stop' : 'fa-person-walking'}`}></i>
           {isTracking ? 'Freeze' : 'Track'}
         </button>
         
         <button 
           onClick={claimRewards}
           disabled={steps < 100}
           className="bg-slate-800 text-white py-6 rounded-3xl font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all disabled:opacity-30 border border-white/5"
         >
           Withdraw L
         </button>
      </div>

      <p className="text-center text-[9px] text-slate-500 font-bold uppercase tracking-[0.3em] px-10">
        Reach 100 steps to unlock your next payload. Physical activity is the only way to power the LOLVERSE.
      </p>
    </div>
  );
};

export default ChaosSteps;
