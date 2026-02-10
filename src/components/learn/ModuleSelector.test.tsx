import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ModuleSelector } from './ModuleSelector';
import { useStore } from '../../stores/useStore';
import type { Module } from '../../data/modules/schema';

const mockModule: Module = {
    id: 'test-module',
    title: 'Test Module',
    description: 'A test module description.',
    sections: [],
    metadata: {
        nextRecommendations: []
    }
};

// Mock the store
vi.mock('../../stores/useStore', () => ({
    useStore: vi.fn(),
}));

// Mock the moduleLoader
vi.mock('../../services/moduleLoader', () => ({
    moduleLoader: {
        getAllModules: vi.fn().mockResolvedValue([{
            id: 'test-module',
            title: 'Test Module',
            description: 'A test module description.',
            sections: [],
            metadata: { nextRecommendations: [] }
        }]),
    },
}));

describe('ModuleSelector', () => {
    const startModuleMock = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        (useStore as any).mockReturnValue({
            startModule: startModuleMock,
        });
    });

    it('renders the module list', async () => {
        render(<ModuleSelector />);

        // Wait for async module loading
        await waitFor(() => {
            expect(screen.getByText(mockModule.title)).toBeInTheDocument();
        });
        expect(screen.getByText(mockModule.description)).toBeInTheDocument();
    });

    it('calls startModule when a module is clicked', async () => {
        render(<ModuleSelector />);

        // Wait for modules to load
        await waitFor(() => {
            expect(screen.getByRole('button', { name: /Start Module/i })).toBeInTheDocument();
        });

        const startButton = screen.getByRole('button', { name: /Start Module/i });
        fireEvent.click(startButton);

        expect(startModuleMock).toHaveBeenCalledWith(mockModule);
    });
});
