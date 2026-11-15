import { useEffect } from 'react';
import { useSiteSettingsStore } from '@/stores/siteSettingsStore';

/**
 * The only values the site may show when settings are loading or failed to load. They are
 * non-sensitive display settings; nothing payment-related or personal ever has a frontend fallback.
 */
export const SETTINGS_DISPLAY_FALLBACK = {
  noticeTickerSpeed: 80,
} as const;

/**
 * SSC/JSC batch years offered on the membership form, newest first. Fixed in code (not a site
 * setting); the backend's StoreMembershipApplicationRequest accepts the same range.
 */
export const BATCH_YEARS = { earliest: 1969, latest: 2040 } as const;

export const BATCH_YEAR_OPTIONS: number[] = Array.from(
  { length: BATCH_YEARS.latest - BATCH_YEARS.earliest + 1 },
  (_, i) => BATCH_YEARS.latest - i,
);

/** Site settings shared across the page; starts the one-time load on first use. */
export function useSiteSettings() {
  const settings = useSiteSettingsStore((state) => state.settings);
  const status = useSiteSettingsStore((state) => state.status);
  const load = useSiteSettingsStore((state) => state.load);

  useEffect(() => {
    load();
  }, [load]);

  return { settings, status, load };
}
