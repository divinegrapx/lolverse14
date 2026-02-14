
import React from 'react';
import { UserProfile, Notification } from '../types';
import { audio } from '../services/audio';
import { useNavigate } from 'react-router-dom';

interface Props {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
}

const NotificationsView: React.FC<Props> = ({ user, setUser }) => {
  const navigate = useNavigate();

  const markAllRead = () => {
    audio.playPop();
    setUser(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => ({ ...n, read: true }))
    }));
  };

  const handleAction = (notif: Notification) => {
    audio.playPop();
    setUser(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => n.id === notif.id ? { ...n, read: true } : n)
    }));
    if (notif.actionUrl) navigate(notif.actionUrl);
  };

  const clearNotifications = () => {
    audio.playSlideWhistle();
    setUser(prev => ({ ...prev, notifications: [] }));
  };

  return (
    <div className="p-4 space-y-6 pb-32 animate-in fade-in duration-500 max-w-lg mx-auto">
      <div className="flex items-center justify-between py-4">
        <div>
           <h2 className="text-3xl font-fun font-bold text-white tracking-tighter uppercase">CHAOS <span className="text-sky-400">ALERTS</span></h2>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.4em]">Your Dopamine Feed</p>
        </div>
        <div className="flex gap-2">
           <button onClick={markAllRead} className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors border border-white/5 shadow-lg active:scale-90">
             <i className="fa-solid fa-check-double text-xs"></i>
           </button>
           <button onClick={clearNotifications} className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors border border-white/5 shadow-lg active:scale-90">
             <i className="fa-solid fa-trash-can text-xs"></i>
           </button>
        </div>
      </div>

      <div className="space-y-3">
        {user.notifications.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4 opacity-40">
             <div className="w-24 h-24 rounded-full bg-slate-800 flex items-center justify-center text-4xl text-slate-600 border-4 border-dashed border-slate-700">
               <i className="fa-solid fa-bell-slash"></i>
             </div>
             <p className="text-sm font-bold uppercase tracking-widest text-white">Silence is Boring</p>
             <p className="text-[10px] uppercase tracking-widest text-slate-400 max-w-[200px]">Go post some chaos to trigger the world!</p>
          </div>
        ) : (
          user.notifications.map((notif, i) => (
            <div 
              key={notif.id}
              onClick={() => handleAction(notif)}
              className={`p-5 rounded-[2.5rem] border-2 transition-all cursor-pointer group flex items-center gap-4 relative overflow-hidden ${notif.read ? 'bg-slate-900/40 border-white/5 opacity-60' : 'bg-slate-800 border-sky-500/30 shadow-xl shadow-sky-500/5'}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {!notif.read && <div className="absolute top-0 left-0 w-1 h-full bg-sky-400 shadow-[0_0_10px_#38bdf8]"></div>}
              
              <div className="relative shrink-0">
                {notif.userAvatar ? (
                  <img src={notif.userAvatar} className="w-12 h-12 rounded-2xl object-cover border-2 border-slate-700 group-hover:scale-110 transition-transform" alt="" />
                ) : (
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg ${getNotifColor(notif.type)} text-white`}>
                    <i className={`fa-solid ${getNotifIcon(notif.type)}`}></i>
                  </div>
                )}
                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[8px] border-2 border-slate-900 shadow-md ${getNotifColor(notif.type)} text-white`}>
                   <i className={`fa-solid ${getNotifIcon(notif.type)}`}></i>
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-black text-white uppercase tracking-tight truncate">{notif.title}</h4>
                <p className="text-xs text-slate-400 leading-tight line-clamp-2">{notif.message}</p>
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-1.5">{new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>

              {!notif.read && <div className="w-2 h-2 bg-sky-400 rounded-full animate-pulse shadow-[0_0_10px_#38bdf8]"></div>}
            </div>
          ))
        )}
      </div>

      <div className="pt-8 border-t border-white/5">
         <div className="bg-gradient-to-r from-sky-500/10 to-transparent p-6 rounded-[2.5rem] border border-sky-400/20 text-center space-y-3">
            <p className="text-[10px] font-black text-sky-400 uppercase tracking-[0.3em]">Pro Tip</p>
            <p className="text-xs text-slate-300 font-medium leading-relaxed italic">"Turn on Push Notifications in your device settings to never miss a roast in real-time!"</p>
         </div>
      </div>
    </div>
  );
};

const getNotifIcon = (type: Notification['type']) => {
  switch (type) {
    case 'like': return 'fa-heart';
    case 'achievement': return 'fa-trophy';
    case 'invite': return 'fa-envelope-open-text';
    case 'reward': return 'fa-coins';
    case 'roast': return 'fa-fire';
    default: return 'fa-bell';
  }
};

const getNotifColor = (type: Notification['type']) => {
  switch (type) {
    case 'like': return 'bg-rose-500';
    case 'achievement': return 'bg-yellow-500';
    case 'invite': return 'bg-sky-500';
    case 'reward': return 'bg-emerald-500';
    case 'roast': return 'bg-orange-600';
    default: return 'bg-slate-700';
  }
};

export default NotificationsView;
