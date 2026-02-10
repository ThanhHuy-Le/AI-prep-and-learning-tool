import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QuizEngine } from './QuizEngine';
import type { QuizSection } from '../../data/modules/schema';

const mockQuiz: QuizSection = {
    type: 'quiz' as const,
    id: 'q1',
    title: 'Tech Quiz',
    passingThreshold: 0.5,
    questions: [
        { id: '1', type: 'multiple-choice' as const, text: 'What is react?', options: ['Lib', 'FW', 'Lang'], correctIndex: 0, explanation: '' },
        { id: '2', type: 'multiple-choice' as const, text: 'Is Vite fast?', options: ['Yes', 'No'], correctIndex: 0, explanation: '' }
    ]
};

describe('QuizEngine', () => {
    it('renders questions correctly', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        expect(screen.getByTestId('option-1-0')).toBeInTheDocument(); // Q1 Opt 1
        expect(screen.getByTestId('option-2-0')).toBeInTheDocument(); // Q2 Opt 1
    });

    it('Submit button is disabled initially', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        const submitBtn = screen.getByRole('button', { name: /Submit Answers/i });
        expect(submitBtn).toBeDisabled();
    });

    it('Submit button enabled after selecting option', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        fireEvent.click(screen.getByTestId('option-1-1'));
        fireEvent.click(screen.getByTestId('option-2-1'));
        const submitBtn = screen.getByRole('button', { name: /Submit Answers/i });
        expect(submitBtn).toBeEnabled();
    });

    it('Shows error message on wrong answer', async () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);

        // Answer Q1 Wrong (Index 1)
        fireEvent.click(screen.getByTestId('option-1-1'));
        // Answer Q2 Wrong (Index 1)
        fireEvent.click(screen.getByTestId('option-2-1'));

        fireEvent.click(screen.getByRole('button', { name: /Submit Answers/i }));

        await waitFor(() => {
            const result = screen.getByTestId('quiz-result');
            expect(result).toHaveTextContent(/Incorrect/i);
        });
    });

    it('Calls onPass and shows success on correct answer, then Continue calls onNext', async () => {
        const onPassMock = vi.fn();
        const onNextMock = vi.fn();
        render(<QuizEngine section={mockQuiz} onPass={onPassMock} onNext={onNextMock} />);

        // Answer Q1 Correct (Index 0)
        fireEvent.click(screen.getByTestId('option-1-0'));
        // Answer Q2 Correct (Index 0)
        fireEvent.click(screen.getByTestId('option-2-0'));

        fireEvent.click(screen.getByRole('button', { name: /Submit Answers/i }));

        await waitFor(() => {
            const result = screen.getByTestId('quiz-result');
            expect(result).toHaveTextContent(/Correct/i);
            expect(onPassMock).toHaveBeenCalled();
        });

        // Click continue
        const continueBtn = screen.getByRole('button', { name: /Continue/i });
        fireEvent.click(continueBtn);
        expect(onNextMock).toHaveBeenCalled();
    });
});
