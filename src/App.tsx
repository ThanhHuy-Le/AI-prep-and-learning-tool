import { useStore } from './stores/useStore';
import { SlideRenderer } from './components/learn/SlideRenderer';
import { QuizEngine } from './components/learn/QuizEngine';
import { AIChat } from './components/chat/AIChat';
import { ModuleSelector } from './components/learn/ModuleSelector';
import { CompletionScreen } from './components/learn/CompletionScreen';
import { BookOpen, Trophy } from 'lucide-react';

function App() {
  const {
    currentModule,
    currentSectionIndex,
    slideIndex,
    nextSlide,
    prevSlide,
    passQuiz,
    completedSections,
    isModuleCompleted
  } = useStore();

  // 1. No Module Selected -> Show Module Selector
  if (!currentModule) {
    return <ModuleSelector />;
  }

  // 2. Module Completed -> Show Completion Screen
  if (isModuleCompleted) {
    return <CompletionScreen />;
  }

  // 3. Active Learning Flow
  const currentSection = currentModule.sections[currentSectionIndex];
  const isLastSlide =
    currentSection.type === 'content' &&
    slideIndex === currentSection.content.length - 1;

  // Determine if it's the very first slide of the module
  const isFirstSlide = currentSectionIndex === 0 && slideIndex === 0;

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-blue-500/30">

      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">{currentModule.title}</h1>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-400">
            <div className="flex items-center space-x-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span>{completedSections.length} / {currentModule.sections.filter(s => s.type === 'quiz').length} Quizzes Passed</span>
            </div>
            <div className="h-4 w-px bg-gray-700" />
            <span>Section {currentSectionIndex + 1} of {currentModule.sections.length}</span>
          </div>
        </div>
      </header>

      {/* ProgressBar (Optional - Simplified) */}
      <div className="h-1 bg-gray-800 w-full">
        <div
          className="h-full bg-blue-600 transition-all duration-500 ease-out"
          style={{
            width: `${((currentSectionIndex) / currentModule.sections.length) * 100}% `
          }}
        />
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12">

        {currentSection.type === 'content' ? (
          <SlideRenderer
            slide={currentSection.content[slideIndex]}
            onNext={nextSlide}
            onPrev={prevSlide}
            isFirst={isFirstSlide}
            isLast={isLastSlide}
          />
        ) : (
          <QuizEngine
            section={currentSection}
            onPass={passQuiz}
            onNext={nextSlide}
          />
        )}

      </main>

      {/* AI Assistant */}
      <AIChat />

    </div>
  );
}

export default App;
