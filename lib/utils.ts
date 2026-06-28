/**
 * lib/utils.ts
 * Utility functions shared across the application
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge Tailwind classes safely */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number with K/M suffix */
export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

/** Format duration in seconds to mm:ss or h:mm:ss */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Format VP (Valorant Points) with comma separator */
export function formatVP(amount: number): string {
  return amount.toLocaleString();
}

/** Return a relative time string (e.g. "3 hours ago") */
export function timeAgo(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return d.toLocaleDateString();
}

/** Format countdown from now to a target ISO date */
export function countdown(target: string): string {
  const diff = new Date(target).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/** Rank tier → display color */
export function rankColor(tierName?: string): string {
  if (!tierName) return '#94a3b8';
  const name = tierName.toLowerCase();
  if (name.includes('radiant'))  return '#fffbeb';
  if (name.includes('immortal')) return '#ff4655';
  if (name.includes('ascendant')) return '#5cffc0';
  if (name.includes('diamond')) return '#a78bfa';
  if (name.includes('platinum')) return '#38bdf8';
  if (name.includes('gold'))    return '#fbbf24';
  if (name.includes('silver'))  return '#94a3b8';
  if (name.includes('bronze'))  return '#b45309';
  if (name.includes('iron'))    return '#64748b';
  return '#94a3b8';
}

/** Skin rarity → color */
export function rarityColor(rarity: string): string {
  const r = rarity?.toLowerCase() ?? '';
  if (r === 'ultra' || r === 'exclusive') return '#ffd700';
  if (r === 'premium') return '#a855f7';
  if (r === 'deluxe')  return '#3b82f6';
  if (r === 'select')  return '#60a5fa';
  return '#64748b';
}

/** KDA string formatter */
export function formatKDA(k: number, d: number, a: number): string {
  const ratio = ((k + a / 2) / Math.max(1, d)).toFixed(2);
  return `${k}/${d}/${a} (${ratio})`;
}

/** Clamp a value between min and max */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/** Delay for a given number of ms (useful in demos) */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Get initials from a name */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map(w => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('');
}
