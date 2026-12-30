import { setPersonImage } from 'meteor/idreesia-common/server/business-logic/common/set-person-image';
import { decodeAndNormalizeImage } from 'meteor/idreesia-common/server/business-logic/common/stored-images';

import type { SampleDataSummary, SampleDataUser, SampleRandom } from './common';
import { loadSampleImageAssets } from './sample-image-assets';
import type { SampleImageAssets } from './sample-image-assets';

/*
 * Photos for base sample data. A photo that cannot be stored never fails the
 * run: the record stays without one, and the summary says how many failed.
 */

/** Photos are stored a few at a time, so a run doesn't flood object storage. */
const CONCURRENCY = 4;

/**
 * The key an item's photo is found under: its name in lower case without
 * the bracketed part, so "A4 Paper" and "A4 Paper (ream)" share a photo.
 */
export const sampleImageKey = (name: string) =>
  name
    .replace(/\([^)]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

async function forEachLimited<T>(list: readonly T[], work: (item: T, index: number) => Promise<void>) {
  let next = 0;
  const worker = async () => {
    while (next < list.length) {
      const index = next;
      next += 1;
      await work(list[index], index);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, list.length) }, worker));
}

async function loadAssets(summary: SampleDataSummary): Promise<SampleImageAssets | null> {
  try {
    return await loadSampleImageAssets();
  } catch (error) {
    summary.message(`Photos were not added: the stock photos could not be read (${(error as Error).message}).`);
    return null;
  }
}

function reportFailures(summary: SampleDataSummary, label: string, failures: Error[]) {
  if (failures.length) {
    summary.message(`${label}: ${failures.length} could not be stored (${failures[0].message}).`);
  }
}

/**
 * Gives each person a profile photo, the way a photo upload does: thumbnail,
 * face vector and all. Faces are handed out in turn from a random start, so
 * neighbours in a list rarely share one.
 */
export async function addSamplePersonPhotos(
  personIds: readonly string[],
  user: SampleDataUser,
  rnd: SampleRandom,
  summary: SampleDataSummary,
  label = 'Photos'
) {
  if (!personIds.length) return;
  const assets = await loadAssets(summary);
  if (!assets || !assets.faces.length) return;
  const { faces } = assets;

  const start = rnd.between(0, faces.length - 1);
  const failures: Error[] = [];
  let added = 0;
  await forEachLimited(personIds, async (personId, index) => {
    try {
      await setPersonImage(user, personId, faces[(start + index) % faces.length]);
      added += 1;
    } catch (error) {
      failures.push(error as Error);
    }
  });
  summary.add(label, added);
  reportFailures(summary, label, failures);
}

/**
 * Stores a photo for each item that has one, before the items are inserted,
 * and gives back each stored photo's imageKey by item id: the inserts then
 * carry it and keep their own timestamps, which a later update would
 * overwrite.
 */
export async function storeSampleItemImages(
  items: ReadonlyArray<{ _id: string; name: string }>,
  store: (itemId: string, image: Buffer) => Promise<{ imageKey: string }>,
  summary: SampleDataSummary,
  label = 'Item photos'
): Promise<Map<string, string>> {
  const imageKeys = new Map<string, string>();
  if (!items.length) return imageKeys;
  const assets = await loadAssets(summary);
  if (!assets) return imageKeys;

  const withPhotos = items.filter(item => assets.items[sampleImageKey(item.name)]);
  const failures: Error[] = [];
  let added = 0;
  await forEachLimited(withPhotos, async item => {
    try {
      const image = await decodeAndNormalizeImage(assets.items[sampleImageKey(item.name)]);
      const { imageKey } = await store(item._id, image);
      imageKeys.set(item._id, imageKey);
      added += 1;
    } catch (error) {
      failures.push(error as Error);
    }
  });
  summary.add(label, added);
  reportFailures(summary, label, failures);
  return imageKeys;
}
