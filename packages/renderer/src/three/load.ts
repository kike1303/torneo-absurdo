// Loads the botarga GLB and its faces (013). The CSP rules (ADR-0012): no workers, no Draco nor
// KTX2, and the images embedded in the GLB go through `<img>` (`img-src blob:`), because the
// default `ImageBitmapLoader` fetches their `blob:` URL and `connect-src 'self'` blocks that.
// The GLB is compressed with `EXT_meshopt_compression` (TA-70): the decoder is a WASM module
// embedded in Three (`'wasm-unsafe-eval'` is already in `script-src`), decoding on the main thread
// (`useWorkers` is never called) in a few milliseconds.
import {
  SRGBColorSpace,
  TextureLoader,
  type AnimationClip,
  type Mesh,
  type MeshStandardMaterial,
  type Texture,
} from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { GLTFLoader, type GLTF, type GLTFParser } from 'three/addons/loaders/GLTFLoader.js';
import {
  CLIP_NAMES,
  FACE_CODES,
  OPTIONAL_CLIP_NAMES,
  type ClipDurations,
  type ClipName,
  type FaceCode,
} from '../model/pose.ts';
import type { Gaits } from '../model/gait.ts';
import { RendererError } from '../player/errors.ts';
import type { Side } from '../timeline/types.ts';
import { groundWalks } from './gait.ts';
import type { AccessoryModel, BotargaModel, FighterLook, SkinModel } from './types.ts';

/** A body that can fight: the base botarga or a skin (022), with its own clips. */
export interface Body {
  readonly gltf: GLTF;
  readonly clips: ReadonlyMap<string, AnimationClip>;
  readonly durations: ClipDurations;
  /** The root motion taken out of its walk clips (TA-74). */
  readonly gaits: Gaits;
}

export interface LoadedAccessory {
  readonly model: AccessoryModel;
  readonly gltf: GLTF;
}

/** What one side fights in (022). */
export interface Outfit {
  readonly body: Body;
  /** Absent on the base botarga. */
  readonly skin?: SkinModel;
  readonly islandImage: HTMLImageElement | null;
  readonly look: FighterLook;
  readonly accessories: readonly LoadedAccessory[];
}

export interface Botarga extends Body {
  readonly faces: ReadonlyMap<FaceCode, Texture>;
  readonly outfits: Readonly<Record<Side, Outfit>>;
  /** Every GLB loaded besides the base one (skins and accessories), to dispose. */
  readonly extras: readonly GLTF[];
}

function imagesThroughImg(parser: GLTFParser) {
  // `textureLoader` is not in the public types; it is the loader the parser uses for every image.
  (parser as unknown as { textureLoader: TextureLoader }).textureLoader = new TextureLoader(
    parser.options.manager,
  );
  return { name: 'torneo_images_through_img' };
}

async function loadFace(loader: TextureLoader, url: string): Promise<Texture> {
  const texture = await loader.loadAsync(url);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** One `Body` per GLB: both sides may share it, and its walks are grounded only once. */
const bodies = new WeakMap<GLTF, Body>();

/** Throws when a clip the pose needs is missing: a skin must bring them all, as the base does. */
function bodyOf(gltf: GLTF): Body {
  const known = bodies.get(gltf);
  if (known !== undefined) return known;
  const clips = new Map(gltf.animations.map((clip) => [clip.name, clip]));
  const durations = {} as Record<ClipName, number>;
  for (const name of CLIP_NAMES) {
    const clip = clips.get(name);
    if (clip === undefined) throw new Error(`missing clip ${name}`);
    durations[name] = clip.duration;
  }
  for (const name of OPTIONAL_CLIP_NAMES) {
    const clip = clips.get(name);
    if (clip !== undefined) durations[name] = clip.duration;
  }
  const body = { gltf, clips, durations, gaits: groundWalks(gltf.scene, clips) };
  bodies.set(gltf, body);
  return body;
}

/** Rejects with `RendererError('asset_load_failed')`. */
export async function loadBotarga(model: BotargaModel): Promise<Botarga> {
  try {
    const loader = new GLTFLoader().register(imagesThroughImg);
    loader.setMeshoptDecoder(MeshoptDecoder);
    const textures = new TextureLoader();
    // With a suit on both sides the base botarga is not worn (025): neither its GLB nor its faces
    // are fetched, about 1 MB a slow phone needs for the suits. Its body is then the first suit's.
    const suitA = model.looks?.a?.skin?.glb;
    const suitB = model.looks?.b?.skin?.glb;
    const baseUrl = suitA !== undefined && suitB !== undefined ? suitA : model.glb;
    const faceCodes =
      baseUrl === model.glb ? FACE_CODES.filter((code) => model.faces[code] !== undefined) : [];
    // Each URL once: both sides may wear the same skin or the same accessory.
    const glbs = new Map<string, Promise<GLTF>>([[baseUrl, loader.loadAsync(baseUrl)]]);
    const glb = (url: string): Promise<GLTF> => {
      let pending = glbs.get(url);
      if (pending === undefined) {
        pending = loader.loadAsync(url);
        glbs.set(url, pending);
      }
      return pending;
    };
    const outfit = async (look: FighterLook): Promise<Outfit> => {
      const island = look.skin?.islandMap?.url;
      const [gltf, islandTexture, ...accessories] = await Promise.all([
        glb(look.skin?.glb ?? model.glb),
        island === undefined ? null : textures.loadAsync(island),
        // An accessory that does not load is not worn: the fight is still shown.
        ...(look.accessories ?? []).map((accessory) =>
          glb(accessory.glb).then(
            (loaded): LoadedAccessory => ({ model: accessory, gltf: loaded }),
            () => null,
          ),
        ),
      ]);
      const islandImage = (islandTexture?.image ?? null) as HTMLImageElement | null;
      islandTexture?.dispose();
      return {
        body: bodyOf(gltf),
        skin: look.skin,
        islandImage,
        look,
        accessories: accessories.filter((accessory) => accessory !== null),
      };
    };
    const [gltf, a, b, ...faceTextures] = await Promise.all([
      glb(baseUrl),
      outfit(model.looks?.a ?? {}),
      outfit(model.looks?.b ?? {}),
      ...faceCodes.map((code) => loadFace(textures, model.faces[code] as string)),
    ]);
    const faces = new Map(faceCodes.map((code, i) => [code, faceTextures[i] as Texture]));
    const settled = await Promise.allSettled(glbs.values());
    const extras = settled
      .flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
      .filter((other) => other !== gltf);
    return { ...bodyOf(gltf), faces, outfits: { a, b }, extras };
  } catch (cause) {
    throw new RendererError('asset_load_failed', { cause });
  }
}

/** Frees what a loaded botarga holds: its faces and the geometry, materials and maps of its GLBs. */
export function disposeBotarga(botarga: Botarga): void {
  for (const texture of botarga.faces.values()) texture.dispose();
  for (const gltf of [botarga.gltf, ...botarga.extras]) {
    gltf.scene.traverse((node) => {
      const mesh = node as Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const material = mesh.material as MeshStandardMaterial;
      for (const map of [material.map, material.normalMap, material.roughnessMap]) map?.dispose();
      material.dispose();
    });
  }
}

/**
 * A botarga loaded ahead of its renderer (025): the host starts it while the fight has not begun,
 * so the GLBs are fetched and decoded before t = 0. One renderer takes it; if none does, `discard`
 * frees it. Opaque to the host: it only passes it back in `Renderer3dOptions.prepared`.
 */
export interface PreparedBotarga {
  readonly model: BotargaModel;
  /** Hands the loaded botarga to one renderer; a second call gets `null`. */
  take(): Promise<Botarga> | null;
  /** Frees it unless a renderer took it. */
  discard(): void;
}

export function prepareBotarga(model: BotargaModel): PreparedBotarga {
  return { model, ...takeOnce(loadBotarga(model), disposeBotarga) };
}

/** One taker for `loading`; without one, `discard` hands what it loaded to `dispose`. */
export function takeOnce<T>(
  loading: Promise<T>,
  dispose: (value: T) => void,
): { take(): Promise<T> | null; discard(): void } {
  // A failure is reported by the one that takes it, never as an unhandled rejection.
  loading.catch(() => undefined);
  let taken = false;
  return {
    take() {
      if (taken) return null;
      taken = true;
      return loading;
    },
    discard() {
      if (taken) return;
      taken = true;
      void loading.then(dispose, () => undefined);
    },
  };
}
