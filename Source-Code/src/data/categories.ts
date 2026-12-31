import { QuizCategory } from '../types';

export const QUIZ_CATEGORIES: readonly QuizCategory[] = [
  {
    id: 'world_heritage',
    title: 'World Heritage',
    subtitle: 'Ancient Civilizations & Landmarks',
    icon: '🏛️',
    accentColor: '#6366F1',
    regionTag: 'Global',
  },
  {
    id: 'languages_scripts',
    title: 'Languages & Scripts',
    subtitle: 'Calligraphy, Alphabets & Origins',
    icon: '📜',
    accentColor: '#0EA5E9',
    regionTag: 'Linguistics',
  },
  {
    id: 'arts_architecture',
    title: 'Arts & Architecture',
    subtitle: 'Temples, Frescoes & Sacred Geometry',
    icon: '🎨',
    accentColor: '#F59E0B',
    regionTag: 'Aesthetics',
  },
  {
    id: 'culinary_traditions',
    title: 'Culinary Traditions',
    subtitle: 'Spice Routes, Tea Rituals & Feasts',
    icon: '🍵',
    accentColor: '#10B981',
    regionTag: 'Gastronomy',
  },
  {
    id: 'festivals_folklore',
    title: 'Festivals & Folklore',
    subtitle: 'Equinoxes, Myths & Living Traditions',
    icon: '🏮',
    accentColor: '#EC4899',
    regionTag: 'Traditions',
  },
];
