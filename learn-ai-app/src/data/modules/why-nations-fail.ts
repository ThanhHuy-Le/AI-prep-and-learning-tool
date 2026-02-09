import type { Module } from './schema';

export const whyNationsFailModule: Module = {
    id: 'why-nations-fail',
    title: 'Why Nations Fail: The Origins of Power, Prosperity, and Poverty',
    description: 'Understand the critical role of political and economic institutions in determining the fate of nations.',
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
                    content: [
                        {
                            type: 'text',
                            content: `
**Nogales, Arizona** and **Nogales, Sonora**. One city, divided by a fence.

On one side:
*   Average income: $30,000
*   High life expectancy
*   Paved roads, law and order, functioning healthcare.

On the other side, just feet away:
*   Average income: $10,000
*   High infant mortality
*   Poor infrastructure, crime, corruption.

**Why?** Same geography, same culture, same climate. The difference is **Institutions**.
              `
                        },
                        {
                            type: 'image',
                            url: 'https://images.unsplash.com/photo-1592496001020-d31bd830651f?auto=format&fit=crop&q=80&w=1000',
                            alt: 'Border fence separating two cities',
                            caption: 'The border fence is not just a physical barrier, but an institutional one.'
                        }
                    ]
                },
                {
                    id: 'slide-1.2',
                    type: 'content',
                    title: 'Implicit vs. Extractive Institutions',
                    content: [
                        {
                            type: 'text',
                            content: `
Acemoglu and Robinson argue that institutions generally fall into two categories:

### 1. Inclusive Institutions
*   **Political:** Pluralistic power sharing, rule of law, democratic accountability.
*   **Economic:** Secure property rights, open markets, freedom to contract, access to education.
*   **Result:** Innovation, investment, and sustained growth.

### 2. Extractive Institutions
*   **Political:** Power concentrated in the hands of a few (elite), lack of constraints.
*   **Economic:** Designed to extract resources from the many for the benefit of the few.
*   **Result:** Stagnation, poverty, and instability.
              `
                        }
                    ]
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
                    text: 'How do inclusive economic institutions foster growth?',
                    options: [
                        'By printing more money',
                        'By encouraging innovation through secure property rights and level playing fields',
                        'By ensuring the government owns all factories',
                        'By restricting trade with other nations'
                    ],
                    correctIndex: 1,
                    explanation: 'Innovation requires the assurance that you can keep the fruits of your labor.'
                }
            ]
        }
    ]
};
