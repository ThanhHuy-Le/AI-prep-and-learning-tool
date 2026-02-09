import type { Module } from './schema';

export const whyNationsFailModule: Module = {
    id: 'why-nations-fail',
    title: 'Why Nations Fail: The Origins of Power, Prosperity, and Poverty',
    description: 'Understand the critical role of political and economic institutions in determining the fate of nations.',
    masterDoc: 'master.md',
    metadata: {
        nextRecommendations: []
    },
    sections: [
        {
            type: 'content',
            id: 'section-1',
            title: 'Introduction to Institutions',
            content: [
                {
                    id: 'slide-1.1',
                    type: 'content',
                    title: 'The Tale of Two Nogales',
                    markdownFile: 'slides/slide-1.1.md',
                    content: [] // Empty inline content as we use markdownFile
                },
                {
                    id: 'slide-1.2',
                    type: 'content',
                    title: 'Implicit vs. Extractive Institutions',
                    markdownFile: 'slides/slide-1.2.md',
                    content: []
                }
            ]
        },
        {
            type: 'quiz',
            id: 'quiz-1',
            title: 'Check Your Understanding: Institutions',
            passingThreshold: 0.8,
            explanation: 'Focus on the definitions of Inclusive and Extractive institutions discussed in Section 1.',
            questions: [
                {
                    id: 'q1',
                    type: 'multiple-choice',
                    text: 'What is the primary reason given for the difference between Nogales, AZ and Nogales, Sonora?',
                    options: [
                        'Geographical differences (Climate, Soil)',
                        'Cultural differences (Religion, Work Ethic)',
                        'Institutional differences (Laws, Politics, Economics)',
                        'Disease environments'
                    ],
                    correctIndex: 2,
                    explanation: 'The authors argue that geography and culture are held constant; the key variable is the institutional framework.'
                },
                {
                    id: 'q2',
                    type: 'multiple-choice',
                    text: 'Which of the following is a characteristic of Extractive Institutions?',
                    options: [
                        'Secure property rights for all citizens',
                        'Concentration of political power in a narrow elite',
                        'Free and open markets',
                        'High Government investment in public education'
                    ],
                    correctIndex: 1,
                    explanation: 'Extractive institutions concentrate power to extract resources from the many to the few.'
                }
            ]
        },
        {
            type: 'content',
            id: 'section-2',
            title: 'The Vicious and Virtuous Circles',
            content: [
                {
                    id: 'slide-2.1',
                    type: 'content',
                    title: 'Feedback Loops',
                    content: [
                        {
                            type: 'text',
                            content: `
History is not destiny, but it is path-dependent.

### The Virtuous Circle
Inclusive political institutions support inclusive economic institutions, which in turn empower citizens to defend the political institutions.
*   *Example:* British Rule of Law leading to the Industrial Revolution.

### The Vicious Circle
Extractive political institutions enrich the elite, who use that wealth to consolidate more power, making the institutions more extractive.
*   *Example:* Colonial legacies in Latin America often perpetuated extractive systems even after independence.
              `
                        }
                    ]
                }
            ]
        },
        {
            type: 'quiz',
            id: 'quiz-2',
            title: 'Final Knowledge Gate',
            passingThreshold: 1.0,
            questions: [
                {
                    id: 'q3',
                    type: 'short-answer',
                    text: 'In your own words, explain how inclusive economic institutions foster growth.',
                    gradingLogic: 'ai',
                    explanation: 'Key points: Innovation, secure property rights, level playing field, incentives.'
                }
            ]
        }
    ]
};
