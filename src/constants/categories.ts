import type { ServiceCategory } from '@/types';

export const CATEGORIES: ServiceCategory[] = [
  { id: 'ganesh-puja', name: 'Ganesh Puja', tagline: 'New beginnings', icon: 'elephant', keywords: ['ganesha', 'vinayaka', 'chaturthi'] },
  { id: 'satyanarayan-puja', name: 'Satyanarayan Puja', tagline: 'Family blessings', icon: 'book-open-page-variant', keywords: ['satyanarayana', 'katha', 'vratam'] },
  { id: 'griha-pravesh', name: 'Griha Pravesh', tagline: 'Housewarming', icon: 'home-heart', keywords: ['house', 'housewarming', 'gruhapravesam', 'vastu'] },
  { id: 'wedding-rituals', name: 'Wedding Rituals', tagline: 'Vivah ceremonies', icon: 'ring', keywords: ['marriage', 'vivah', 'wedding', 'kalyanam'] },
  { id: 'rudrabhishekam', name: 'Rudrabhishekam', tagline: 'Shiva abhishekam', icon: 'water', keywords: ['shiva', 'rudra', 'abhishek'] },
  { id: 'naming-ceremony', name: 'Naming Ceremony', tagline: 'Namakarana', icon: 'baby-face-outline', keywords: ['baby', 'namakarana', 'barasala', 'child'] },
  { id: 'homam-havan', name: 'Homam & Havan', tagline: 'Sacred fire rituals', icon: 'fire', keywords: ['homam', 'havan', 'yagna', 'fire'] },
  { id: 'shraddha-rituals', name: 'Shraddha & Ancestral Rituals', tagline: 'Honour ancestors', icon: 'candle', keywords: ['shraddha', 'pitru', 'ancestors', 'tarpanam'] },
];

export const getCategory = (id: string): ServiceCategory | undefined => CATEGORIES.find((c) => c.id === id);
