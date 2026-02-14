
import React, { useState, useEffect, useRef } from 'react';
import { UserProfile } from '../types';
import { ai, generateDJCommentary } from '../services/gemini';
import { audio } from '../services/audio';
import { Modality } from '@google/genai';

interface Props {
  user: UserProfile;
}

const LiveRadio: React.FC<Props> = ({ user }) => {
  const [isActive, setIsActive] = useState(false);
  const [djSpeech, setDjSpeech] = useState("Tuning into the chaos frequency...");
  const [isTalking, setIsTalking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const talkIntervalRef = useRef<any>(null);

  // Raw PCM Decoding Helper
  const decodeAudioData = async (
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const playTTS = async (text: string) => {
    if (!isActive) return;
    setIsTalking(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Act as a high-octane, slightly sarcastic, and funny radio DJ for LOLVERSE. Say the following with maximum energy: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Zephyr' }, 
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio && audioContextRef.current) {
        const audioBuffer = await decodeAudioData(
          decode(base64Audio),
          audioContextRef.current,
          24000,
          1,
        );

        const source = audioContextRef.current.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContextRef.current.destination);
        
        const currentTime = audioContextRef.current.currentTime;
        const startTime = Math.max(nextStartTimeRef.current, currentTime);
        
        source.start(startTime);
        nextStartTimeRef.current = startTime + audioBuffer.duration;
        
        source.onended = () => {
          if (audioContextRef.current && audioContextRef.current.currentTime >= nextStartTimeRef.current - 0.1) {
             setIsTalking(false);
          }
        };
      }
    } catch (e) {
      console.error("DJ TTS Error", e);
      setIsTalking(false);
    }
  };

  const startBroadcast = async () => {
    setIsActive(true);
    audio.playLaser();
    
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      nextStartTimeRef.current = audioContextRef.current.currentTime;
    }

    setDjSpeech("YO! DJ Gemini in the house. Calibrating the chaos mic...");
    await playTTS("Yo, Jesters! You're tuned into ninety-nine-point-one CHAOS, your only source for pure, unadulterated brainrot. Let's see what's trending in the universe.");

    talkIntervalRef.current = setInterval(async () => {
      const mockTrends = [
        `@${user.username} just leveled up their accuracy to ${user.accuracy} percent! Absolute big brain energy.`,
        "The current global feed is ninety percent pineapple pizza debates. We are truly in the end times.",
        "Someone just dropped a legendary specimen in Cursed Fusion. It has eight legs and a mustache. Disgusting. I love it.",
        "The Arena hype meter just hit critical levels. Someone's getting roasted into oblivion right now.",
        "A reminder to all inhabitants: Chaos Steps rewards are double for the next hour. Go walkies for those laughs!"
      ];
      const randomTrend = mockTrends[Math.floor(Math.random() * mockTrends.length)];
      const commentary = await generateDJCommentary([randomTrend]);
      setDjSpeech(commentary);
      await playTTS(commentary);
    }, 15000);
  };

  const stopBroadcast = () => {
    setIsActive(false);
    setIsTalking(false);
    if (talkIntervalRef.current) clearInterval(talkIntervalRef.current);
    setDjSpeech("Station Offline. Keep the vibes weird.");
    audio.playSlideWhistle();
  };

  useEffect(() => {
    return () => {
      if (talkIntervalRef.current) clearInterval(talkIntervalRef.current);
    };
  }, []);

  return (
    <div className="p-6 space-y-8 h-full flex flex-col items-center justify-center animate-in fade-in duration-1000 overflow-hidden bg-slate-950/40">
      
      {/* Studio Header Overlay */}
      <div className="flex items-center gap-2 mb-4 animate-in slide-in-from-top-4">
         <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-rose-500 animate-pulse shadow-[0_0_10px_#f43f5e]' : 'bg-slate-700'}`}></div>
         <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${isActive ? 'text-rose-500' : 'text-slate-600'}`}>
           {isActive ? 'On Air: LOL-FM 99.1' : 'Studio Standby'}
         </span>
      </div>

      {/* Main Studio Centerpiece */}
      <div className="relative group scale-100 md:scale-110">
        {/* Frequency Glow */}
        <div className={`absolute -inset-24 bg-sky-500/10 blur-[120px] rounded-full transition-all duration-1000 ${isActive ? 'opacity-100 animate-pulse' : 'opacity-0'}`}></div>
        
        {/* Record / Logo Container */}
        <div className={`relative w-72 h-72 rounded-[5rem] bg-slate-900 border-8 border-slate-800 shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center transition-all duration-700 overflow-hidden ${isActive ? 'border-sky-500/50' : 'grayscale'}`}>
           
           {/* The Spinning Vinyl */}
           <div className={`absolute inset-4 rounded-full border-8 border-black shadow-inner overflow-hidden flex items-center justify-center ${isActive ? (isTalking ? 'animate-[spin_1s_linear_infinite]' : 'animate-[spin_5s_linear_infinite]') : ''}`}>
              <div className="absolute inset-0 bg-[repeating-radial-gradient(circle,transparent,transparent_2px,#ffffff05_3px,#ffffff05_4px)]"></div>
              <div className="w-24 h-24 rounded-full chaos-gradient flex items-center justify-center border-4 border-slate-900 relative z-10">
                 <i className="fa-solid fa-bolt text-4xl text-white"></i>
              </div>
           </div>

           {/* Audio Visualizer Overlay (only when talking) */}
           {isTalking && (
             <div className="absolute bottom-12 flex gap-1.5 items-end h-16 z-20">
               {[...Array(10)].map((_, i) => (
                 <div 
                   key={i} 
                   className="w-2 bg-sky-400 rounded-full animate-[bounce_0.4s_infinite] shadow-[0_0_15px_rgba(56,189,248,0.8)]"
                   style={{ 
                     height: `${30 + Math.random() * 70}%`, 
                     animationDelay: `${i * 0.05}s` 
                   }}
                 />
               ))}
             </div>
           )}

           {!isActive && (
              <div className="relative z-30 text-slate-500 flex flex-col items-center">
                 <i className="fa-solid fa-power-off text-5xl mb-2 opacity-20"></i>
                 <span className="text-[8px] font-black uppercase tracking-widest">Connect to neural host</span>
              </div>
           )}
        </div>

        {/* Floating Controls */}
        {isActive && (
          <div className="absolute -top-4 -right-4 w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-2xl animate-pop-squash border-2 border-slate-900">
             <i className="fa-solid fa-volume-high"></i>
          </div>
        )}
      </div>

      <div className="text-center space-y-4 max-w-sm relative z-10 w-full">
         <div className="bg-black/60 backdrop-blur-2xl p-8 rounded-[3rem] border-2 border-white/5 min-h-[160px] flex flex-col items-center justify-center shadow-2xl relative transition-all group hover:border-sky-400/30">
           <i className="fa-solid fa-quote-left absolute top-4 left-6 text-white/5 text-5xl"></i>
           
           {isActive ? (
             <p className={`text-xl font-fun font-bold text-white italic leading-tight text-center relative z-10 transition-all ${isTalking ? 'scale-105' : 'opacity-60 scale-95'}`}>
               "{djSpeech}"
             </p>
           ) : (
             <div className="space-y-2 opacity-30">
                <p className="text-lg font-bold text-slate-500 italic">Radio Silence...</p>
                <p className="text-[8px] font-black uppercase tracking-widest">Tune in to hear the universe speak</p>
             </div>
           )}

           {isTalking && (
             <div className="absolute -bottom-3 px-4 py-1 bg-sky-500 rounded-full flex items-center gap-2 shadow-lg animate-bounce">
               <span className="text-[8px] font-black text-slate-900 uppercase tracking-widest">DJ Gemini Talking</span>
             </div>
           )}
         </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs pt-4">
        {!isActive ? (
          <button 
            onClick={startBroadcast}
            className="w-full bg-white text-slate-900 py-6 rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-3 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-sky-400 opacity-0 group-hover:opacity-10 transition-opacity"></div>
            <i className="fa-solid fa-radio text-xl group-hover:rotate-12 transition-transform"></i>
            TUNE IN NOW
          </button>
        ) : (
          <button 
            onClick={stopBroadcast}
            className="w-full bg-slate-800 text-slate-400 py-5 rounded-[2.5rem] font-black uppercase tracking-widest text-[10px] border border-white/5 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-plug-circle-xmark"></i>
            CUT TRANSMISSION
          </button>
        )}
        
        <p className="text-center text-[9px] text-slate-600 font-bold uppercase tracking-[0.3em] leading-relaxed px-6 italic">
          Broadcasting neural trends directly from the <span className="text-sky-400">LOLVERSE</span> feed. AI-DJ Gemini uses 2.5 Flash Synthesis.
        </p>
      </div>
    </div>
  );
};

export default LiveRadio;
