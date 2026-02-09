import { describe, it, expect } from 'vitest';
import { generateResponse } from './ai';

// Debug Test: attempts to connect to the REAL Gemini API using the .env file
// distinct from integration tests which mock the key
describe('AI Service Connection Debug', () => {

    it('Should have an API Key present', () => {
        const key = import.meta.env.VITE_GEMINI_API_KEY;
        console.log('DEBUG: VITE_GEMINI_API_KEY length:', key ? key.length : 'undefined');
        expect(key).toBeDefined();
        expect(key).not.toBe('');
        // Do not log the full key for security, but check if it looks like a key
        expect(key).toMatch(/^AIza/);
    });

    it('Should return a response from the REAL API', async () => {
        // Simple prompt, short response
        const response = await generateResponse("Hello, are you online? Reply with 'Yes'.");
        console.log('DEBUG: Real API Response:', response);

        // If it returns the error message, the test should fail
        if (response.includes("I'm having trouble connecting")) {
            throw new Error(`Connection Failed: ${response}`);
        }

        expect(response).toBeDefined();
        expect(typeof response).toBe('string');
        expect(response.length).toBeGreaterThan(0);
    }, 20000);
});
