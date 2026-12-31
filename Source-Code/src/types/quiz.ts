export type Difficulty = 'easy' | 'medium' | 'hard';

export type CategoryId =
  | 'cs_fundamentals'
  | 'data_structures'
  | 'web_mobile'
  | 'ai_logic'
  | 'aptitude';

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
  questions: Question[];
  currentIndex: number;
  answers: AnswerRecord[];
  currentDifficulty: Difficulty;
  startedAt: string;
  completedAt?: string;
}
