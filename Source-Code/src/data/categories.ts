import { QuizCategory } from '../types';

export const QUIZ_CATEGORIES: readonly QuizCategory[] = [
  {
    id: 'cs_fundamentals',
    title: 'CS Fundamentals',
    subtitle: 'OS, Networks & Architecture',
    icon: 'CPU',
    accentColor: '#4F46E5',
  },
  {
    id: 'data_structures',
    title: 'Data Structures',
    subtitle: 'Trees, Graphs & Complexity',
    icon: 'DS',
    accentColor: '#0EA5E9',
  },
  {
    id: 'web_mobile',
    title: 'Web & Mobile',
    subtitle: 'React Native, TypeScript & APIs',
    icon: 'APP',
    accentColor: '#10B981',
  },
  {
    id: 'ai_logic',
    title: 'AI & Logic',
    subtitle: 'ML Basics, Reasoning & Search',
    icon: 'AI',
    accentColor: '#F59E0B',
  },
  {
    id: 'aptitude',
    title: 'Quick Aptitude',
    subtitle: 'Patterns, Probability & Speed',
    icon: 'IQ',
    accentColor: '#EC4899',
  },
];
