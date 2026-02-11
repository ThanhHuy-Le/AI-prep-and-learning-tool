import { describe, it, expect } from 'vitest';
import { generateWithMeta } from '../utils/gemini.js';
import { MODELS } from '../utils/config.js';

/**
 * LIVE API TEST — calls the real Gemini API with Google Search grounding.
 * Prints the full response structure for debugging/understanding.
 */
describe('Grounding Debug', () => {
    it('Should return a grounded response and print full structure', async () => {
        const response = await generateWithMeta(
            MODELS.fast,
            'What is the capital of France?',
            [{ googleSearch: {} }]
        );

        // Print the FULL response for debugging
        console.log('=== FULL GROUNDING RESPONSE ===');
        console.log(JSON.stringify(response, null, 2));
        console.log('=== END RESPONSE ===');

        // Extract text (primary or fallback)
        let text = response.text;
        if (!text) {
            const parts = response.candidates?.[0]?.content?.parts;
            if (parts && parts.length > 0) {
                text = parts.map((p: any) => p.text || '').join('');
            }
        }

        console.log('Extracted text:', text);

        // Assert text was returned
        expect(text).toBeTruthy();
        expect(text!.toLowerCase()).toContain('paris');

        // Assert grounding metadata exists
        const metadata = response.candidates?.[0]?.groundingMetadata;
        console.log('Grounding metadata keys:', metadata ? Object.keys(metadata) : 'NONE');
        expect(metadata).toBeTruthy();
        expect(metadata?.webSearchQueries).toBeDefined();
        expect(metadata!.webSearchQueries!.length).toBeGreaterThan(0);
    }, 30000); // 30s timeout for live API
});
