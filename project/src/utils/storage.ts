import { TasteProfile, FormData } from '../types';

const STORAGE_KEYS = {
  PROFILES: 'taste_mirror_profiles',
  FORM_DATA: 'taste_mirror_form_data',
  SETTINGS: 'taste_mirror_settings'
};

export const saveProfile = (profile: TasteProfile, formData: FormData): void => {
  try {
    const profiles = getProfiles();
    const newProfile = {
      ...profile,
      id: Date.now().toString(),
      formData
    };
    profiles.unshift(newProfile);
    
    // Keep only last 10 profiles
    const limitedProfiles = profiles.slice(0, 10);
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(limitedProfiles));
  } catch (error) {
    console.warn('Failed to save profile to localStorage:', error);
  }
};

export const getProfiles = (): any[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PROFILES);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to load profiles from localStorage:', error);
    return [];
  }
};

export const saveFormData = (formData: FormData): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.FORM_DATA, JSON.stringify(formData));
  } catch (error) {
    console.warn('Failed to save form data to localStorage:', error);
  }
};

export const getFormData = (): FormData | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FORM_DATA);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.warn('Failed to load form data from localStorage:', error);
    return null;
  }
};

export const clearAllData = (): void => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  } catch (error) {
    console.warn('Failed to clear localStorage:', error);
  }
};