# QUIZORA

> **Tagline:** *Explore Culture. Learn. Play.*  
> **App ID / Package:** `com.example.quizora` (`slug: quizora`, `scheme: quizora`)  
> **Version:** `1.0.0`  
> **Platform:** Android, iOS & Web (React Native + Expo + TypeScript)

---

## Project Overview

**QUIZORA** is an offline-first, glassmorphic cultural learning and adaptive quiz application built with **React Native**, **Expo Router**, **TypeScript**, and **Expo SQLite**. It transforms cultural education across Indian, Tamil, and global heritage into an engaging, measurable journey—combining curated cultural encyclopedias, interactive flashcards, randomized multiple-choice quizzes, spaced-repetition recall, and real-time performance analytics.

---

## End Users

- **Students & Lifelong Learners:** Preparing for cultural, historical, and general-knowledge assessments with structured explanations and spaced repetition.
- **Cultural & Heritage Enthusiasts:** Exploring Indian Culture, Tamil Culture, World Culture, Monuments, Festivals, Art & Dance, Food, Languages, and Famous Personalities.
- **Educators & Content Curators:** Extending the knowledge bank with validated categories, guides, and questions via the dynamic Content Registry without touching UI components.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React Native `0.88.2`, React `19.3.0`, Expo SDK `58` (`~58.1.5`) |
| **Language** | TypeScript `~6.0.3` (`strict: true`) |
| **Navigation** | Expo Router `~58.1.2` (file-based `(tabs)` + stack routes) |
| **Database & Persistence** | `expo-sqlite` (`quizora.db` on iOS/Android) + `localStorage` fallback on Web |
| **State Management** | React Context + `useReducer` (`QuizStoreProvider`) |
| **UI & Animations** | Frosted-glass theme tokens (Light / Dark / System), `Animated` API, responsive layout hooks |
| **Verification** | `npx expo-doctor`, `npx tsc --noEmit`, `npx expo export`, unit & integration test suite |

---

## Technology Flowchart

```mermaid
flowchart TD
    User["User (Mobile / Web)"] --> Router["Expo Router (app/_layout.tsx & 5 Tabs)"]
    Router --> Screens["Screens (Home, Learn, Quiz, Progress, Profile, TopicDetail, Settings)"]
    Screens --> Store["QuizStoreProvider (Context + useReducer)"]
    Store --> Services["Domain Services"]

    subgraph Services ["Domain & Smart Services"]
        Registry["contentRegistry (10 Categories, Guides, 30 Questions)"]
        Engine["quizEngine & adaptiveDifficultyService"]
        Recall["spacedRepetitionService (SM-2 Queue)"]
        Analytics["analyticsService (Weekly, Score Trend, Mastery)"]
        Badges["achievementService (Duplicate-Reward Guard)"]
    end

    Store --> DB["sqliteRepository.ts"]
    DB --> Native["sqliteClient.native.ts -> expo-sqlite (quizora.db)"]
    DB --> Web["sqliteClient.web.ts -> localStorage Fallback"]
```

---

## Key Features

- **Animated Splash & Interactive Onboarding:** Glowing cultural crest splash screen with *"Explore Culture. Learn. Play."* tagline and a 3-step interactive onboarding flow.
- **Premium Glassmorphic Cultural UI:** Responsive single- and two-column layouts, ambient animated backdrop orbs, frosted-glass cards with hover/press spring animations, and System / Light / Dark themes.
- **5 Expo Router Bottom Tabs:** **Home**, **Learn**, **Quiz**, **Progress**, and **Profile**, plus stack screens for **Topic Details** (`topic/[id]`) and **Settings** (`settings`).
- **Personalized Home Dashboard:** Time-of-day greeting, Total Points badge, adjustable Daily Learning Goals (`5 / 10 / 15` Qs), Daily Cultural Challenge (`+50 Bonus Pts`), Smart Coach recommendations, and Popular Topics.
- **10 Cultural Categories & Rich Learning Content:** *Indian Culture*, *Tamil Culture*, *World Culture*, *Festivals*, *Traditional Art & Dance*, *Heritage*, *Food*, *Monuments*, *Languages*, and *Famous Personalities*—each with introductions, historical facts, examples, *Did You Know?* trivia, cultural images, related topics, prev/next navigation, and completion tracking.
- **Instant Search, Favourites & Persistent Bookmarks:** Real-time search across guides and flashcards, category/saved filters, and a Recently Viewed Topics strip.
- **Quiz Selection & Preserved-Answer Engine:** Filter by category, `#topic` tag, difficulty (`ALL`, `EASY`, `MEDIUM`, `HARD`), and availability-checked counts (`5`, `10`, `15`). Randomizes both question order and 4 MCQ options, preserves draft answers across `← Previous` / `Next →` / question-number pills, prevents duplicate submissions, and reveals results + explanations at completion with wrong-answer retry.
- **Daily Timed Challenges, Streaks & Achievement Badges:** Countdown timer in sprint mode, daily streak tracking, and 6 achievement badges with duplicate-reward prevention.
- **Interactive Performance Analytics:** Tap/hover-inspectable charts for Category Performance, 7-Day Weekly Activity, Score Improvement Trend, and Quiz History.
- **Editable Profile & Settings:** Customizable avatar, display name, region, and bio; Sound & Notification toggles, Clear Bookmarks, Reset Progress (with confirmation), and About QUIZORA.
- **Expandable Content System:** `registerContentPack()` validates and adds new categories, guides, and 4-option questions without modifying UI components.

---

## Architecture

```text
greatest/
├── Source-Code/                  # React Native + Expo + TypeScript application
│   ├── app/                      # Expo Router entry & file-based routes
│   │   ├── _layout.tsx           # Root gate (Splash -> Onboarding -> Tabs/Stack)
│   │   ├── settings.tsx          # App Settings route
│   │   ├── topic/[id].tsx        # Dynamic Topic Details route
│   │   └── (tabs)/               # 5 bottom navigation tabs (index, learn, quiz, progress, profile)
│   ├── assets/                   # App icons & splash assets
│   └── src/
│       ├── components/           # AmbientBackground, AppCard, FadeInView, InteractiveCharts, SearchBar, etc.
│       ├── data/                 # categories, learningGuides, questions, achievements
│       ├── database/             # sqliteSchema, sqliteClient (.native/.web), sqliteRepository, storage
│       ├── hooks/                # useAppTheme, useQuizTimer, useResponsiveLayout, useSmartInsights
│       ├── screens/              # Home, Learn, TopicDetail, QuizHub, QuizPlay, Analytics, Profile, Settings, Splash, Onboarding
│       ├── services/             # contentRegistry, quizEngine, adaptiveDifficulty, spacedRepetition, analytics, achievements
│       ├── stores/               # QuizStoreProvider (reactive state + SQLite sync)
│       ├── theme/                # Light/Dark glass palettes, typography, spacing, shadows
│       ├── types/                # TypeScript domain interfaces
│       ├── utils/                # formatDuration, calculateAccuracy, calculateReadinessScore, shuffleArray
│       └── __tests__/            # Automated unit & integration tests (runTests.ts)
├── .agents/                      # Commit progression changelog skill
├── setup/                        # Repository workflow instructions & keylogger scaffolding
├── apk/                          # Release APK / AAB output directory
├── assets/screenshots/           # Documentation screenshots
├── CHANGELOG.md                  # Progression changelog
└── README.md                     # Project documentation
```

---

## Database Design (`quizora.db`)

QUIZORA uses **10 persistent SQLite tables** defined in [`sqliteSchema.ts`](Source-Code/src/database/sqliteSchema.ts):

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | Profile, points, streaks, daily goals & readiness | `id`, `display_name`, `avatar_emoji`, `total_points`, `current_streak_days`, `daily_goal_target`, `readiness_score` |
| `categories` | 10+ cultural pathways & user flags | `id` (PK), `title`, `subtitle`, `icon`, `accent_color`, `region_tag`, `image_url`, `is_favorite`, `is_completed`, `last_viewed_at` |
| `topics` | Cultural guides & related pathways | `category_id` (PK/FK), `introduction`, `historical_facts_json`, `examples_json`, `did_you_know`, `related_category_ids_json` |
| `questions` | Validated 4-option cultural questions | `id` (PK), `category_id` (FK), `difficulty`, `prompt`, `options_json`, `correct_index`, `explanation`, `tags_json` |
| `attempts` | Completed quiz session summaries | `id` (PK), `mode`, `category_id`, `correct_count`, `total_count`, `accuracy_percent`, `points_earned`, `duration_seconds`, `completed_at` |
| `answers` | Per-question response history | `id` (PK), `attempt_id`, `question_id`, `category_id`, `difficulty`, `selected_index`, `is_correct`, `time_spent_seconds`, `answered_at` |
| `bookmarks` | Saved flashcards & quiz questions | `question_id` (PK), `created_at` |
| `challenges` | Claimed daily & badge reward keys | `reward_key` (PK), `challenge_date`, `points_awarded`, `claimed_at` |
| `achievements` | Cultural badges & unlock timestamps | `badge_id` (PK), `title`, `description`, `icon`, `reward_points`, `unlocked`, `unlocked_at` |
| `settings` | App preferences & serialized review map | `key` (PK), `value` |

---

## Getting Started & Verification

```powershell
cd Source-Code
npm install
npm start          # Start Expo dev server
npm run android    # Run on Android device / emulator
npm run web        # Run in browser
```

### Verification Commands
```powershell
cd Source-Code
npx expo-doctor    # 20/20 checks passed
npx tsc --noEmit   # 0 TypeScript errors
```
