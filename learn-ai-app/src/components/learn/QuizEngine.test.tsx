import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QuizEngine } from './QuizEngine';
import type { QuizSection } from '../../data/modules/schema';

const mockQuiz: QuizSection = {
    type: 'quiz',
    id: 'q1',
    title: 'Test Quiz',
    passingThreshold: 1, // 100%
    questions: [
        {
            id: 'q1-1',
            text: 'What is 1+1?',
            options: ['1', '2', '3'],
            correctIndex: 1,
            explanation: 'Math.'
        }
    ]
};

describe('QuizEngine', () => {
    it('renders questions correctly', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        expect(screen.getByText(/What is 1\+1\?/)).toBeInTheDocument();
        expect(screen.getByTestId('option-0')).toBeInTheDocument(); // 1
        expect(screen.getByTestId('option-1')).toBeInTheDocument(); // 2
    });

    it('Submit button is disabled initially', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        const submitBtn = screen.getByRole('button', { name: /Submit Answers/i });
        expect(submitBtn).toBeDisabled();
    });

    it('Submit button enabled after selecting option', () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);
        fireEvent.click(screen.getByTestId('option-1'));
        const submitBtn = screen.getByRole('button', { name: /Submit Answers/i });
        expect(submitBtn).toBeEnabled();
    });

    it('Shows error message on wrong answer', async () => {
        render(<QuizEngine section={mockQuiz} onPass={() => { }} />);

        // Select wrong answer '1' (Index 0 is '1')
        fireEvent.click(screen.getByTestId('option-0'));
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

        // Select correct answer '2' (Index 1)
        fireEvent.click(screen.getByTestId('option-1'));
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
