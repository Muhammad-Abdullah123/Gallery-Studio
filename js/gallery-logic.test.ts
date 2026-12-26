import test from 'node:test';
import assert from 'node:assert/strict';
import { GALLERY_PHOTOS } from './gallery-data.js';
import {
  canDownloadPhoto,
  countForCategory,
  filterAndSortPhotos,
  formatCounter,
  getWrappedIndex,
  loadFavorites,
  saveFavorites,
  toggleFavoriteId,
} from './gallery-logic.js';

const REQUIRED_CATEGORIES = [
  'Nature & Landscapes',
  'Architecture & Cities',
  'Wildlife & Animals',
  'Travel & Adventure',
  'Art & Abstract',
];

test('dataset includes at least 50 unique photos with >= 10 per category', () => {
  assert.ok(GALLERY_PHOTOS.length >= 50);

  const ids = new Set(GALLERY_PHOTOS.map((p: { id: string }) => p.id));
  const srcs = new Set(GALLERY_PHOTOS.map((p: { src: string }) => p.src));
  assert.equal(ids.size, GALLERY_PHOTOS.length);
  assert.equal(srcs.size, GALLERY_PHOTOS.length);

  for (const cat of REQUIRED_CATEGORIES) {
    const count = countForCategory(GALLERY_PHOTOS, cat);
    assert.ok(count >= 10, `Expected >= 10 items in ${cat}, got ${count}`);
  }
});

test('filterAndSortPhotos filters by category, Favorites, and All Images', () => {
  const all = filterAndSortPhotos(GALLERY_PHOTOS, { category: 'All Images' });
  assert.equal(all.length, 50);

  const nature = filterAndSortPhotos(GALLERY_PHOTOS, { category: 'Nature & Landscapes' });
  assert.equal(nature.length, 10);
  assert.ok(nature.every((p: { category: string }) => p.category === 'Nature & Landscapes'));

  const favs = filterAndSortPhotos(GALLERY_PHOTOS, {
    category: 'Favorites',
    favoriteIds: ['nat-01', 'art-04'],
  });
  assert.equal(favs.length, 2);
});

test('filterAndSortPhotos searches title, category, and tags case-insensitively', () => {
  const byTitle = filterAndSortPhotos(GALLERY_PHOTOS, { query: 'CATHEDRAL' });
  assert.ok(byTitle.some((p: { id: string }) => p.id === 'nat-01'));

  const byTag = filterAndSortPhotos(GALLERY_PHOTOS, { query: 'brutalist' });
  assert.ok(byTag.some((p: { id: string }) => p.id === 'arc-06'));

  const byCategory = filterAndSortPhotos(GALLERY_PHOTOS, { query: 'wildlife' });
  assert.equal(byCategory.length, 10);

  const empty = filterAndSortPhotos(GALLERY_PHOTOS, { query: 'no-such-match-999' });
  assert.equal(empty.length, 0);
});

test('filterAndSortPhotos sorts by newest, oldest, and alphabetical', () => {
  const newest = filterAndSortPhotos(GALLERY_PHOTOS, { sortBy: 'newest' });
  assert.ok(newest[0].date >= newest[newest.length - 1].date);

  const oldest = filterAndSortPhotos(GALLERY_PHOTOS, { sortBy: 'oldest' });
  assert.ok(oldest[0].date <= oldest[oldest.length - 1].date);

  const alpha = filterAndSortPhotos(GALLERY_PHOTOS, { sortBy: 'alpha' });
  assert.ok(alpha[0].title.localeCompare(alpha[1].title) <= 0);
  assert.ok(alpha[0].title.localeCompare(alpha[alpha.length - 1].title) <= 0);
});

test('favorites toggle and storage helpers persist cleanly and handle invalid JSON', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => mem.set(k, v),
  };

  let favs: string[] = [];
  favs = toggleFavoriteId(favs, 'nat-01');
  favs = toggleFavoriteId(favs, 'wil-01');
  assert.deepEqual(favs, ['nat-01', 'wil-01']);

  assert.equal(saveFavorites(mockStorage, favs), true);
  assert.deepEqual(loadFavorites(mockStorage), ['nat-01', 'wil-01']);

  favs = toggleFavoriteId(favs, 'nat-01');
  assert.deepEqual(favs, ['wil-01']);

  mockStorage.setItem('lumina_favorites_v1', '{broken-json');
  assert.deepEqual(loadFavorites(mockStorage), []);
});

test('lightbox navigation wrapping, counters, and download rights gate work', () => {
  assert.equal(getWrappedIndex(0, -1, 10), 9);
  assert.equal(getWrappedIndex(9, 1, 10), 0);
  assert.equal(getWrappedIndex(0, 1, 0), -1);
  assert.equal(formatCounter(0, 50), '1 / 50');
  assert.equal(formatCounter(-1, 0), '0 / 0');

  const downloadableItem = GALLERY_PHOTOS.find((p: { downloadable: boolean }) => p.downloadable);
  const restrictedItem = GALLERY_PHOTOS.find((p: { downloadable: boolean }) => !p.downloadable);
  assert.equal(canDownloadPhoto(downloadableItem), true);
  assert.equal(canDownloadPhoto(restrictedItem), false);
});
