/** The sections of the game (026). `me` goes to the account, or to sign in without a session. */
export type NavSection = 'arena' | 'botarga' | 'shop' | 'rankings' | 'me' | 'replays' | 'friends';

const ME = new Set(['account', 'bets', 'preferences', 'login', 'welcome', 'onboarding']);

/** The section a path belongs to, for `aria-current`; `null` outside the game sections. */
export function sectionOf(path: string, locale: string): NavSection | null {
  const prefix = `/${locale}`;
  if (path !== prefix && !path.startsWith(`${prefix}/`)) return null;
  const rest = path.slice(prefix.length);
  if (rest === '' || rest === '/') return 'arena';
  const parts = rest.split('/');
  const first = parts[1] ?? '';
  if (first === 'botarga') return 'botarga';
  if (first === 'pvp') return parts[2] === 'leaderboard' ? 'rankings' : 'botarga';
  if (first === 'shop') return 'shop';
  if (first === 'leaderboard') return 'rankings';
  if (first === 'fights') return 'replays';
  if (first === 'friends') return 'friends';
  if (ME.has(first)) return 'me';
  return null;
}
