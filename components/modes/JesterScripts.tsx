
import React, { useState } from 'react';
import { UserProfile } from '../../types';
import { ai, generateSpeechForText } from '../../services/gemini';
import { audio } from '../../services/audio';
import { Modality } from '@google/genai';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const JesterScripts: React.FC<Props> = ({ user, setUser }) => {
  const [script, setScript] = useState("Puck: Why did the robot cross the road?\nZephyr: To pay his Fanum tax!");
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> => {
    const dataInt16 = new Int16Array(data.buffer);
    const buffer = ctx.createBuffer(1, dataInt16.length, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  };

  const playScript = async () => {
    if (loading || isPlaying) return;
    setLoading(true);
    audio.playLaser();
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Perform this script with high energy and comedic timing. Switch voices distinctly for different speakers:\n${script}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                { speaker: 'Puck', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
                { speaker: 'Zephyr', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
              ]
            }
          }
        }
      });

      const base64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64) {
        setIsPlaying(true);
        const bytes = new Uint8Array(atob(base64).split('').map(c => c.charCodeAt(0)));
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
        const buffer = await decodeAudioData(bytes, ctx);
        const source = ctx.createBufferSource();
        source.buffer = buffer; source.connect(ctx.destination);
        source.onended = () => setIsPlaying(false);
        source.start();
        setUser(prev => ({ ...prev, exp: prev.exp + 100, laughs: prev.laughs + 25 }));
      }
    } catch (e) {
      console.error(e);
      alert("The voice actors are on strike. Try again in a bit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500 max-w-lg mx-auto pb-32 h-full flex flex-col justify-center">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-fun font-bold text-white italic uppercase tracking-tighter">JESTER <span className="text-sky-400">SCRIPTS</span></h2>
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">AI Radio Theater v1.0</p>
      </div>

      <div className="relative group">
         <div className={`absolute -inset-8 chaos-gradient rounded-[3rem] blur-3xl opacity-10 transition-all duration-1000 ${isPlaying ? 'opacity-40 animate-pulse scale-105' : ''}`}></div>
         <div className="relative bg-slate-900 border-4 border-slate-800 p-10 rounded-[3rem] shadow-2xl flex flex-col items-center justify-center min-h-[350px] shimmer-card">
            {isPlaying ? (
              <div className="flex flex-col items-center gap-10 animate-in zoom-in duration-500">
                 <div className="flex gap-4 items-end h-32">
                    {[...Array(12)].map((_, i) => (
                      <div 
                        key={i} 
                        className="w-3 bg-sky-400 rounded-full animate-[bounce_0.6s_infinite] shadow-[0_0_15px_rgba(56,189,248,0.5)]"
                        style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.05}s` }}
                      />
                    ))}
                 </div>
                 <div className="space-y-2 text-center">
                    <p className="text-sky-400 font-black text-xs uppercase tracking-[0.4em] animate-pulse">Now Performing</p>
                    <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest italic">Wait for the punchline...</p>
                 </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center">
                <textarea 
                  value={script}
                  onChange={(e) => setScript(e.target.value)}
                  placeholder="Write a dialogue... (Use Speaker: Text format)"
                  className="w-full h-full bg-transparent text-white font-fun font-bold text-xl focus:outline-none min-h-[220px] text-center resize-none placeholder:opacity-30"
                />
                <div className="mt-4 flex gap-3 opacity-50">
                   <span className="bg-slate-800 text-[8px] font-black text-slate-500 px-4 py-1.5 rounded-full border border-white/5 uppercase">Puck (Host)</span>
                   <span className="bg-slate-800 text-[8px] font-black text-slate-500 px-4 py-1.5 rounded-full border border-white/5 uppercase">Zephyr (Sidekick)</span>
                </div>
              </div>
            )}
         </div>
      </div>

      <button 
        onClick={playScript}
        disabled={loading || isPlaying || !script.trim()}
        className="w-full bg-sky-500 hover:bg-sky-400 text-slate-900 py-6 rounded-3xl font-black uppercase tracking-widest shadow-[0_20px_50px_rgba(56,189,248,0.4)] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 juicy-btn"
      >
        {loading ? <i className="fa-solid fa-spinner animate-spin text-xl"></i> : <><i className="fa-solid fa-play text-xl"></i> PERFORM SCRIPT</>}
      </button>

      <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-inner">
         <p className="text-[10px] text-slate-400 leading-relaxed italic text-center px-4">
           "Pro Tip: Write funny scenarios like a cat running for president, or two robots discussing what water tastes like."
         </p>
      </div>
    </div>
  );
};

export default JesterScripts;
