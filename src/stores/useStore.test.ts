import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './useStore';
import type { Module } from '../data/modules/schema';

// Mock Data Factory
const createMockModule = (): Module => ({
    id: 'test-module',
    title: 'Test Module',
    description: 'A test module',
    metadata: { nextRecommendations: [] },
    sections: [
        {
            type: 'content',
            id: 'sec-1',
            title: 'Intro',
            content: [
                {
                    id: 's1',
                    type: 'content',
                    title: 'Slide 1',
                    content: [{ type: 'text', content: 'Hello' }]
                }
            ]
        },
        {
            type: 'quiz',
            id: 'quiz-1',
            title: 'Check',
            passingThreshold: 1,
            questions: [
                {
                    id: 'q1',
                    type: 'multiple-choice',
                    text: 'Is this a quiz?',
                    options: ['Yes', 'No'],
                    correctIndex: 0,
                    explanation: 'Yes it is'
                }
            ]
        },
        {
            type: 'content',
            id: 'sec-2',
            title: 'Conclusion',
            content: [
                {
                    id: 's-end',
                    type: 'content',
                    title: 'Conclusion',
                    content: [{ type: 'text', content: 'Bye' }]
                }
            ]
        }
    ]
});

describe('LearningStore', () => {
    beforeEach(() => {
        useStore.setState({
            currentModule: null,
            currentSectionIndex: 0,
            slideIndex: 0,
            completedSections: [],
            isLocked: false,
        });
    });

    it('should initialize with default empty state', () => {
        const state = useStore.getState();
        expect(state.currentModule).toBeNull();
        expect(state.currentSectionIndex).toBe(0);
        expect(state.isLocked).toBe(false);
    });

    it('startModule should load module and reset progress', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        const state = useStore.getState();
        expect(state.currentModule).toEqual(module);
        expect(state.currentSectionIndex).toBe(0);
        expect(state.slideIndex).toBe(0);
    });

    it('nextSlide should increment slideIndex within content section', () => {
        const module = createMockModule();
        // Add a second slide to sec-1 for testing
        // We can safely mutate this as it's a fresh object
        (module.sections[0] as any).content.push({
            id: 's2',
            type: 'content',
            title: 'Slide 2',
            content: [{ type: 'text', content: 'Slide 2' }]
        });

        useStore.getState().startModule(module);

        useStore.getState().nextSlide();
        expect(useStore.getState().slideIndex).toBe(1);
        expect(useStore.getState().currentSectionIndex).toBe(0);
    });

    it('nextSlide should advance to next section if at end of slides', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        // sec-1 has 1 slide (index 0). Next should go to sec-2 (quiz)
        useStore.getState().nextSlide();

        expect(useStore.getState().currentSectionIndex).toBe(1); // quiz-1
        expect(useStore.getState().slideIndex).toBe(0);
    });

    it('entering a quiz section should lock navigation', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        // Move to quiz
        useStore.getState().nextSlide();

        expect(useStore.getState().currentSectionIndex).toBe(1); // The Quiz
        expect(useStore.getState().isLocked).toBe(true);
    });

    it('nextSlide should be ignored if locked (in quiz)', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        useStore.getState().nextSlide(); // Enter quiz

        // Try to move past quiz without passing
        useStore.getState().nextSlide();

        expect(useStore.getState().currentSectionIndex).toBe(1); // Still in quiz
    });

    it('passQuiz should unlock and mark section complete', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        useStore.getState().nextSlide(); // Enter quiz

        useStore.getState().passQuiz();

        expect(useStore.getState().isLocked).toBe(false);
        expect(useStore.getState().completedSections).toContain('quiz-1');
    });

    it('nextSlide at very end of module should mark module as completed', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);

        // Navigate through all sections
        // Section 1 (Content) - Slide 1
        useStore.getState().nextSlide(); // -> S1 (now at index 1? No, logic is tricky, let's trace)
        // Actually, createMockModule has:
        // Sec 1 (Content): 1 Slide
        // Sec 2 (Quiz)
        // Sec 3 (Content): 1 Slide

        // Start: Sec 0, Slide 0.
        useStore.getState().nextSlide(); // -> Sec 1 (Quiz)
        useStore.getState().passQuiz();  // Unlock
        useStore.getState().nextSlide(); // -> Sec 2 (Content), Slide 0

        // Now at last slide of last section. Next should complete module.
        useStore.getState().nextSlide();

        expect(useStore.getState().isModuleCompleted).toBe(true);
    });

    it('resetModule should clear current module and completion state', () => {
        const module = createMockModule();
        useStore.getState().startModule(module);
        useStore.getState().resetModule();

        const state = useStore.getState();
        expect(state.currentModule).toBeNull();
        expect(state.isModuleCompleted).toBe(false);
        expect(state.currentSectionIndex).toBe(0);
    });

});
