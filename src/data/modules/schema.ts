export interface Module {
    id: string;
    title: string;
    description: string;
    masterDoc?: string; // The "huge markdown text file" containing all info
    sections: Section[];
    metadata: {
        nextRecommendations: Resource[];
    };
}

export type Section = ContentSection | QuizSection;

export interface ContentSection {
    type: 'content';
    id: string;
    title: string;
    content: Slide[];
}

export interface QuizSection {
    type: 'quiz';
    id: string;
    title: string;
    questions: Question[];
    passingThreshold: number; // 0.0 to 1.0
    explanation?: string; // General context for the AI when this quiz is active
}

export interface Slide {
    id: string;
    type: 'content';
    title: string;
    content: ContentBlock[];
    markdownFile?: string; // Path to external MD file (relative to module root)
    notes?: string;
}

export type ContentBlock = TextBlock | ImageBlock | CodeBlock;

export interface TextBlock {
    type: 'text';
    content: string; // Markdown supported
}

export interface ImageBlock {
    type: 'image';
    url: string;
    alt: string;
    caption?: string;
}

export interface CodeBlock {
    type: 'code';
    language: string;
    code: string;
}

export type QuestionType = 'multiple-choice' | 'short-answer';

export interface Question {
    id: string;
    type: QuestionType;
    text: string;
    // For Multiple Choice
    options?: string[];
    correctIndex?: number;
    // For Short Answer / AI Grading
    gradingLogic?: 'exact-match' | 'ai';
    idealAnswer?: string; // For AI to compare against
    explanation?: string; // Feedback
}

export interface Resource {
    title: string;
    type: 'book' | 'article' | 'video';
    url?: string;
}
