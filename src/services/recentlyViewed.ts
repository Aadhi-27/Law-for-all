import { LawItem } from '../types';
import { LAWS_DATABASE } from '../data/lawsDatabase';

const STORAGE_KEY = 'nyaya_recently_viewed_laws';
const MAX_RECENT_ITEMS = 5;

// Default initial recent laws shown after initial onboarding & login
export const DEFAULT_RECENT_LAW_IDS: string[] = [
  'const_art_21',             // Article 21 - Right to Life & Personal Liberty
  'consumer_protection_act',  // Consumer Protection - Defective Goods & Services
  'traffic_digilocker_rule',  // Motor Vehicles - Digital Driving Licence Validity
];

/**
 * Retrieve the last 3-5 laws browsed by the user.
 * Automatically initializes with default essential constitutional and citizen rights
 * so the section is immediately accessible upon first login.
 */
export function getRecentlyViewedLaws(): LawItem[] {
  if (typeof window === 'undefined') {
    return DEFAULT_RECENT_LAW_IDS.map((id) => LAWS_DATABASE.find((law) => law.id === id)!).filter(Boolean);
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let ids: string[] = [];

    if (raw) {
      ids = JSON.parse(raw);
    } else {
      // Seed default recent laws so the user has immediate access
      ids = [...DEFAULT_RECENT_LAW_IDS];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      ids = [...DEFAULT_RECENT_LAW_IDS];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    }

    const items = ids
      .map((id) => LAWS_DATABASE.find((law) => law.id === id))
      .filter((law): law is LawItem => Boolean(law));

    // Ensure at least 3 laws are present if available
    if (items.length < 3) {
      for (const defId of DEFAULT_RECENT_LAW_IDS) {
        if (!items.some((i) => i.id === defId)) {
          const found = LAWS_DATABASE.find((l) => l.id === defId);
          if (found) items.push(found);
        }
        if (items.length >= 3) break;
      }
    }

    return items.slice(0, MAX_RECENT_ITEMS);
  } catch (e) {
    console.warn('Error reading recently viewed laws:', e);
    return DEFAULT_RECENT_LAW_IDS.map((id) => LAWS_DATABASE.find((l) => l.id === id)!).filter(Boolean);
  }
}

/**
 * Record a law as browsed/viewed.
 * Moves this law to the front of the list, keeps up to 5 items,
 * and notifies listeners.
 */
export function recordLawView(lawId: string): LawItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const current = getRecentlyViewedLaws();
    const existingIds = current.map((law) => law.id);

    // Deduplicate and place lawId at the top
    const updatedIds = [lawId, ...existingIds.filter((id) => id !== lawId)].slice(0, MAX_RECENT_ITEMS);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIds));

    // Dispatch custom event for real-time reactive sync across components
    window.dispatchEvent(new CustomEvent('nyaya_recent_laws_changed', { detail: { lawId } }));

    return updatedIds
      .map((id) => LAWS_DATABASE.find((l) => l.id === id))
      .filter((law): law is LawItem => Boolean(law));
  } catch (e) {
    console.warn('Error recording law view:', e);
    return getRecentlyViewedLaws();
  }
}

/**
 * Clear recently viewed laws history.
 */
export function clearRecentlyViewedLaws(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('nyaya_recent_laws_changed'));
  } catch (e) {
    console.warn('Error clearing recently viewed laws:', e);
  }
}
