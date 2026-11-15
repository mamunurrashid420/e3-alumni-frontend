import { create } from 'zustand';
import type { SiteSettings } from '@/types/api';
import { apiClient } from '@/api/client';

type SiteSettingsStatus = 'idle' | 'loading' | 'loaded' | 'error';

interface SiteSettingsState {
  settings: SiteSettings | null;
  status: SiteSettingsStatus;
  /** Fetches the settings once per page load; a no-op unless idle or after an error. */
  load: () => Promise<void>;
}

/**
 * Admin-editable site settings, loaded once and shared by every consumer. Not persisted: payment
 * details and messages must always come fresh from the API, never from an old copy.
 */
export const useSiteSettingsStore = create<SiteSettingsState>()((set, get) => ({
  settings: null,
  status: 'idle',
  load: async () => {
    const { status } = get();
    if (status !== 'idle' && status !== 'error') return;
    set({ status: 'loading' });
    try {
      const response = await apiClient.getSiteSettings();
      set({ settings: response.data, status: 'loaded' });
    } catch {
      set({ settings: null, status: 'error' });
    }
  },
}));
