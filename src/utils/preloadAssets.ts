import {
  BACKGROUND_MANIFEST,
  getCharacterBustAsset,
  SHOP_DECOR_MANIFEST,
  STARTER_DECOR_MANIFEST,
} from '../data/assetManifest';
import type { NpcId } from '../types/dialogue';
import type { CharacterExpression } from '../types/vn';

// Simpan referensi Image agar browser tetap menyimpan bitmap ter-decode di memory
const preloadedImages = new Map<string, HTMLImageElement>();

function preloadSingle(src: string): Promise<void> {
  if (preloadedImages.has(src)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(() => resolve());
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
    preloadedImages.set(src, img);
  });
}

let hasStartedFullPreload = false;

/**
 * Memuat seluruh background, dekorasi, dan potret karakter ke cache browser
 * secara bertahap sejak Title Screen muncul agar pergantian adegan selalu instan.
 */
export function startFullAssetPreload(): void {
  if (hasStartedFullPreload || typeof window === 'undefined') {
    return;
  }
  hasStartedFullPreload = true;

  const bgUrls = Object.values(BACKGROUND_MANIFEST).map((b) => b.src);
  const decorUrls = [
    ...Object.values(STARTER_DECOR_MANIFEST).map((d) => d.src),
    ...Object.values(SHOP_DECOR_MANIFEST).map((d) => d.src),
  ];

  const npcs: NpcId[] = [
    'sarah_williams',
    'olivia_chen',
    'kevin_park',
    'maya_putri',
    'daniel_carter',
    'nina',
  ];
  const expressions: CharacterExpression[] = [
    'neutral',
    'smile',
    'thinking',
    'surprised',
  ];
  const portraitUrls: string[] = [];
  for (const exp of expressions) {
    for (const npc of npcs) {
      portraitUrls.push(getCharacterBustAsset(npc, exp).src);
    }
    portraitUrls.push(`/assets/protagonist/female/${exp}.png`);
    portraitUrls.push(`/assets/protagonist/male/${exp}.png`);
  }
  const extraProtagonistExps: CharacterExpression[] = [
    'embarrassed',
    'happy',
    'sad',
  ];
  for (const exp of extraProtagonistExps) {
    portraitUrls.push(`/assets/protagonist/female/${exp}.png`);
    portraitUrls.push(`/assets/protagonist/male/${exp}.png`);
  }

  // Tahap 1: Semua background duluan (prioritas utama)
  void Promise.all(bgUrls.map(preloadSingle)).then(() => {
    // Tahap 2: Dekorasi & potret karakter
    for (const url of [...decorUrls, ...portraitUrls]) {
      void preloadSingle(url);
    }
  });
}
