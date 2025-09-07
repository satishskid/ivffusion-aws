
const API_KEY_STORAGE_KEY = 'primaryCareAssistantApiKey';

/**
 * Saves the user's Gemini API key to local storage.
 * @param key The API key to save.
 */
export const saveApiKey = (key: string): void => {
  try {
    localStorage.setItem(API_KEY_STORAGE_KEY, key);
  } catch (error) {
    console.error("Error saving API key to local storage:", error);
  }
};

/**
 * Loads the user's Gemini API key from local storage.
 * @returns The API key, or null if it's not set.
 */
export const loadApiKey = (): string | null => {
  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY);
  } catch (error) {
    console.error("Error loading API key from local storage:", error);
    return null;
  }
};

/**
 * Clears the user's Gemini API key from local storage.
 */
export const clearApiKey = (): void => {
  try {
    localStorage.removeItem(API_KEY_STORAGE_KEY);
  } catch (error)
 {
    console.error("Error clearing API key from local storage:", error);
  }
};
