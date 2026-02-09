# Learn AI App

An interactive learning platform built with React, Vite, TailwindCSS, and Zustand. The pilot module is **"Why Nations Fail"**, featuring interactive slides, quizzes, and an AI teaching assistant.

## Features

- **Interactive Learning Modules:** Structured content with markdown support.
- **Quiz Engine:** Knowledge gates that lock progress until quizzes are passed.
- **AI Tutor:** Context-aware chat assistant (integration ready using `src/services/ai.ts`).
- **Responsive Design:** Dark-mode UI built with TailwindCSS v4.

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the App

Start the development server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Running Tests

Run the unit test suite (Vitest):

```bash
npm test
```

### Troubleshooting

**"npm is not recognized..." or "running scripts is disabled" error:**
If you see these errors in PowerShell, use `npm.cmd` instead of `npm`, and ensure Node is in your path.

1. Add Node to path (temporary):
```powershell
$env:Path += ";C:\Program Files\nodejs"
```

2. Run the app using `npm.cmd`:
```powershell
npm.cmd run dev
```

**"Missing script: dev" error:**
Ensure you are in the correct directory. The project is located in `learn-ai-app`.
```powershell
cd learn-ai-app
```

## Project Structure

- `src/components/learn/`: Core learning components (`SlideRenderer`, `QuizEngine`).
- `src/components/chat/`: AI Chat component.
- `src/stores/`: State management (`useStore.ts`).
- `src/data/modules/`: Content modules and schema definitions.
