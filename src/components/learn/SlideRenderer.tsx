import React, { useEffect, useState } from 'react';
import type { Slide } from '../../data/modules/schema';
import ReactMarkdown from 'react-markdown';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { loadModuleContent } from '../../utils/contentLoader';

interface SlideRendererProps {
    slide: Slide;
    onNext: () => void;
    onPrev: () => void;
    isFirst?: boolean;
    isLast?: boolean;
}

import remarkGfm from 'remark-gfm';

const ExternalMarkdownRenderer: React.FC<{ moduleId: string, fileName: string }> = ({ moduleId, fileName }) => {
    const [content, setContent] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        loadModuleContent(moduleId, fileName).then(text => {
            if (mounted) {
                setContent(text);
                setLoading(false);
            }
        });
        return () => { mounted = false; };
    }, [moduleId, fileName]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>;
    if (!content) return <div className="text-red-400">Failed to load content: {fileName}</div>;

    return (
        <div className="text-gray-300">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                    h1: ({ node, ...props }) => <h1 className="text-3xl font-bold text-blue-400 mb-6" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-2xl font-semibold text-purple-300 mt-8 mb-4 border-b border-gray-700 pb-2" {...props} />,
                    p: ({ node, ...props }) => <p className="mb-4 text-lg leading-relaxed" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-6 space-y-2" {...props} />,
                    li: ({ node, ...props }) => <li className="text-gray-300" {...props} />,
                    blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-blue-500 pl-4 py-2 my-6 bg-blue-900/20 italic text-blue-200 rounded-r" {...props} />
                    ),
                    table: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-8 border border-gray-700 rounded-lg">
                            <table className="min-w-full divide-y divide-gray-700" {...props} />
                        </div>
                    ),
                    th: ({ node, ...props }) => <th className="px-6 py-3 bg-gray-800 text-left text-xs font-medium text-gray-400 uppercase tracking-wider" {...props} />,
                    td: ({ node, ...props }) => <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 border-t border-gray-800" {...props} />,
                    img: ({ node, ...props }) => (
                        <img className="rounded-xl shadow-lg my-6 max-h-[400px] w-auto mx-auto border border-gray-700" {...props} />
                    ),
                    a: ({ node, ...props }) => <a className="text-blue-400 hover:text-blue-300 underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
};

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
                {/* External Markdown Content */}
                {slide.markdownFile && (
                    <ExternalMarkdownRenderer moduleId="why-nations-fail" fileName={slide.markdownFile} />
                )}

                {/* Legacy Inline Content */}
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
