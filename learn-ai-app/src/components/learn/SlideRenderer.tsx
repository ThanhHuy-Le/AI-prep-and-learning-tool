import React from 'react';
import type { Slide } from '../../data/modules/schema';
import ReactMarkdown from 'react-markdown';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

interface SlideRendererProps {
    slide: Slide;
    onNext: () => void;
    onPrev: () => void;
    isFirst?: boolean;
    isLast?: boolean;
}

export const SlideRenderer: React.FC<SlideRendererProps> = ({
    slide,
    onNext,
    onPrev,
    isFirst = false,
    isLast = false
}) => {
    return (
        <div className="space-y-8 p-6 max-w-4xl mx-auto bg-gray-900/50 rounded-xl border border-gray-800 shadow-2xl backdrop-blur-sm">
            <header className="border-b border-gray-800 pb-4">
                <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                    {slide.title}
                </h2>
            </header>

            <div className="space-y-6 min-h-[300px]">
                {slide.content.map((block, index) => {
                    if (block.type === 'text') {
                        return (
                            <div key={index} className="prose prose-invert prose-lg max-w-none text-gray-300">
                                <ReactMarkdown>{block.content}</ReactMarkdown>
                            </div>
                        );
                    } else if (block.type === 'image') {
                        return (
                            <figure key={index} className="my-6">
                                <img
                                    src={block.url}
                                    alt={block.alt || 'Slide image'}
                                    className="rounded-lg shadow-lg max-w-full mx-auto border border-gray-700 hover:border-gray-500 transition-colors"
                                />
                                {block.caption && (
                                    <figcaption className="text-center text-sm text-gray-400 mt-2 italic">
                                        {block.caption}
                                    </figcaption>
                                )}
                            </figure>
                        );
                    }
                    return null;
                })}
            </div>

            <div className="flex justify-between items-center pt-6 border-t border-gray-800">
                <button
                    onClick={onPrev}
                    disabled={isFirst}
                    className={clsx(
                        "flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200",
                        isFirst
                            ? "text-gray-600 cursor-not-allowed bg-gray-800/50"
                            : "text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-gray-600"
                    )}
                >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Previous</span>
                </button>

                <button
                    onClick={onNext}
                    className={clsx(
                        "flex items-center space-x-2 px-6 py-3 rounded-lg font-bold transition-all duration-200 shadow-lg",
                        isLast
                            ? "bg-green-600 hover:bg-green-500 text-white shadow-green-900/20"
                            : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20"
                    )}
                >
                    <span>{isLast ? 'Complete' : 'Next'}</span>
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
