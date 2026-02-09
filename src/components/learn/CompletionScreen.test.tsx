import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CompletionScreen } from './CompletionScreen';
import { useStore } from '../../stores/useStore';

vi.mock('../../stores/useStore', () => ({
    useStore: vi.fn(),
}));

vi.mock('canvas-confetti', () => ({
    default: vi.fn(),
}));

describe('CompletionScreen', () => {
    const resetModuleMock = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        (useStore as any).mockReturnValue({
            resetModule: resetModuleMock,
            currentModule: { title: 'Test Module' }
        });
    });

    it('renders success message', () => {
        render(<CompletionScreen />);
        expect(screen.getByText(/Module Completed!/i)).toBeInTheDocument();
        expect(screen.getByText(/You have successfully finished/i)).toBeInTheDocument();
    });

    it('calls resetModule when home button is clicked', () => {
        render(<CompletionScreen />);
        const homeButton = screen.getByRole('button', { name: /Return Home/i });
        fireEvent.click(homeButton);

        expect(resetModuleMock).toHaveBeenCalled();
    });
});
