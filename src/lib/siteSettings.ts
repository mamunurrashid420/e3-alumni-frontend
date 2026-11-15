import { useEffect } from 'react';
import { useSiteSettingsStore } from '@/stores/siteSettingsStore';
import type { SiteSettings } from '@/types/api';

export type OnlinePaymentMethod = 'BKASH' | 'BANK_TRANSFER';

export const PAYMENT_METHOD_LABELS: Record<OnlinePaymentMethod, string> = {
  BKASH: 'BKash',
  BANK_TRANSFER: 'Bank Transfer',
};

function filled(value: string | null | undefined): boolean {
  return Boolean(value && value.trim() !== '');
}

/**
 * Payment methods that can be offered: bKash only with a bKash number, bank transfer only with a
 * bank name and account number. Nothing until the settings have loaded.
 */
export function availablePaymentMethods(payment: SiteSettings['payment'] | null): OnlinePaymentMethod[] {
  if (!payment) return [];
  const methods: OnlinePaymentMethod[] = [];
  if (filled(payment.bkash_number)) methods.push('BKASH');
  if (filled(payment.bank_name) && filled(payment.bank_account_number)) methods.push('BANK_TRANSFER');
  return methods;
}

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

/**
 * Payment-method options for a payment form. Clears the selected method if it stops being available,
 * and reports whether the form may be submitted (settings loaded and at least one method offered).
 */
export function usePaymentMethods(selected: string | undefined, clearSelected: () => void) {
  const { settings, status } = useSiteSettings();
  const methods = status === 'loaded' ? availablePaymentMethods(settings?.payment ?? null) : [];
  const selectedUnavailable = Boolean(selected) && status === 'loaded' && !methods.includes(selected as OnlinePaymentMethod);

  useEffect(() => {
    if (selectedUnavailable) clearSelected();
  }, [selectedUnavailable, clearSelected]);

  return { methods, status, canSubmit: status === 'loaded' && methods.length > 0 };
}
