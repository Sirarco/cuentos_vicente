
import { EmojiItem, ThemeConfig } from './types';

export const EMOJIS: EmojiItem[] = [
  // Animals & Sounds
  { emoji: '🐶', label: 'Guau guau', category: 'Animales' },
  { emoji: '🐱', label: 'Miau miau', category: 'Animales' },
  { emoji: '🐮', label: 'Muuuu', category: 'Animales' },
  { emoji: '🐷', label: 'Oink oink', category: 'Animales' },
  { emoji: '🦆', label: 'Cuac cuac', category: 'Animales' },
  { emoji: '🐝', label: 'Bzzz', category: 'Animales' },
  { emoji: '🦁', label: 'Grrr', category: 'Animales' },
  { emoji: '🐸', label: 'Croac', category: 'Animales' },
  
  // Nature/Magic
  { emoji: '🌙', label: 'Luna', category: 'Naturaleza' },
  { emoji: '⭐', label: 'Estrella', category: 'Naturaleza' },
  { emoji: '🌈', label: 'Arcoíris', category: 'Naturaleza' },
  { emoji: '🏰', label: 'Castillo', category: 'Naturaleza' },
  { emoji: '🌳', label: 'Árbol', category: 'Naturaleza' },
  { emoji: '🚀', label: 'Cohete', category: 'Naturaleza' },
  { emoji: '🌊', label: 'Ola', category: 'Naturaleza' },
  { emoji: '🍄', label: 'Hongo', category: 'Naturaleza' },

  // Learning (Numbers/Colors/Shapes)
  { emoji: '🔴', label: 'Rojo', category: 'Aprendizaje' },
  { emoji: '🔵', label: 'Azul', category: 'Aprendizaje' },
  { emoji: '🟡', label: 'Amarillo', category: 'Aprendizaje' },
  { emoji: '1️⃣', label: 'Uno', category: 'Aprendizaje' },
  { emoji: '2️⃣', label: 'Dos', category: 'Aprendizaje' },
  { emoji: '3️⃣', label: 'Tres', category: 'Aprendizaje' },
  { emoji: '🅰️', label: 'Letra A', category: 'Aprendizaje' },
  { emoji: '🧸', label: 'Osito', category: 'Aprendizaje' },
];

export const MAX_SELECTION = 3;

export const THEMES: ThemeConfig[] = [
  {
    id: 'space',
    name: 'Espacio',
    icon: '🚀',
    bgClass: 'bg-slate-950',
    cardClass: 'bg-indigo-900/40 border-indigo-400/50 backdrop-blur-md',
    textClass: 'text-indigo-100',
    accentClass: 'bg-yellow-400 text-slate-900',
  },
  {
    id: 'forest',
    name: 'Bosque',
    icon: '🌲',
    bgClass: 'bg-emerald-50',
    cardClass: 'bg-white border-emerald-200 shadow-emerald-100',
    textClass: 'text-emerald-900',
    accentClass: 'bg-emerald-600 text-white',
  },
  {
    id: 'ocean',
    name: 'Océano',
    icon: '🐙',
    bgClass: 'bg-sky-100',
    cardClass: 'bg-white/80 border-sky-300 shadow-sky-200 backdrop-blur-sm',
    textClass: 'text-sky-900',
    accentClass: 'bg-sky-600 text-white',
  }
];
