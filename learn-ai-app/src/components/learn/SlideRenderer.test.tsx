import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SlideRenderer } from './SlideRenderer';
import type { Slide } from '../../data/modules/schema';

// Mock Slides
const textSlide: Slide = {
    id: 's1',
    type: 'content',
    title: 'Introduction',
    content: [
        { type: 'text', content: 'Welcome to the course.' },
        { type: 'text', content: 'This is a **markdown** text.' }
    ]
};

const imageSlide: Slide = {
    id: 's2',
    type: 'content',
    title: 'Visuals',
    content: [
        { type: 'image', url: 'test.jpg', alt: 'Test Image', caption: 'Captioned' }
    ]
};

describe('SlideRenderer', () => {
    it('renders slide title', () => {
        render(<SlideRenderer slide={textSlide} onNext={() => { }} onPrev={() => { }} />);
        expect(screen.getByText('Introduction')).toBeInTheDocument();
    });

    it('renders text content', () => {
        render(<SlideRenderer slide={textSlide} onNext={() => { }} onPrev={() => { }} />);
        expect(screen.getByText(/Welcome to the course/)).toBeInTheDocument();
    });

    it('renders image content', () => {
        render(<SlideRenderer slide={imageSlide} onNext={() => { }} onPrev={() => { }} />);
        const img = screen.getByRole('img');
        expect(img).toHaveAttribute('src', 'test.jpg');
        expect(img).toHaveAttribute('alt', 'Test Image');
        expect(screen.getByText('Captioned')).toBeInTheDocument();
    });

    it('Disable Prev button on first slide logic (handled by parent usually, but component might have props for disable)', () => {
        // Checking if buttons exist
        render(<SlideRenderer slide={textSlide} onNext={() => { }} onPrev={() => { }} isFirst={true} isLast={false} />);
        const prevBtn = screen.getByRole('button', { name: /Previous/i });
        expect(prevBtn).toBeDisabled();
    });

    it('Calls navigation callbacks', () => {
        const onNext = vi.fn();
        const onPrev = vi.fn();
        render(<SlideRenderer slide={textSlide} onNext={onNext} onPrev={onPrev} isFirst={false} isLast={false} />);

        fireEvent.click(screen.getByRole('button', { name: /Next/i }));
        expect(onNext).toHaveBeenCalled();

        fireEvent.click(screen.getByRole('button', { name: /Previous/i }));
        expect(onPrev).toHaveBeenCalled();
    });
});
