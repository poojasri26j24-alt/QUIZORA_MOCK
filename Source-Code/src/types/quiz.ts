export type Difficulty = 'easy' | 'medium' | 'hard';

export type CategoryId =
  | 'indian_culture'
  | 'tamil_culture'
  | 'world_culture'
  | 'festivals'
  | 'art_dance'
  | 'heritage'
  | 'food'
  | 'monuments'
  | 'languages'
  | 'famous_personalities';

export type QuizMode =
  | 'standard'
  | 'smart_adaptive'
  | 'weak_topic_review'
  | 'timed_sprint';

export interface QuizCategory {
  id: CategoryId;
  title: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  regionTag: string;
  imageUrl: string;
}

export interface CategoryLearningGuide {
  categoryId: CategoryId;
  introduction: string;
  historicalFacts: readonly string[];
  examples: readonly string[];
  didYouKnow: string;
  relatedCategoryIds: readonly CategoryId[];
}

export interface Question {
  id: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
  tags: readonly string[];
}

export interface AnswerRecord {
  questionId: string;
  categoryId: CategoryId;
  difficulty: Difficulty;
  selectedIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
  answeredAt: string;
}

export interface QuizSession {
  id: string;
  mode: QuizMode;
  categoryId: CategoryId | 'mixed';
  difficultyFilter?: Difficulty | 'all';
  topicTag?: string | 'all';
  questions: Question[];
  currentIndex: number;
  answers: AnswerRecord[];
  draftSelections: Record<string, number>;
  currentDifficulty: Difficulty;
  startedAt: string;
  completedAt?: string;
}
