import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  HOUSE_LOOKS,
  HOUSE_UNIFORM,
  houseLooks,
  lookKey,
  wardrobeCatalog,
} from './botarga-model.js';

const uniform = (id: string, file: string) =>
  fileURLToPath(new URL(`../../../../../../content/models/uniform/${id}/${file}`, import.meta.url));

describe('the house uniform (TA-91)', () => {
  it('is in content/models/uniform, out of the wardrobe a player picks from', () => {
    expect(HOUSE_UNIFORM).toEqual(['tournament_shirt', 'tournament_pants']);
    for (const id of HOUSE_UNIFORM) {
      expect(existsSync(uniform(id, `${id}.glb`)), id).toBe(true);
      expect(existsSync(uniform(id, 'accessory.json')), id).toBe(true);
    }
    const { accessories } = wardrobeCatalog();
    for (const id of HOUSE_UNIFORM) expect(accessories).not.toContain(id);
  });

  it('dresses both fighters of a house fight', () => {
    expect(HOUSE_LOOKS.a?.wear).toEqual(HOUSE_UNIFORM);
    expect(HOUSE_LOOKS.b?.wear).toEqual(HOUSE_UNIFORM);
  });
});

describe('houseLooks (025)', () => {
  it('dresses each side with the suit of its character', () => {
    expect(houseLooks('rat', 'ogre')).toEqual({ a: { skin: 'rat' }, b: { skin: 'ogre' } });
  });

  it('puts the house uniform on a side without a suit', () => {
    expect(houseLooks(null, 'rat')).toEqual({ a: { wear: HOUSE_UNIFORM }, b: { skin: 'rat' } });
    expect(houseLooks(null, null)).toEqual(HOUSE_LOOKS);
  });
});

describe('lookKey (025)', () => {
  it('is the same for equal looks in new objects, so the stage does not reload', () => {
    expect(lookKey(houseLooks('rat', 'ogre'))).toBe(lookKey(houseLooks('rat', 'ogre')));
    expect(lookKey({ a: { colors: { z1: '#000000', z2: '#ffffff' } } })).toBe(
      lookKey({ a: { colors: { z2: '#ffffff', z1: '#000000' } } }),
    );
  });

  it('changes when a side wears something else', () => {
    expect(lookKey(houseLooks('rat', 'ogre'))).not.toBe(lookKey(houseLooks('rat', 'plumber')));
    expect(lookKey(houseLooks('rat', null))).not.toBe(lookKey(houseLooks('rat', 'ogre')));
    expect(lookKey(undefined)).not.toBe(lookKey(HOUSE_LOOKS));
  });
});
