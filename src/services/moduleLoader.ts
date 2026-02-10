
import type { Module } from '../data/modules/schema';

const REGISTRY_URL = '/learning_modules/modules.json';

export const moduleLoader = {
    async getAllModules(): Promise<Module[]> {
        try {
            const response = await fetch(`${REGISTRY_URL}?t=${Date.now()}`);
            if (!response.ok) {
                if (response.status === 404) {
                    console.warn('modules.json not found. Ensure pipeline has run.');
                    return [];
                }
                throw new Error(`Failed to fetch registry: ${response.statusText}`);
            }
            const modules = await response.json();
            return modules;
        } catch (error) {
            console.error('Error loading modules:', error);
            return [];
        }
    },

    async getModule(slug: string): Promise<Module | null> {
        try {
            // We can fetch specific module manifest if registry is lightweight,
            // or just find it in the registry if it's heavy.
            // For robustness, let's try ensuring we get the latest specific manifest.
            const response = await fetch(`/learning_modules/${slug}/module.json?t=${Date.now()}`);
            if (!response.ok) return null;
            return await response.json();
        } catch (error) {
            console.error(`Error loading module ${slug}:`, error);
            return null;
        }
    }
};
