import { 
  Sparkles, Mic, Film, Laugh, LayoutTemplate, User 
} from 'lucide-react';
import { Template, AspectRatio, VideoDuration } from './types';

export const TEMPLATES: Template[] = [
  {
    id: 'tiktok-viral',
    name: 'Viral Short/Reel',
    description: 'Fast-paced content for Facebook Reels, Instagram, TikTok, and YouTube Shorts.',
    icon: Sparkles,
    defaultAspectRatio: AspectRatio.PORTRAIT,
    promptStyle: "Create a viral, high-energy video narrative with quick cuts and engaging visual hooks."
  },
  {
    id: 'motivational-speaker',
    name: 'Motivational Speaker',
    description: 'Inspiring speeches with powerful visuals and confident delivery.',
    icon: Mic,
    defaultAspectRatio: AspectRatio.PORTRAIT,
    promptStyle: "Create a powerful motivational speech video. Focus on the speaker's confident body language, expressive hand gestures, and engaging eye contact. The lighting should be warm and uplifting."
  },
  {
    id: 'cinematic',
    name: 'Cinematic Movie',
    description: 'Dramatic lighting, wide angles, and emotional storytelling.',
    icon: Film,
    defaultAspectRatio: AspectRatio.LANDSCAPE,
    promptStyle: "Create a cinematic masterpiece with dramatic lighting, wide shots, and emotional depth."
  },
  {
    id: 'comedy-skit',
    name: 'Comedy Skit',
    description: 'Humorous sketches with visual gags and punchlines.',
    icon: Laugh,
    defaultAspectRatio: AspectRatio.LANDSCAPE,
    promptStyle: "Create a humorous comedy skit with clear setups, visual gags, and comedic timing. Focus on character expressions and awkward or funny situations."
  },
  {
    id: 'commercial',
    name: 'Product Ad',
    description: 'Clean, focused visuals highlighting features and benefits.',
    icon: LayoutTemplate,
    defaultAspectRatio: AspectRatio.PORTRAIT,
    promptStyle: "Create a high-end commercial advertisement focusing on visual appeal and desire."
  },
  {
    id: 'vlog',
    name: 'Influencer Vlog',
    description: 'Personal, POV style content following a character\'s day.',
    icon: User,
    defaultAspectRatio: AspectRatio.PORTRAIT,
    promptStyle: "Create a personal vlog-style narrative, intimate and relatable."
  }
];

export const DURATIONS: VideoDuration[] = [36, 180, 360, 900, 1260, 1800, 2700, 3600];

export const THEMES = [
  'Africa', 
  'Traditional Africa', 
  'America', 
  'Europe', 
  'Asia', 
  'Middle East', 
  'Arab',
  'Cyberpunk',
  'Vintage 70s'
];
