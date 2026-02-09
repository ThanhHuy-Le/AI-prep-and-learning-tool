import { create } from 'zustand';
import type { Module } from '../data/modules/schema';

interface LearningState {
    currentModule: Module | null;
    currentSectionIndex: number;
    slideIndex: number;
    completedSections: string[];
    isModuleCompleted: boolean;
    isLocked: boolean;

    startModule: (module: Module) => void;
    nextSlide: () => void;
    prevSlide: () => void;
    passQuiz: () => void;
    resetModule: () => void;
}

export const useStore = create<LearningState>((set, get) => ({
    currentModule: null,
    currentSectionIndex: 0,
    slideIndex: 0,
    completedSections: [],
    isModuleCompleted: false,
    isLocked: false,

    startModule: (module) => set({
        currentModule: module,
        currentSectionIndex: 0,
        slideIndex: 0,
        completedSections: [],
        isModuleCompleted: false,
        isLocked: false
    }),

    resetModule: () => set({
        currentModule: null,
        currentSectionIndex: 0,
        slideIndex: 0,
        completedSections: [],
        isModuleCompleted: false,
        isLocked: false
    }),

    nextSlide: () => {
        const { currentModule, currentSectionIndex, slideIndex, isLocked } = get();
        if (!currentModule || isLocked) return;

        const currentSection = currentModule.sections[currentSectionIndex];

        // Content Section Logic
        if (currentSection.type === 'content') {
            const slides = currentSection.content;

            // Still have slides in this section?
            if (slideIndex < slides.length - 1) {
                set({ slideIndex: slideIndex + 1 });
            }
            // End of section? Try to move to next section
            else {
                const nextIndex = currentSectionIndex + 1;
                if (nextIndex < currentModule.sections.length) {
                    const nextSection = currentModule.sections[nextIndex];
                    set({
                        currentSectionIndex: nextIndex,
                        slideIndex: 0,
                        isLocked: nextSection.type === 'quiz'
                    });
                } else {
                    // End of module!
                    set({ isModuleCompleted: true });
                }
            }
        }
        // Quiz Section Logic (or others)
        else {
            // If we are here, it means we are in a quiz but NOT locked.
            // This implies the quiz was passed or we are just moving freely (if that was allowed).
            const nextIndex = currentSectionIndex + 1;
            if (nextIndex < currentModule.sections.length) {
                const nextSection = currentModule.sections[nextIndex];
                set({
                    currentSectionIndex: nextIndex,
                    slideIndex: 0,
                    isLocked: nextSection.type === 'quiz'
                });
            } else {
                // End of module!
                set({ isModuleCompleted: true });
            }
        }
    },

    prevSlide: () => {
        const { currentModule, currentSectionIndex, slideIndex, isLocked } = get();
        if (!currentModule || isLocked) return;

        if (slideIndex > 0) {
            set({ slideIndex: slideIndex - 1 });
        } else if (currentSectionIndex > 0) {
            const prevIndex = currentSectionIndex - 1;
            const prevSection = currentModule.sections[prevIndex];
            // If going back to content, set slide to last one? 
            // For MVP simplicty, just 0 or handle logic. 
            // Let's just set to 0 for now or calculate length if content.
            const prevSlidesLength = prevSection.type === 'content' ? prevSection.content.length : 1;
            set({
                currentSectionIndex: prevIndex,
                slideIndex: prevSlidesLength - 1
            });
        }
    },

    passQuiz: () => {
        const { currentModule, currentSectionIndex, completedSections } = get();
        if (!currentModule) return;

        const currentSection = currentModule.sections[currentSectionIndex];

        // Add to completed if not already
        const newCompleted = completedSections.includes(currentSection.id)
            ? completedSections
            : [...completedSections, currentSection.id];

        set({
            isLocked: false,
            completedSections: newCompleted
        });
    },
}));
