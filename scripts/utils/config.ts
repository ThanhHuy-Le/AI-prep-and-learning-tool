/**
 * Central configuration for the AI Content Factory pipeline.
 * Update model names here to change them across all agents.
 */

export const MODELS = {
    /** Fast model — used for high-volume tasks (slides, quizzes, image analysis) */
    fast: 'gemini-3-flash-preview',
    /** Quality model — used for critical single-run tasks (compiler, master, planner) */
    quality: 'gemini-3-pro-preview',
} as const;

export type ModelVersion = typeof MODELS[keyof typeof MODELS];

/**
 * Returns the appropriate model based on the quality setting.
 * Reads from PIPELINE_QUALITY env var if set.
 */
export const getModel = (
    tier: 'fast' | 'quality' | 'always-fast' | 'always-quality'
): ModelVersion => {
    const envQuality = process.env.PIPELINE_QUALITY === 'quality';

    switch (tier) {
        case 'always-fast':
            return MODELS.fast;
        case 'always-quality':
            return MODELS.quality;
        case 'quality':
            return MODELS.quality;
        case 'fast':
            return envQuality ? MODELS.quality : MODELS.fast;
        default:
            return MODELS.fast;
    }
};
