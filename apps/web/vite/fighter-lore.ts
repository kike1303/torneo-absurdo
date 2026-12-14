// The name and the epithet of each fighter (010 RF56), read at build time from the frontmatter of
// content/characters/<slug>/lore.<locale>.md. They are never copied to apps/web/messages/: those
// files are under AGPL, and LICENSE-CONTENT.md reserves all of content/, names included. Only these
// two fields reach the bundle. Next to them goes the suit each one wears (025), the `model` of its
// character.json, checked against content/models/skins/ so a typo fails the build.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { parse } from 'yaml';

export const FIGHTER_LORE_ID = 'virtual:fighter-lore';
const RESOLVED_ID = `\0${FIGHTER_LORE_ID}`;
/** `<repo>/content/characters`, from this file: never from the root Vite was started with. */
export const DEFAULT_CHARACTERS_DIR = path.resolve(
  fileURLToPath(new URL('../../../content/characters/', import.meta.url)),
);
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const MODEL = /^[a-z0-9_]{1,40}$/;

export interface FighterText {
  readonly name: string;
  readonly epithet: string;
}

type LoreLocale = 'en' | 'es';

export type FighterLore = Record<string, Record<LoreLocale, FighterText>>;

function fieldsOf(text: string, file: string): FighterText {
  const block = FRONTMATTER.exec(text)?.[1];
  const data: unknown = block === undefined ? undefined : parse(block);
  const { name, epithet } = (data ?? {}) as { name?: unknown; epithet?: unknown };
  if (typeof name !== 'string' || name === '' || typeof epithet !== 'string' || epithet === '') {
    throw new Error(`${file}: the frontmatter must have a name and an epithet`);
  }
  return { name, epithet };
}

/** Throws if a character lacks a field in a locale: the build fails instead of showing a gap. */
export function readFighterLore(dir = DEFAULT_CHARACTERS_DIR): FighterLore {
  const lore: FighterLore = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const text = (locale: LoreLocale): FighterText => {
      const file = path.join(dir, entry.name, `lore.${locale}.md`);
      return fieldsOf(readFileSync(file, 'utf8'), file);
    };
    lore[entry.name] = { en: text('en'), es: text('es') };
  }
  return lore;
}

/** The suits by slug: `null` without `model` (or without character.json, as in the e2e roster). */
export type FighterModels = Record<string, string | null>;

/**
 * The `model` of each character.json (025). `skinsDir` is content/models/skins/, next to the
 * characters. Throws if the value is not a suit id or the suit has no GLB.
 */
export function readFighterModels(
  dir = DEFAULT_CHARACTERS_DIR,
  skinsDir = path.join(dir, '..', 'models', 'skins'),
): FighterModels {
  const models: FighterModels = {};
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(dir, entry.name, 'character.json');
    if (!existsSync(file)) {
      models[entry.name] = null;
      continue;
    }
    let json: unknown;
    try {
      json = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      throw new Error(`${file}: not valid JSON`, { cause: error });
    }
    const model = (json as { model?: unknown } | null)?.model;
    if (model === undefined) {
      models[entry.name] = null;
      continue;
    }
    if (typeof model !== 'string' || !MODEL.test(model)) {
      throw new Error(`${file}: model must be the id of a suit`);
    }
    // Only the GLB is required: skin.json is optional for a suit (`loadLook`).
    if (!existsSync(path.join(skinsDir, model, `${model}.glb`))) {
      throw new Error(`${file}: the suit ${model} has no ${model}.glb in ${skinsDir}`);
    }
    models[entry.name] = model;
  }
  return models;
}

export function fighterLore(dir = DEFAULT_CHARACTERS_DIR): Plugin {
  return {
    name: 'torneo-fighter-lore',
    resolveId(id) {
      return id === FIGHTER_LORE_ID ? RESOLVED_ID : null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const lore = JSON.stringify(readFighterLore(dir));
      const models = JSON.stringify(readFighterModels(dir));
      return `export default ${lore};\nexport const models = ${models};`;
    },
  };
}
