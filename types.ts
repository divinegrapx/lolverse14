
export enum GameMode {
  CAPTION_CHAOS = 'CAPTION_CHAOS',
  WRONG_ANSWERS = 'WRONG_ANSWERS',
  FAKE_FACTS = 'FAKE_FACTS',
  OVERREACT = 'OVERREACT',
  RELATABLE_AF = 'RELATABLE_AF',
  HOT_TAKES = 'HOT_TAKES',
  BLUR_IT = 'BLUR_IT',
  MEME_ROULETTE = 'MEME_ROULETTE',
  SOUNDBOARD = 'SOUNDBOARD',
  ROAST_BOOTH = 'ROAST_BOOTH',
  WHO_IS_THIS = 'WHO_IS_THIS',
  LIVE_RADIO = 'LIVE_RADIO',
  COMEDY_ARENA = 'COMEDY_ARENA',
  THE_TRIAL = 'THE_TRIAL',
  BRAIN_ROT = 'BRAIN_ROT',
  VIBE_CHECK = 'VIBE_CHECK',
  CURSED_KITCHEN = 'CURSED_KITCHEN',
  AURA_NARRATOR = 'AURA_NARRATOR',
  CHAOS_STEPS = 'CHAOS_STEPS',
  JESTER_WELLNESS = 'JESTER_WELLNESS',
  KRINGE_COUNCIL = 'KRINGE_COUNCIL',
  BRAINROT_LIVE = 'BRAINROT_LIVE',
  CHAOS_EXCHANGE = 'CHAOS_EXCHANGE',
  SOULMATE_MATCHER = 'SOULMATE_MATCHER',
  CURSED_FUSION = 'CURSED_FUSION',
  AURA_POLYGRAPH = 'AURA_POLYGRAPH',
  JESTER_SCRIPTS = 'JESTER_SCRIPTS',
  DAD_JOKE_DUEL = 'DAD_JOKE_DUEL',
  FIT_ROAST = 'FIT_ROAST',
  PET_TALK = 'PET_TALK',
  CURSED_LOOT = 'CURSED_LOOT',
  RIZZ_APPRAISAL = 'RIZZ_APPRAISAL',
  CHAOS_HOROSCOPES = 'CHAOS_HOROSCOPES',
  HEADLINE_CHAOS = 'HEADLINE_CHAOS',
  GO_LIVE = 'GO_LIVE'
}

export type ChaosEffect = 'glitch' | 'fire' | 'sparkles' | 'rainbow' | 'none';

export type ProfileTheme = 'midnight' | 'rose' | 'emerald' | 'gold' | 'violet' | 'acid' | 'vaporwave';

export interface Gift {
  id: string;
  type: 'tomato' | 'crown' | 'fire' | 'skull';
  senderName: string;
}

export interface Clan {
  id: string;
  name: string;
  tag: string;
  logo: string;
  memberCount: number;
  totalLaughs: number;
  rank: number;
}

export interface Notification {
  id: string;
  type: 'like' | 'achievement' | 'invite' | 'reward' | 'roast';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  userAvatar?: string;
  actionUrl?: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  type: 'image' | 'text' | 'poll' | 'video';
  content: string; 
  caption?: string;
  likes: number;
  comments: Comment[];
  timestamp: number;
  gameMode?: GameMode;
  hasLiked?: boolean;
  gifts?: Gift[];
  chaosEffect?: ChaosEffect;
  isTrending?: boolean;
  betCount?: number;
  isAd?: boolean;
  adLink?: string;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  timestamp: number;
  voiceUrl?: string;
  voiceCharacter?: string;
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  color: string;
  description: string;
}

export interface UserProfile {
  id: string;
  username: string;
  avatar: string;
  banner?: string;
  bio: string;
  laughs: number;
  wins: number;
  participationStreak: number;
  winStreak: number;
  maxWinStreak: number;
  lastActiveDate: string; 
  followers: number;
  following: number;
  level: number;
  exp: number;
  rankTitle: string;
  badges: string[]; // Store badge IDs
  achievements: Achievement[];
  missions: Mission[];
  humorDNA: HumorDNA;
  posts: Post[];
  notifications: Notification[];
  friendRequests: FriendRequest[];
  totalCaptions: number;
  totalRemixes: number;
  totalMeltdowns: number;
  totalWrongAnswerWins: number;
  accuracy: number;
  totalAttempts: number;
  dailyCaptions: number;
  dailyWrongAnswerWins: number;
  dailyRelatableReactions: number;
  dailyMissionsBonusClaimed: boolean;
  believedLiesLeaderboard: BelievedLie[];
  submittedLies: number;
  guessStreak: number;
  bestGuessStreak: number;
  arenaElo: number;
  dailySteps: number;
  totalSteps: number;
  chaosEnergy: number;
  waterIntake: number;
  clanId?: string;
  activeBets: number;
  profileTheme: ProfileTheme;
}

export interface Achievement { 
  id: string; 
  title: string; 
  description: string; 
  icon: string; 
  unlocked: boolean; 
  reward: number; 
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary'; 
  requirement?: { field: keyof UserProfile; threshold: number; }; 
}

export interface Mission { 
  id: string; 
  title: string; 
  description: string; 
  target: number; 
  current: number; 
  reward: number; 
  xpReward: number; 
  completed: boolean; 
  claimed: boolean; 
  icon: string; 
  field: keyof UserProfile; 
}

export interface HumorDNA { wit: number; chaos: number; drama: number; logic: number; relatability: number; }
export interface FriendRequest { id: string; fromUserId: string; fromUsername: string; fromAvatar: string; status: 'pending' | 'accepted' | 'declined'; }
export interface BelievedLie { id: string; statement: string; beliefCount: number; totalViews: number; author: string; }
export interface RelatablePost { id: string; text: string; reactions: { same: number; whyMe: number; noWay: number; }; }
export interface WrongAnswerGame { id: string; question: string; answers: { id: string; text: string; votes: number }[]; }
export interface Caption { id: string; userId: string; username: string; userAvatar?: string; text: string; votes: number; }

export interface DadJoke {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  joke: string;
  groans: number;
  timestamp: number;
}
