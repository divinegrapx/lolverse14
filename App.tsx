
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProfile, Achievement, Mission, HumorDNA, Badge, Notification, Post } from './types';
import CaptionChaos from './components/modes/CaptionChaos';
import WrongAnswers from './components/modes/WrongAnswers';
import HotTakes from './components/modes/HotTakes';
import RelatableAF from './components/modes/RelatableAF';
import FakeFacts from './components/modes/FakeFacts';
import BlurIt from './components/modes/BlurIt';
import Overreact from './components/modes/Overreact';
import MemeRoulette from './components/modes/MemeRoulette';
import Soundboard from './components/modes/Soundboard';
import CartoonMe from './components/modes/CartoonMe';
import RoastBooth from './components/modes/RoastBooth';
import VideoLab from './components/modes/VideoLab';
import WhoIsThis from './components/modes/WhoIsThis';
import ComedyArena from './components/modes/ComedyArena';
import TheTrial from './components/modes/TheTrial';
import BrainRot from './components/modes/BrainRot';
import VibeCheck from './components/modes/VibeCheck';
import CursedKitchen from './components/modes/CursedKitchen';
import AuraNarrator from './components/modes/AuraNarrator';
import ChaosSteps from './components/modes/ChaosSteps';
import JesterWellness from './components/modes/JesterWellness';
import KringeCouncil from './components/modes/KringeCouncil';
import BrainrotLive from './components/modes/BrainrotLive';
import ChaosExchange from './components/modes/ChaosExchange';
import SoulmateMatcher from './components/modes/SoulmateMatcher';
import FitRoast from './components/modes/FitRoast';
import PetTalk from './components/modes/PetTalk';
import CursedLoot from './components/modes/CursedLoot';
import DadJokeDuel from './components/modes/DadJokeDuel';
import RizzAppraisal from './components/modes/RizzAppraisal';
import ChaosHoroscopes from './components/modes/ChaosHoroscopes';
import HeadlineChaos from './components/modes/HeadlineChaos';
import GoLive from './components/modes/GoLive';
import ProfileView from './components/ProfileView';
import DownloadView from './components/DownloadView';
import Layout from './components/Layout';
import IntroScreen from './components/IntroScreen';
import LevelUpOverlay from './components/LevelUpOverlay';
import AchievementToast from './components/AchievementToast';
import AuthScreen from './components/AuthScreen';
import HomeFeed from './components/HomeFeed';
import GamesHub from './components/GamesHub';
import FriendsView from './components/FriendsView';
import LiveRadio from './components/LiveRadio';
import Marketplace from './components/Marketplace';
import BrainrotStream from './components/BrainrotStream';
import ClansHub from './components/ClansHub';
import NotificationsView from './components/NotificationsView';
import { audio } from './services/audio';

const RANKS = ["Jester Initiate", "Comedy Cadet", "Satire Sergeant", "Chaos Captain", "Humor Hero", "Meme Monarch", "Legend of Laughter"];
const INITIAL_DNA: HumorDNA = { wit: 10, chaos: 10, drama: 10, logic: 10, relatability: 10 };

export const BADGES: Badge[] = [
  { id: 'early_jester', title: 'Early Jester', icon: 'fa-baby', color: 'text-sky-400', description: 'Joined the LOLVERSE in its alpha chaos.' },
  { id: 'caption_king', title: 'Caption King', icon: 'fa-crown', color: 'text-yellow-400', description: 'Submitted 50+ total captions. Pure creative energy.' },
  { id: 'wrong_legend', title: 'Wrong Answer Legend', icon: 'fa-comment-slash', color: 'text-emerald-400', description: 'Won 20+ rounds of Wrong Answers. Expert gaslighter.' },
  { id: 'meme_menace', title: 'Meme Menace', icon: 'fa-palette', color: 'text-pink-400', description: 'Created 25+ chaos remixes. A visual terrorist.' },
  { id: 'accuracy_god', title: 'Accuracy God', icon: 'fa-bolt', color: 'text-amber-400', description: '90%+ accuracy with 20+ attempts. Sees through the matrix.' },
  { id: 'chaos_catalyst', title: 'Chaos Catalyst', icon: 'fa-wind', color: 'text-purple-400', description: 'Generated 90%+ chaos energy. Physical movement master.' },
  { id: 'social_star', title: 'Social Star', icon: 'fa-star', color: 'text-indigo-400', description: 'Reached 50+ followers. The people love the madness.' }
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', title: 'First Caption', description: 'Submit your very first caption', icon: 'fa-comment-dots', unlocked: false, reward: 100, rarity: 'Common', requirement: { field: 'totalCaptions', threshold: 1 } },
  { id: 'a2', title: 'Caption King', description: 'Secure 5 legendary wins', icon: 'fa-crown', unlocked: false, reward: 500, rarity: 'Rare', requirement: { field: 'wins', threshold: 5 } },
  { id: 'a3', title: 'Drama Addict', description: 'Trigger 100 atomic meltdowns', icon: 'fa-face-angry', unlocked: false, reward: 1000, rarity: 'Epic', requirement: { field: 'totalMeltdowns', threshold: 100 } },
  { id: 'a4', title: 'Meme Lord', description: 'Create 10 chaotic remixes', icon: 'fa-wand-magic-sparkles', unlocked: false, reward: 750, rarity: 'Rare', requirement: { field: 'totalRemixes', threshold: 10 } },
  { id: 'a5', title: 'Streak Master', description: 'Maintain a 7-day chaos streak', icon: 'fa-calendar-check', unlocked: false, reward: 1200, rarity: 'Epic', requirement: { field: 'participationStreak', threshold: 7 } },
  { id: 'a6', title: 'Accuracy Ace', description: 'Reach 90% truth detection accuracy', icon: 'fa-target-shot', unlocked: false, reward: 1500, rarity: 'Legendary', requirement: { field: 'accuracy', threshold: 90 } },
  { id: 'a7', title: 'Wealthy Jester', description: 'Earn 1000 total laughs', icon: 'fa-coins', unlocked: false, reward: 200, rarity: 'Common', requirement: { field: 'laughs', threshold: 1000 } }
];

const DAILY_MISSIONS: Mission[] = [
  { id: 'm1', title: 'Caption King', description: 'Submit 5 captions today', target: 5, current: 0, reward: 200, xpReward: 100, completed: false, claimed: false, icon: 'fa-wand-magic-sparkles', field: 'dailyCaptions' },
  { id: 'm2', title: 'Liar Paradox', description: 'Win 2 rounds of Wrong Answers', target: 2, current: 0, reward: 300, xpReward: 150, completed: false, claimed: false, icon: 'fa-comment-slash', field: 'dailyWrongAnswerWins' },
  { id: 'm3', title: 'Vibe Connector', description: 'React to 10 RelatableAF posts', target: 10, current: 0, reward: 150, xpReward: 75, completed: false, claimed: false, icon: 'fa-heart-pulse', field: 'dailyRelatableReactions' }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'reward', title: 'CRITICAL RIZZ', message: 'You earned 500 bonus laughs for your high accuracy streak!', timestamp: Date.now() - 3600000, read: false },
  { id: 'n2', type: 'roast', title: 'DRAMA ALERT', message: '@MemeKing just roasted your latest fit in the arena.', timestamp: Date.now() - 7200000, read: false, userAvatar: 'https://picsum.photos/seed/mk/100', actionUrl: '/games/arena' },
  { id: 'n3', type: 'achievement', title: 'LEGEND STATUS', message: 'You unlocked the "Chaos Catalyst" badge!', timestamp: Date.now() - 86400000, read: true }
];

const INITIAL_POSTS: Post[] = [
  { id: 'up1', userId: 'user_123', username: 'ChaosGamer42', userAvatar: 'https://picsum.photos/seed/funny/200', type: 'text', content: 'Just joined the LOLVERSE. My aura is currently at 420%.', caption: 'The beginning of an era.', likes: 12, comments: [], timestamp: Date.now() - 500000, hasLiked: false }
];

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('lolverse_auth') === 'true');
  const [showLevelUp, setShowLevelUp] = useState<number | null>(null);
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('lolverse_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn("Storage corrupted, resetting session.");
    }
    return {
      id: 'user_123',
      username: 'ChaosGamer42',
      avatar: 'https://picsum.photos/seed/funny/200',
      bio: 'Professional internet roaster. Here for the laughs, stayed for the absolute chaos. 🤡🔥',
      laughs: 1240,
      wins: 12,
      participationStreak: 7,
      winStreak: 4,
      maxWinStreak: 8,
      lastActiveDate: new Date().toISOString(),
      followers: 124,
      following: 89,
      level: 1,
      exp: 0,
      rankTitle: RANKS[0],
      badges: ['early_jester'],
      achievements: INITIAL_ACHIEVEMENTS,
      missions: DAILY_MISSIONS,
      humorDNA: INITIAL_DNA,
      posts: INITIAL_POSTS,
      notifications: MOCK_NOTIFICATIONS,
      friendRequests: [],
      totalCaptions: 0,
      totalRemixes: 0,
      totalMeltdowns: 0,
      totalWrongAnswerWins: 0,
      accuracy: 0,
      totalAttempts: 0,
      dailyCaptions: 0,
      dailyWrongAnswerWins: 0,
      dailyRelatableReactions: 0,
      dailyMissionsBonusClaimed: false,
      believedLiesLeaderboard: [],
      submittedLies: 0,
      guessStreak: 0,
      bestGuessStreak: 0,
      arenaElo: 1000,
      dailySteps: 0,
      totalSteps: 0,
      chaosEnergy: 0,
      waterIntake: 0,
      activeBets: 0,
      profileTheme: 'midnight'
    };
  });

  // Achievement Logic Effect
  useEffect(() => {
    let changed = false;
    let earnedLaughs = 0;
    let newestUnlock: Achievement | null = null;

    const updatedAchievements = user.achievements.map(ach => {
      if (!ach.unlocked && ach.requirement) {
        const userValue = user[ach.requirement.field as keyof UserProfile];
        if (typeof userValue === 'number' && userValue >= ach.requirement.threshold) {
          changed = true;
          earnedLaughs += ach.reward;
          newestUnlock = { ...ach, unlocked: true };
          return newestUnlock;
        }
      }
      return ach;
    });

    if (changed) {
      setUser(prev => ({
        ...prev,
        achievements: updatedAchievements,
        laughs: prev.laughs + earnedLaughs,
        exp: prev.exp + (earnedLaughs / 2)
      }));
      if (newestUnlock) {
        setUnlockedAchievement(newestUnlock);
        audio.playWin();
      }
    }
  }, [
    user.totalCaptions, 
    user.wins, 
    user.totalMeltdowns, 
    user.totalRemixes, 
    user.participationStreak, 
    user.accuracy, 
    user.laughs
  ]);

  // Badge Logic Effect
  useEffect(() => {
    const newBadgeIds: string[] = [...user.badges];
    let changed = false;

    const check = (id: string, condition: boolean) => {
      if (condition && !newBadgeIds.includes(id)) {
        newBadgeIds.push(id);
        changed = true;
        audio.playTaDa();
      }
    };

    check('caption_king', user.totalCaptions >= 50);
    check('wrong_legend', user.totalWrongAnswerWins >= 20);
    check('meme_menace', user.totalRemixes >= 25);
    check('accuracy_god', user.accuracy >= 90 && user.totalAttempts >= 20);
    check('chaos_catalyst', user.chaosEnergy >= 90);
    check('social_star', user.followers >= 50);

    if (changed) {
      setUser(prev => ({ ...prev, badges: newBadgeIds }));
    }
  }, [user.totalCaptions, user.totalWrongAnswerWins, user.totalRemixes, user.accuracy, user.totalAttempts, user.chaosEnergy, user.followers]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      audio.playTaDa();
    };
    const handleOffline = () => {
      setIsOnline(false);
      audio.playBuzz();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const today = new Date().toDateString();
    const lastActive = new Date(user.lastActiveDate).toDateString();
    
    if (today !== lastActive) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const wasConsecutive = yesterday.toDateString() === lastActive;
      
      setUser(prev => ({
        ...prev,
        dailyCaptions: 0,
        dailyWrongAnswerWins: 0,
        dailyRelatableReactions: 0,
        dailySteps: 0,
        waterIntake: 0,
        lastActiveDate: new Date().toISOString(),
        participationStreak: wasConsecutive ? prev.participationStreak + 1 : 1,
        missions: DAILY_MISSIONS.map(m => ({ ...m, current: 0, completed: false, claimed: false })),
      }));
    }
  }, []);

  const prevLevelRef = useRef(user.level);
  useEffect(() => {
    const calculatedLevel = Math.floor(user.exp / 1000) + 1;
    if (calculatedLevel > prevLevelRef.current) {
      audio.playTaDa();
      setShowLevelUp(calculatedLevel);
      setUser(prev => ({ 
        ...prev, 
        level: calculatedLevel, 
        rankTitle: RANKS[Math.min(calculatedLevel - 1, RANKS.length - 1)],
        exp: prev.exp + 100 
      }));
      prevLevelRef.current = calculatedLevel;
    }
  }, [user.exp]);

  useEffect(() => {
    try {
      localStorage.setItem('lolverse_user', JSON.stringify(user));
      localStorage.setItem('lolverse_auth', isLoggedIn.toString());
    } catch (e) {
      console.warn("Storage quota exceeded. Profile changes might not persist.");
    }
  }, [user, isLoggedIn]);

  if (showIntro) return <IntroScreen onComplete={() => setShowIntro(false)} />;
  if (!isLoggedIn) return <AuthScreen onLogin={() => setIsLoggedIn(true)} />;

  return (
    <HashRouter>
      <Layout user={user} isOnline={isOnline}>
        {showLevelUp && <LevelUpOverlay level={showLevelUp} onClose={() => setShowLevelUp(null)} />}
        {unlockedAchievement && <AchievementToast achievement={unlockedAchievement} onClose={() => setUnlockedAchievement(null)} />}
        <Routes>
          <Route path="/" element={<HomeFeed user={user} setUser={setUser} />} />
          <Route path="/stream" element={<BrainrotStream user={user} setUser={setUser} />} />
          <Route path="/clans" element={<ClansHub user={user} setUser={setUser} />} />
          <Route path="/games" element={<GamesHub />} />
          <Route path="/marketplace" element={<Marketplace user={user} setUser={setUser} />} />
          <Route path="/radio" element={<LiveRadio user={user} />} />
          <Route path="/video-lab" element={<VideoLab user={user} setUser={setUser} />} />
          <Route path="/notifications" element={<NotificationsView user={user} setUser={setUser} />} />
          <Route path="/games/roast" element={<RoastBooth user={user} setUser={setUser} />} />
          <Route path="/games/cartoon" element={<CartoonMe user={user} setUser={setUser} />} />
          <Route path="/games/caption" element={<CaptionChaos user={user} setUser={setUser} />} />
          <Route path="/games/whoisthis" element={<WhoIsThis user={user} setUser={setUser} />} />
          <Route path="/games/arena" element={<ComedyArena user={user} setUser={setUser} />} />
          <Route path="/games/trial" element={<TheTrial user={user} setUser={setUser} />} />
          <Route path="/games/brainrot" element={<BrainRot user={user} setUser={setUser} />} />
          <Route path="/games/vibecheck" element={<VibeCheck user={user} setUser={setUser} />} />
          <Route path="/games/kitchen" element={<CursedKitchen user={user} setUser={setUser} />} />
          <Route path="/games/aura" element={<AuraNarrator user={user} setUser={setUser} />} />
          <Route path="/games/steps" element={<ChaosSteps user={user} setUser={setUser} />} />
          <Route path="/games/wellness" element={<JesterWellness user={user} setUser={setUser} />} />
          <Route path="/games/kringe" element={<KringeCouncil user={user} setUser={setUser} />} />
          <Route path="/games/brainrotlive" element={<BrainrotLive user={user} setUser={setUser} />} />
          <Route path="/games/exchange" element={<ChaosExchange user={user} setUser={setUser} />} />
          <Route path="/games/soulmate" element={<SoulmateMatcher user={user} setUser={setUser} />} />
          <Route path="/games/fitroast" element={<FitRoast user={user} setUser={setUser} />} />
          <Route path="/games/pettalk" element={<PetTalk user={user} setUser={setUser} />} />
          <Route path="/games/cursedloot" element={<CursedLoot user={user} setUser={setUser} />} />
          <Route path="/games/dadjoke" element={<DadJokeDuel user={user} setUser={setUser} />} />
          <Route path="/games/rizz" element={<RizzAppraisal user={user} setUser={setUser} />} />
          <Route path="/games/horoscope" element={<ChaosHoroscopes user={user} setUser={setUser} />} />
          <Route path="/games/headline" element={<HeadlineChaos user={user} setUser={setUser} />} />
          <Route path="/games/golive" element={<GoLive user={user} setUser={setUser} />} />
          <Route path="/wrong-answers" element={<WrongAnswers user={user} setUser={setUser} />} />
          <Route path="/fake-facts" element={<FakeFacts user={user} setUser={setUser} />} />
          <Route path="/blur-it" element={<BlurIt user={user} setUser={setUser} />} />
          <Route path="/roulette" element={<MemeRoulette user={user} setUser={setUser} />} />
          <Route path="/overreact" element={<Overreact user={user} setUser={setUser} />} />
          <Route path="/hot-takes" element={<HotTakes user={user} setUser={setUser} />} />
          <Route path="/relatable" element={<RelatableAF user={user} setUser={setUser} />} />
          <Route path="/soundboard" element={<Soundboard user={user} setUser={setUser} />} />
          <Route path="/friends" element={<FriendsView user={user} setUser={setUser} />} />
          <Route path="/profile" element={<ProfileView user={user} setUser={setUser} />} />
          <Route path="/download" element={<DownloadView installPrompt={null} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
