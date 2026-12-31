import { AchievementBadge } from '../types';

export const ACHIEVEMENT_BADGES: readonly AchievementBadge[] = [
  {
    id: 'first_quiz',
    title: 'First Steps',
    description: 'Complete your first cultural quiz session.',
    icon: '🌱',
    rewardPoints: 25,
  },
  {
    id: 'daily_champion',
    title: 'Daily Challenger',
    description: 'Complete a Daily Cultural Speed Sprint.',
    icon: '⚡',
    rewardPoints: 50,
  },
  {
    id: 'streak_3',
    title: '3-Day Spark',
    description: 'Maintain a 3-day cultural learning streak.',
    icon: '🔥',
    rewardPoints: 75,
  },
  {
    id: 'heritage_scholar',
    title: 'Heritage Scholar',
    description: 'Answer 20+ questions with at least 80% accuracy.',
    icon: '👑',
    rewardPoints: 100,
  },
  {
    id: 'pathway_collector',
    title: 'Pathway Collector',
    description: 'Mark 3+ cultural topic guides as completed.',
    icon: '🏛️',
    rewardPoints: 60,
  },
  {
    id: 'curator',
    title: 'Cultural Curator',
    description: 'Save 3+ bookmarked cultural flashcards.',
    icon: '🔖',
    rewardPoints: 30,
  },
];
