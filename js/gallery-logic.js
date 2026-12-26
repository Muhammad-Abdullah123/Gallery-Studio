/**
 * Pure filtering, sorting, searching, favorites persistence, and lightbox logic.
 * Kept DOM-free for clarity, reuse, and fast node:test unit verification.
 */

export const FAVORITES_STORAGE_KEY = 'lumina_favorites_v1';

export function filterAndSortPhotos(photos, options = {}) {
  const {
    category = 'All Images',
    query = '',
    sortBy = 'newest',
    favoriteIds = [],
  } = options;

  const favSet = favoriteIds instanceof Set ? favoriteIds : new Set(favoriteIds);
  const normalizedCategory = String(category || 'All Images').trim().toLowerCase();
  const normalizedQuery = String(query || '').trim().toLowerCase();

  const filtered = photos.filter((photo) => {
    let matchesCategory = true;
    if (normalizedCategory === 'favorites') {
      matchesCategory = favSet.has(photo.id);
    } else if (normalizedCategory !== 'all images' && normalizedCategory !== 'all') {
      matchesCategory = photo.category.toLowerCase() === normalizedCategory;
    }

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const titleHit = photo.title.toLowerCase().includes(normalizedQuery);
    const categoryHit = photo.category.toLowerCase().includes(normalizedQuery);
    const tagHit = Array.isArray(photo.tags)
      ? photo.tags.some((tag) => String(tag).toLowerCase().includes(normalizedQuery))
      : false;

    return titleHit || categoryHit || tagHit;
  });

  const sorted = [...filtered];
  if (sortBy === 'oldest') {
    sorted.sort((a, b) => a.date.localeCompare(b.date));
  } else if (sortBy === 'alpha') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // default: newest first
    sorted.sort((a, b) => b.date.localeCompare(a.date));
  }

  return sorted;
}

export function countForCategory(photos, category, favoriteIds = []) {
  const favSet = favoriteIds instanceof Set ? favoriteIds : new Set(favoriteIds);
  if (category === 'All Images' || category === 'All') {
    return photos.length;
  }
  if (category === 'Favorites') {
    return photos.filter((photo) => favSet.has(photo.id)).length;
  }
  const target = category.toLowerCase();
  return photos.filter((photo) => photo.category.toLowerCase() === target).length;
}

export function toggleFavoriteId(favoriteIds, photoId) {
  const next = new Set(favoriteIds instanceof Set ? favoriteIds : favoriteIds);
  if (next.has(photoId)) {
    next.delete(photoId);
  } else {
    next.add(photoId);
  }
  return Array.from(next);
}

export function loadFavorites(storage, key = FAVORITES_STORAGE_KEY) {
  try {
    if (!storage) return [];
    const raw = storage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveFavorites(storage, favoriteIds, key = FAVORITES_STORAGE_KEY) {
  try {
    if (!storage) return false;
    const list = Array.from(new Set(favoriteIds));
    storage.setItem(key, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function getWrappedIndex(currentIndex, step, totalItems) {
  if (!Number.isFinite(totalItems) || totalItems <= 0) {
    return -1;
  }
  const safeIndex = Number.isFinite(currentIndex) ? currentIndex : 0;
  return (safeIndex + step + totalItems * Math.abs(step || 1)) % totalItems;
}

export function formatCounter(index, total) {
  if (!total || total <= 0 || index < 0) {
    return '0 / 0';
  }
  return `${index + 1} / ${total}`;
}

export function canDownloadPhoto(photo) {
  return Boolean(photo && photo.downloadable === true && photo.src);
}

export function validateContactForm(values) {
  const name = String(values?.name || '').trim();
  const email = String(values?.email || '').trim();
  const message = String(values?.message || '').trim();
  const errors = {};

  if (name.length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (message.length < 10) {
    errors.message = 'Please include a message of at least 10 characters.';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
