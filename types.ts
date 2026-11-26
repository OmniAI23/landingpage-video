import { LucideIcon } from 'lucide-react';

export enum AspectRatio {
  LANDSCAPE = "16:9",
  PORTRAIT = "9:16",
  SQUARE = "1:1"
}

export type VideoDuration = 15 | 36 | 180 | 360 | 900 | 1260 | 1800 | 2700 | 3600;
export type AudioStyle = 'narrated' | 'single_character' | 'multi_character';
export type ConsistencyLevel = 'strict' | 'balanced' | 'creative';

export interface Template {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  defaultAspectRatio: AspectRatio;
  promptStyle: string;
}

export interface CharacterProfile {
  name: string;
  description: string;
  persona: string;
}

export interface StoryboardScene {
  id: number;
  title: string;
  subject: string;
  environment: string;
  action: string;
  camera: string;
  lighting: string;
  tone: string;
  duration?: number;
  technicalPrompt?: string; // Enriched by Cinematographer
  riskScore?: number;       // Enriched by Cinematographer
}

export interface ProjectMetadata {
  cast: CharacterProfile[];
  visualStyle: string;
  consistencyLevel: ConsistencyLevel;
  audioStyle: AudioStyle;
  theme: string;
  templateId?: string;
  duration?: number;
  isFree?: boolean;
}

export interface TimelineClip {
  id: string;
  sceneIndex: number;
  videoUrl: string;
  lastFrameBase64: string | null;
  visualPrompt: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  size: number;
  duration: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  type: 'info' | 'success' | 'error' | 'warning';
  created_at: string;
}
