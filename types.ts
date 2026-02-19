
export type ThemeType = 'space' | 'forest' | 'ocean';

export interface EmojiItem {
  emoji: string;
  label: string;
  category: string;
}

export interface StoryResult {
  text: string;
  imageUrl?: string;
  audioData?: string;
}

export enum AppState {
  THEME_SELECTION = 'THEME_SELECTION',
  SELECTING = 'SELECTING',
  GENERATING = 'GENERATING',
  READING = 'READING'
}

export interface ThemeConfig {
  id: ThemeType;
  name: string;
  icon: string;
  bgClass: string;
  cardClass: string;
  textClass: string;
  accentClass: string;
}
