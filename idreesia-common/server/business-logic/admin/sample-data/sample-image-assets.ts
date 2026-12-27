import { readFile } from 'fs/promises';

/*
 * The stock photos the base sample data uses: AI-made faces for people, and
 * photos of the Stores and Purchasing items, packed as base64 JPEGs into two
 * JSON files in idreesia-common/private/sample-data/ (credits in CREDITS.md
 * there). They are registered in package.js as server-only assets, so they
 * never reach the client bundle; the Assets path must match that
 * registration exactly, "private/" prefix included.
 */

const FACES_ASSET = 'private/sample-data/faces.json';
const ITEMS_ASSET = 'private/sample-data/items.json';

export interface SampleImageAssets {
  /** Base64 JPEGs of adult men's faces, matching the sample names. */
  faces: string[];
  /** Base64 JPEGs keyed by sampleImageKey() of the item's name. */
  items: Record<string, string>;
}

const readAsset = async <T>(path: string): Promise<T> =>
  JSON.parse(await readFile(Assets.absoluteFilePath(path), 'utf8')) as T;

let loading: Promise<SampleImageAssets> | null = null;

/** Reads the photos once and keeps them for later runs. */
export function loadSampleImageAssets(): Promise<SampleImageAssets> {
  if (!loading) {
    loading = Promise.all([
      readAsset<string[]>(FACES_ASSET),
      readAsset<Record<string, string>>(ITEMS_ASSET),
    ])
      .then(([faces, items]) => ({ faces, items }))
      .catch(error => {
        loading = null;
        throw error;
      });
  }
  return loading;
}
