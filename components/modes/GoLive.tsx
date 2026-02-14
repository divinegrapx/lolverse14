
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfile, Post, GameMode } from '../../types';
import { ai } from '../../services/gemini';
import { audio } from '../../services/audio';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const CHAT_USERS = ['@Skibidi_King', '@MemeGod', '@PizzaRat', '@Rizzler_99', '@ChaosQueen', '@GhostFace', '@Ohio_Survivor'];

const GoLive: React.FC<Props> = ({ user, setUser }) => {
  const navigate = useNavigate();
  const [streamStarted, setStreamStarted] = useState(false);
  const [viewers, setViewers] = useState(0);
  const [chat, setChat] = useState<{ user: string; text: string; id: number }[]>([]);
  const [hype, setHype] = useState(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chat]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setStreamStarted(true);
        audio.playLaser();
        setViewers(Math.floor(Math.random() * 100) + 50);
      }
    } catch (err) {
      console.error(err);
      setCameraError("Camera access denied! The multiverse needs your face to continue.");
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setStreamStarted(false);
    audio.playSlideWhistle();
    navigate('/');
  };

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    canvas.width = 300;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
  }, []);

  const getAIReaction = async () => {
    if (!streamStarted) return;
    const frame = captureFrame();
    if (!frame) return;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          { inlineData: { data: frame, mimeType: 'image/jpeg' } },
          { text: "You are an unhinged, high-energy live stream chat for LOLVERSE. Based on this camera frame of the streamer, generate 3 short, chaotic, brainrot-style chat comments (skibidi, rizz, gyatt, ohio, etc.). Return JSON: { comments: string[] }" }
        ],
        config: { responseMimeType: 'application/json' }
      });

      const data = JSON.parse(response.text || '{"comments": []}');
      if (data.comments) {
        data.comments.forEach((c: string, i: number) => {
          setTimeout(() => {
            setChat(prev => [...prev.slice(-15), { 
              user: CHAT_USERS[Math.floor(Math.random() * CHAT_USERS.length)], 
              text: c, 
              id: Date.now() + i 
            }]);
            setHype(prev => Math.min(100, prev + 5));
            setViewers(v => v + Math.floor(Math.random() * 10));
            audio.playPop();
          }, i * 1500);
        });
      }
    } catch (e) {
      console.error("AI Chat error", e);
    }
  };

  useEffect(() => {
    let interval: any;
    if (streamStarted) {
      getAIReaction(); // Initial
      interval = setInterval(getAIReaction, 8000);
    }
    return () => clearInterval(interval);
  }, [streamStarted]);

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col animate-in fade-in duration-500">
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Video Feed */}
      <div className="relative flex-1 bg-slate-900 overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 pointer-events-none"></div>

        {/* Stream Overlays */}
        {!streamStarted ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-8 backdrop-blur-xl bg-black/40">
             <div className="w-24 h-24 rounded-[2rem] chaos-gradient flex items-center justify-center text-white text-5xl shadow-2xl animate-bounce">
                <i className="fa-solid fa-tower-broadcast"></i>
             </div>
             <div className="space-y-2">
                <h2 className="text-3xl font-fun font-bold text-white uppercase tracking-tighter italic">Broadcasting Studio</h2>
                <p className="text-slate-400 text-xs font-black uppercase tracking-[0.4em]">Face the Neural Audience</p>
             </div>
             {cameraError ? (
               <p className="text-rose-500 font-bold text-sm italic animate-pulse">{cameraError}</p>
             ) : (
               <button 
                 onClick={startCamera}
                 className="bg-white text-slate-900 px-12 py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all"
               >
                 Go Live 🎥
               </button>
             )}
             <button onClick={() => navigate('/')} className="text-slate-500 font-black uppercase text-[10px] tracking-widest hover:text-white">Maybe Later</button>
          </div>
        ) : (
          <>
            {/* Live Stats */}
            <div className="absolute top-6 left-6 flex items-center gap-3 z-10">
               <div className="bg-rose-600 px-3 py-1 rounded-lg text-[10px] font-black text-white animate-pulse shadow-lg flex items-center gap-1.5 border border-rose-400/30">
                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  LIVE
               </div>
               <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-black text-white border border-white/10">
                  👤 {viewers.toLocaleString()}
               </div>
            </div>

            {/* Hype Bar */}
            <div className="absolute right-6 top-1/4 bottom-1/4 w-2 bg-black/40 rounded-full border border-white/10 overflow-hidden">
               <div 
                 style={{ height: `${hype}%` }} 
                 className="absolute bottom-0 left-0 right-0 bg-sky-400 transition-all duration-1000 vibe-juice"
               ></div>
            </div>

            {/* AI Chat */}
            <div ref={chatScrollRef} className="absolute bottom-32 left-6 right-16 max-h-[40%] overflow-y-auto no-scrollbar space-y-2 pointer-events-none z-10">
               {chat.map(m => (
                 <div key={m.id} className="bg-black/40 backdrop-blur-md p-3 rounded-2xl border border-white/5 animate-in slide-in-from-left-4 duration-300 w-fit max-w-[90%]">
                    <span className="text-sky-400 text-[10px] font-black mr-2 uppercase tracking-tighter">{m.user}</span>
                    <span className="text-white text-xs font-bold leading-tight">{m.text}</span>
                 </div>
               ))}
            </div>

            {/* Bottom Actions */}
            <div className="absolute bottom-8 left-6 right-6 flex items-center justify-between z-20">
               <div className="flex gap-2">
                  <StreamMiniBtn icon="fa-wand-sparkles" color="text-pink-400" />
                  <StreamMiniBtn icon="fa-face-laugh-wink" color="text-yellow-400" />
               </div>
               <button 
                 onClick={stopCamera}
                 className="bg-rose-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl active:scale-95 transition-all hover:bg-rose-500"
               >
                 End Stream
               </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const StreamMiniBtn: React.FC<{ icon: string; color: string }> = ({ icon, color }) => (
  <button className="w-12 h-12 bg-black/60 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/10 active:scale-90 transition-transform">
     <i className={`fa-solid ${icon} ${color} text-xl`}></i>
  </button>
);

export default GoLive;
