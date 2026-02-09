import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ModuleSelector } from './ModuleSelector';
import { useStore } from '../../stores/useStore';
import { whyNationsFailModule } from '../../data/modules/why-nations-fail';

// Mock the store
vi.mock('../../stores/useStore', () => ({
    useStore: vi.fn(),
}));

describe('ModuleSelector', () => {
    const startModuleMock = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        (useStore as any).mockReturnValue({
            startModule: startModuleMock,
        });
    });

    it('renders the module list', () => {
        render(<ModuleSelector />);
        expect(screen.getByText(whyNationsFailModule.title)).toBeInTheDocument();
        expect(screen.getByText(whyNationsFailModule.description)).toBeInTheDocument();
    });

    it('calls startModule when a module is clicked', () => {
        render(<ModuleSelector />);
        const startButton = screen.getByRole('button', { name: /Start Module/i });
        fireEvent.click(startButton);

        expect(startModuleMock).toHaveBeenCalledWith(whyNationsFailModule);
    });
});
