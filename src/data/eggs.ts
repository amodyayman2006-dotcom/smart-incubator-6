import type { EggSpec } from '../types';

// Illustrative, configurable values (see Settings). Not veterinary advice.
export const EGGS: EggSpec[] = [
  { id: 'chicken',   ar: 'الدجاج',        en: 'Chicken',   days: 21, approxDays: false, temp: 37.5, approxTemp: false, humMin: 50, humMax: 55 },
  { id: 'duck',      ar: 'البط',          en: 'Duck',      days: 28, approxDays: false, temp: 37.5, approxTemp: true,  humMin: 50, humMax: 55 },
  { id: 'turkey',    ar: 'الديك الرومي',  en: 'Turkey',    days: 28, approxDays: false, temp: 37.5, approxTemp: true,  humMin: 50, humMax: 55 },
  { id: 'goose',     ar: 'الإوز',         en: 'Goose',     days: 30, approxDays: false, temp: 37.5, approxTemp: true,  humMin: 50, humMax: 55 },
  { id: 'quail',     ar: 'السمان',        en: 'Quail',     days: 17, approxDays: false, temp: 37.5, approxTemp: true,  humMin: 45, humMax: 55 },
  { id: 'lovebird',  ar: 'طيور الروز',    en: 'Lovebird',  days: 23, approxDays: true,  temp: 37.2, approxTemp: true,  humMin: 50, humMax: 55 },
  { id: 'cockatiel', ar: 'الكوكتيل',      en: 'Cockatiel', days: 19, approxDays: true,  temp: 37.2, approxTemp: true,  humMin: 50, humMax: 55 },
];

export const getEgg = (id: string) => EGGS.find((e) => e.id === id) ?? EGGS[0];
export const DAY_MS = 86_400_000;
