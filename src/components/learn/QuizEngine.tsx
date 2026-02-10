import React, { useState } from 'react';
import type { QuizSection } from '../../data/modules/schema';
import clsx from 'clsx';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { evaluateQuizAnswer, type AIContext, type GradingResult } from '../../services/ai';
import { useStore } from '../../stores/useStore';

interface QuizEngineProps {
    section: QuizSection;
    onPass: () => void;
    onNext?: () => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ section, onPass, onNext }) => {
    const { currentModule } = useStore();
    const [answers, setAnswers] = useState<Record<string, string | number>>({});
    const [aiResults, setAiResults] = useState<Record<string, GradingResult>>({});
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isGrading, setIsGrading] = useState(false);
    const [score, setScore] = useState<number | null>(null);

    const allAnswered = section.questions.every((q) => {
        const val = answers[q.id];
        return val !== undefined && val !== '';
    });

    const handleSelect = (qId: string, index: number) => {
        if (isSubmitted || isGrading) return;
        setAnswers((prev) => ({ ...prev, [qId]: index }));
    };

    const handleTextChange = (qId: string, text: string) => {
        if (isSubmitted || isGrading) return;
        setAnswers((prev) => ({ ...prev, [qId]: text }));
    };

    const handleSubmit = async () => {
        setIsGrading(true);
        let correctCount = 0;
        const newAiResults: Record<string, GradingResult> = {};

        // 1. Grade all questions
        for (const q of section.questions) {
            if (q.type === 'multiple-choice') {
                if (answers[q.id] === q.correctIndex) {
                    correctCount++;
                }
            } else if (q.type === 'short-answer') {
                // Determine context
                const context: AIContext = {
                    module: currentModule!,
                    section: section,
                    slideIndex: 0, // Not relevant for quiz usually
                    // masterDocContent would be needed here if not already in module object
                    // For now, assuming loadModuleContent isn't needed or is already handled 
                    // OR we just pass the module description/title as context fallback in evaluateQuizAnswer
                };

                // Call AI
                const result = await evaluateQuizAnswer(q.text, answers[q.id] as string, context);
                newAiResults[q.id] = result;
                if (result.pass) {
                    correctCount++;
                }
            }
        }

        setAiResults(newAiResults);
        const calculatedScore = correctCount / section.questions.length;
        setScore(calculatedScore);
        setIsSubmitted(true);
        setIsGrading(false);

        if (calculatedScore >= section.passingThreshold) {
            onPass();
        }
    };

    const handleRetry = () => {
        setAnswers({});
        setAiResults({});
        setIsSubmitted(false);
        setScore(null);
    };

    return (
        <div className="space-y-8 p-6 max-w-2xl mx-auto bg-gray-800 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-4">{section.title}</h2>

            {section.questions.map((q, qIndex) => (
                <div key={q.id} className="space-y-3">
                    <h3 className="text-lg font-medium text-gray-200">
                        {qIndex + 1}. {q.text}
                    </h3>
                    <div className="space-y-2">
                        {/* Multiple Choice Rendering */}
                        {q.type === 'multiple-choice' && q.options?.map((option, idx) => {
                            const isSelected = answers[q.id] === idx;
                            const isCorrect = q.correctIndex === idx;
                            const showResult = isSubmitted;

                            let buttonClass = "w-full text-left p-3 rounded-lg border transition-all duration-200 ";

                            if (showResult) {
                                if (isCorrect) buttonClass += "bg-green-900/30 border-green-500 text-green-100";
                                else if (isSelected && !isCorrect) buttonClass += "bg-red-900/30 border-red-500 text-red-100";
                                else buttonClass += "bg-gray-700/50 border-gray-700 text-gray-400 opacity-50";
                            } else {
                                if (isSelected) buttonClass += "bg-blue-600 border-blue-500 text-white ring-2 ring-blue-400/50";
                                else buttonClass += "bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600 hover:border-gray-500";
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleSelect(q.id, idx)}
                                    disabled={isSubmitted || isGrading}
                                    className={buttonClass}
                                    data-testid={`option-${q.id}-${idx}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span>{option}</span>
                                        {showResult && isCorrect && <CheckCircle className="w-5 h-5 text-green-400" />}
                                        {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400" />}
                                    </div>
                                </button>
                            );
                        })}

                        {/* Short Answer Rendering */}
                        {q.type === 'short-answer' && (
                            <div className="space-y-2">
                                <textarea
                                    value={(answers[q.id] as string) || ''}
                                    onChange={(e) => handleTextChange(q.id, e.target.value)}
                                    disabled={isSubmitted || isGrading}
                                    placeholder="Type your answer here..."
                                    className="w-full p-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 outline-none min-h-[100px]"
                                />
                                {isSubmitted && aiResults[q.id] && (
                                    <div className={`p-3 rounded-lg border ${aiResults[q.id].pass ? 'bg-green-900/20 border-green-800' : 'bg-red-900/20 border-red-800'}`}>
                                        <div className="flex items-center gap-2 mb-1">
                                            {aiResults[q.id].pass ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />}
                                            <span className={`font-bold ${aiResults[q.id].pass ? 'text-green-400' : 'text-red-400'}`}>
                                                {aiResults[q.id].pass ? 'Correct' : 'Incorrect'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-300">{aiResults[q.id].feedback}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    {/* Explanation for MC (or generic fallback) */}
                    {isSubmitted && q.type === 'multiple-choice' && answers[q.id] !== q.correctIndex && (
                        <p className="text-sm text-red-400 mt-2" data-testid="feedback-incorrect">Incorrect. {q.explanation}</p>
                    )}
                </div>
            ))}

            <div className="pt-6 border-t border-gray-700">
                {!isSubmitted ? (
                    <button
                        onClick={handleSubmit}
                        disabled={!allAnswered || isGrading}
                        className={clsx(
                            "w-full py-3 px-6 rounded-lg font-bold text-lg transition-all flex items-center justify-center",
                            allAnswered && !isGrading
                                ? "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20"
                                : "bg-gray-700 text-gray-500 cursor-not-allowed"
                        )}
                    >
                        {isGrading ? (
                            <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Grading...
                            </>
                        ) : (
                            "Submit Answers"
                        )}
                    </button>
                ) : (
                    <div className="text-center space-y-4">
                        <div className={`p-4 rounded-lg ${score! >= section.passingThreshold ? 'bg-green-900/20 border border-green-800' : 'bg-red-900/20 border border-red-800'}`}>
                            <p
                                className={`text-xl font-bold ${score! >= section.passingThreshold ? 'text-green-400' : 'text-red-400'}`}
                                data-testid="quiz-result"
                            >
                                Result: {Math.round(score! * 100)}% - {score! >= section.passingThreshold ? 'Correct' : 'Incorrect'}
                            </p>
                            {score! < section.passingThreshold && (
                                <p className="text-gray-400 text-sm mt-1">You must pass to continue.</p>
                            )}
                        </div>

                        {score! >= section.passingThreshold ? (
                            <button
                                onClick={onNext}
                                className="w-full py-3 px-6 rounded-lg font-bold text-lg bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg shadow-blue-900/20"
                            >
                                Continue
                            </button>
                        ) : (
                            <button
                                onClick={handleRetry}
                                className="w-full py-3 px-6 rounded-lg font-bold text-lg bg-gray-700 hover:bg-gray-600 text-white transition-all"
                            >
                                Try Again
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
