# Project Overview: Learn AI App

## 1. Project Vision

**The Goal:** Build an interactive, modular learning platform designed for self-study of complex topics.
**The Pilot:** The first module focuses on specific chapters of "Why Nations Fail", teaching the concepts of Inclusive vs. Extractive institutions.
**Key differentiators:**
*   **Active Engagement:** Users don't just read; they answer quizzes to "unlock" the next part of the story.
*   **Context-Aware AI:** A built-in AI tutor (AIChat) that knows exactly which slide the user is on to answer specific questions.
*   **Strict Progression:** A "Knowledge Gate" system ensures mastery before moving forward.

## 2. Tech Stack

*   **Core:** React 19, TypeScript, Vite (ESM Mode).
*   **Styling:** TailwindCSS v4 (using the generic user-centric design system).
*   **Content Rendering:** `react-markdown` + `remark-gfm` + Custom Components (Pure Markdown architecture).
*   **State Management:** Zustand (lightweight, hook-based state).
*   **Testing:** Vitest (Unit tests), React Testing Library (Component tests).
*   **AI Integration:** Google Gemini API (Active via `@google/genai`).
*   **Router:** React Router DOM (installed but currently using conditional rendering for the single-module pilot).

## 3. Architecture

The application follows a **Data-Driven Architecture**. The UI is a shell that renders content based on a structured Schema.

### Data Model
*   **Module:** The top-level container (e.g., "Why Nations Fail"). Contains metadata and a reference to a **Master Doc** (Markdown file).
*   **Section:** Can be of type `content` (Slides) or `quiz` (Questions).
*   **Slide:** A single screen of content. References an external **Markdown File** (`public/content/...`).
*   **Question:** Supports `multiple-choice` (deterministic) and `short-answer` (AI-graded).

**Schema Definition:** `src/data/modules/schema.ts`

### State Management (`useStore.ts`)
We use a global Zustand store to track the user's "Cursor" through the content.
*   **`currentModule`**: The active data set.
*   **`currentSectionIndex`**: Which section (array index) we are in.
*   **`slideIndex`**: Which slide (array index) within a content section.
*   **`isLocked`**: Boolean flag. If true, the user is stuck on a Quiz until they pass.
*   **`completedSections`**: Array of IDs of sections the user has successfully passed.
*   **`isModuleCompleted`**: Boolean flag. True when user finishes the last slide.

### Component Hierarchy

```
App.tsx
├── ModuleSelector (Initial Screen)
├── Header (Progress, Title, Stats)
├── Main Area
│   ├── SlideRenderer (renders 'content' sections)
│   ├── QuizEngine (renders 'quiz' sections)
│   └── CompletionScreen (End of Module)
└── AIChat (Floating AI assistant overlay)
```

## 4. Key Workflows & Implementation Details

### The Learning Loop
1.  **Selection:** User picks a topic from `<ModuleSelector />`.
2.  **Load:** `App.tsx` calls `startModule` in store.
3.  **Render:** 
    *   If `isModuleCompleted`, show `<CompletionScreen />`.
    *   Else if `content`, show `<SlideRenderer />`.
    *   Else if `quiz`, show `<QuizEngine />`.
4.  **Progression:**
    *   User clicks "Next" in `SlideRenderer` -> Calls `nextSlide()` in store.
    *   Store increments `slideIndex`. If at end of slides, increments `currentSectionIndex`.
    *   If the NEW section is a Quiz, `isLocked` becomes `true`.
5.  **The Gate (Quiz):**
    *   User answers questions in `QuizEngine`.
    *   On submit, if `score >= passingThreshold`:
        *   Calls `passQuiz()` -> `isLocked = false`.
        *   User clicks "Continue" -> Calls `nextSlide()`.
6.  **Completion:**
    *   When `nextSlide()` is called on the last slide of the last section, `isModuleCompleted` becomes `true`.
    *   App renders `<CompletionScreen />`.

### AI Integration
*   **UI:** `src/components/chat/AIChat.tsx` provides a floating chat window.
*   **Service:** `src/services/ai.ts` connects to Google Gemini via `@google/genai`.
*   **Context Injection:** The system pushes the **Master Document** (`master.md`) into the AI context, allowing it to "read the book" and answer user questions accurately.
*   **AI Grading:** The `QuizEngine` sends short-answer responses to the AI, which evaluates them against the Master Doc context and returns a specific grade and feedback.

## 5. File Map

| File/Directory | Description |
| :--- | :--- |
| **`src/App.tsx`** | Main entry point. layout shell, handles module loading and deciding whether to show Slides or Quiz. |
| **`src/stores/useStore.ts`** | **CRITICAL.** The brain of the app. Handles all logic for navigation limits, locking, and progress tracking. |
| **`src/data/modules/schema.ts`** | TypeScript interfaces defining the Shape of a Course. *Modify this if adding new content types.* |
| **`src/data/modules/why-nations-fail.ts`** | The actual content file for the pilot module. |
| **`src/components/learn/ModuleSelector.tsx`** | (**NEW**) Dashboard to select the active module. |
| **`src/components/learn/SlideRenderer.tsx`** | Renders markdown text and images. Handles "Next/Prev" buttons. |
| **`src/components/learn/QuizEngine.tsx`** | Manages quiz state (selected options, scoring). Displays feedback. |
| **`src/components/learn/CompletionScreen.tsx`** | (**NEW**) Success screen with confetti and reset logic. |
| **`src/components/chat/AIChat.tsx`** | The floating AI chat widget. |
| **`src/services/ai.ts`** | Abstraction layer for Gemini API calls. **ACTIVE.** |

## 6. How to Contribute

### Adding a New Feature
1.  **Plan:** Check `schema.ts`. Do you need to change the data structure?
2.  **Test:** Write a failing test in the relevant component's `.test.tsx` file.
3.  **Code:** Implement the feature.
4.  **Verify:** Ensure `npm test` passes.

### Adding New Content
1.  Create a new file in `src/data/modules/` (e.g., `machine-learning.ts`).
2.  Import `Module` from schema.
3.  Fill out the object structure.
4.  Import and pass it to `startModule` in `App.tsx` (or build a ModuleSelector component).
