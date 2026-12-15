import { describe, expect, it } from 'vitest';
import { sectionOf } from './nav-section.js';

describe('sectionOf (026)', () => {
  it.each([
    ['/es', 'arena'],
    ['/es/', 'arena'],
    ['/es/botarga', 'botarga'],
    ['/es/pvp/fights', 'botarga'],
    ['/es/pvp/fights/12', 'botarga'],
    ['/es/pvp/leaderboard', 'rankings'],
    ['/es/leaderboard', 'rankings'],
    ['/es/shop', 'shop'],
    ['/es/fights', 'replays'],
    ['/es/fights/7', 'replays'],
    ['/es/friends/invite', 'friends'],
    ['/es/account', 'me'],
    ['/es/bets', 'me'],
    ['/es/login', 'me'],
  ])('%s is %s', (path, section) => {
    expect(sectionOf(path, 'es')).toBe(section);
  });

  it('is null outside the sections and outside the locale', () => {
    expect(sectionOf('/es/dev/arena', 'es')).toBeNull();
    expect(sectionOf('/en/shop', 'es')).toBeNull();
    expect(sectionOf('/espanol', 'es')).toBeNull();
  });
});
