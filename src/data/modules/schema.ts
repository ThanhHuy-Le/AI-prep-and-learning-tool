export interface Module {
    id: string;
    title: string;
    description: string;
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
    id: string; // Added ID for keying
    type: 'content'; // Simplified type, content blocks define the actual types
    title: string;
    content: ContentBlock[];
    notes?: string; // Teacher notes/AI context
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

export interface Question {
    id: string;
    text: string;
    options: string[];
    correctIndex: number;
    explanation: string; // Shown after answering or asked to AI
}

export interface Resource {
    title: string;
    type: 'book' | 'article' | 'video';
    url?: string;
}
