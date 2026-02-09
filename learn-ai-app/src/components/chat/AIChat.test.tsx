import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AIChat } from './AIChat';
import * as aiService from '../../services/ai';

// Mock the AI service
vi.mock('../../services/ai', () => ({
    generateResponse: vi.fn(),
}));

describe('AIChat', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders chat button initially (collapsed)', () => {
        render(<AIChat />);
        expect(screen.getByRole('button', { name: /AI Tutor/i })).toBeInTheDocument();
        expect(screen.queryByPlaceholderText(/Ask a question/i)).not.toBeInTheDocument();
    });

    it('opens chat window when button is clicked', () => {
        render(<AIChat />);
        fireEvent.click(screen.getByRole('button', { name: /AI Tutor/i }));
        expect(screen.getByPlaceholderText(/Ask a question/i)).toBeInTheDocument();
    });

    it('sends message and displays user message immediately', async () => {
        render(<AIChat />);
        fireEvent.click(screen.getByRole('button', { name: /AI Tutor/i }));

        const input = screen.getByPlaceholderText(/Ask a question/i);
        fireEvent.change(input, { target: { value: 'Explain this slide' } });
        fireEvent.click(screen.getByRole('button', { name: /Send/i }));

        expect(screen.getByText('Explain this slide')).toBeInTheDocument();
    });

    it('calls AI service and displays response', async () => {
        (aiService.generateResponse as any).mockResolvedValue('Here is the explanation.');

        render(<AIChat />);
        fireEvent.click(screen.getByRole('button', { name: /AI Tutor/i }));

        const input = screen.getByPlaceholderText(/Ask a question/i);
        fireEvent.change(input, { target: { value: 'Help' } });
        fireEvent.click(screen.getByRole('button', { name: /Send/i }));

        await waitFor(() => {
            expect(screen.getByText('Here is the explanation.')).toBeInTheDocument();
        });
    });
});
