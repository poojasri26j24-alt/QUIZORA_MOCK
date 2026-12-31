import {
  EXPANDED_CATEGORIES,
  EXPANDED_GUIDES,
  EXPANDED_QUESTIONS,
  LEARNING_GUIDES,
  QUESTION_BANK,
  QUIZ_CATEGORIES,
} from '../data';
import { CategoryLearningGuide, Question, QuizCategory } from '../types';

export interface ContentPack {
  categories?: readonly QuizCategory[];
  learningGuides?: readonly CategoryLearningGuide[];
  questions?: readonly Question[];
}

export interface ContentValidationResult {
  addedCategories: number;
  addedGuides: number;
  addedQuestions: number;
  errors: string[];
}

const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

let dynamicCategories: QuizCategory[] = [...QUIZ_CATEGORIES, ...EXPANDED_CATEGORIES];
let dynamicGuides: CategoryLearningGuide[] = [...LEARNING_GUIDES, ...EXPANDED_GUIDES];
let dynamicQuestions: Question[] = [...QUESTION_BANK, ...EXPANDED_QUESTIONS];

export function validateCategory(cat: QuizCategory): string | null {
  if (!cat.id?.trim()) return 'Category id is required';
  if (!cat.title?.trim()) return `Category ${cat.id}: title is required`;
  if (!cat.subtitle?.trim()) return `Category ${cat.id}: subtitle is required`;
  if (!cat.icon?.trim()) return `Category ${cat.id}: icon is required`;
  return null;
}

export function validateLearningGuide(guide: CategoryLearningGuide): string | null {
  if (!guide.categoryId?.trim()) return 'Guide categoryId is required';
  if (!guide.introduction?.trim()) return `Guide ${guide.categoryId}: introduction is required`;
  if (!guide.historicalFacts || guide.historicalFacts.length === 0) {
    return `Guide ${guide.categoryId}: at least 1 historical fact is required`;
  }
  if (!guide.examples || guide.examples.length === 0) {
    return `Guide ${guide.categoryId}: at least 1 example is required`;
  }
  if (!guide.didYouKnow?.trim()) return `Guide ${guide.categoryId}: didYouKnow is required`;
  return null;
}

export function validateQuestion(q: Question): string | null {
  if (!q.id?.trim()) return 'Question id is required';
  if (!q.categoryId?.trim()) return `Question ${q.id}: categoryId is required`;
  if (!VALID_DIFFICULTIES.has(q.difficulty)) {
    return `Question ${q.id}: invalid difficulty "${q.difficulty}"`;
  }
  if (!q.prompt?.trim()) return `Question ${q.id}: prompt is required`;
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    return `Question ${q.id}: exactly 4 options are required`;
  }
  if (q.options.some((opt) => !opt?.trim())) {
    return `Question ${q.id}: all 4 options must be non-empty`;
  }
  if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
    return `Question ${q.id}: correctIndex out of range`;
  }
  if (!q.explanation?.trim()) return `Question ${q.id}: explanation is required`;
  if (!q.tags || q.tags.length === 0) return `Question ${q.id}: at least 1 tag is required`;
  return null;
}

export function registerContentPack(pack: ContentPack): ContentValidationResult {
  const errors: string[] = [];
  let addedCategories = 0;
  let addedGuides = 0;
  let addedQuestions = 0;

  if (pack.categories) {
    const existingIds = new Set(dynamicCategories.map((c) => c.id));
    for (const cat of pack.categories) {
      const err = validateCategory(cat);
      if (err) {
        errors.push(err);
        continue;
      }
      if (!existingIds.has(cat.id)) {
        dynamicCategories = [...dynamicCategories, cat];
        existingIds.add(cat.id);
        addedCategories += 1;
      }
    }
  }

  if (pack.learningGuides) {
    const existingGuideIds = new Set(dynamicGuides.map((g) => g.categoryId));
    for (const guide of pack.learningGuides) {
      const err = validateLearningGuide(guide);
      if (err) {
        errors.push(err);
        continue;
      }
      if (!existingGuideIds.has(guide.categoryId)) {
        dynamicGuides = [...dynamicGuides, guide];
        existingGuideIds.add(guide.categoryId);
        addedGuides += 1;
      }
    }
  }

  if (pack.questions) {
    const existingQuestionIds = new Set(dynamicQuestions.map((q) => q.id));
    for (const q of pack.questions) {
      const err = validateQuestion(q);
      if (err) {
        errors.push(err);
        continue;
      }
      if (!existingQuestionIds.has(q.id)) {
        dynamicQuestions = [...dynamicQuestions, q];
        existingQuestionIds.add(q.id);
        addedQuestions += 1;
      }
    }
  }

  return { addedCategories, addedGuides, addedQuestions, errors };
}

export function getCategories(): readonly QuizCategory[] {
  return dynamicCategories;
}

export function getLearningGuides(): readonly CategoryLearningGuide[] {
  return dynamicGuides;
}

export function getQuestions(): readonly Question[] {
  return dynamicQuestions;
}
