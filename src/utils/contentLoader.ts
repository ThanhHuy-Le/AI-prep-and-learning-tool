
/**
 * Simulates loading content from a file system or API.
 * In a real Vite app with many MD files, we might use import.meta.glob.
 * For this pilot, we can allow passing a map or fetching if not provided.
 */

export const loadModuleContent = async (path: string): Promise<string> => {
    try {
        // Ensure path starts with /
        const url = path.startsWith('/') ? path : `/${path}`;
        const response = await fetch(url);
        if (!response.ok) {
            console.warn(`Failed to load content at ${url}`);
            return '# Error Loading Content';
        }
        return await response.text();
    } catch (error) {
        console.error('Error loading content:', error);
        return '# Error';
    }
};
