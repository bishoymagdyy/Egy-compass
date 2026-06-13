import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLocaleStore = create(
  persist(
    (set) => ({
      locale: 'en', // Default language
      setLocale: (newLocale) => set({ locale: newLocale }),
    }),
    {
      name: 'egy-compass-locale', // Persisted in localStorage
    }
  )
);
