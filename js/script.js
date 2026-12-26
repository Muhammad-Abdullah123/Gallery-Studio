import { CATEGORY_LIST, GALLERY_PHOTOS } from './gallery-data.js';
import { initAuroraCanvas } from './aurora-canvas.js';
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

(() => {
  const ZOOM_STEPS = [1, 1.5, 2.25, 3];

  const state = {
    activeCategory: 'All Images',
    searchQuery: '',
    sortBy: 'newest',
    favoriteIds: loadFavorites(window.localStorage),
    visiblePhotos: [],
    lightboxIndex: -1,
    isLightboxOpen: false,
    zoomLevel: 1,
    panX: 0,
    panY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    lastFocused: null,
    skeletonTimer: 0,
  };

  const dom = {
    heroSection: document.getElementById('home'),
    auroraCanvas: document.getElementById('aurora-canvas'),
    menuToggle: document.getElementById('menu-toggle'),
    mobileNav: document.getElementById('mobile-nav'),
    statTotalPhotos: document.getElementById('stat-total-photos'),
    statFavoritesCount: document.getElementById('stat-favorites-count'),
    filterBar: document.getElementById('filter-bar'),
    searchInput: document.getElementById('gallery-search'),
    searchClear: document.getElementById('search-clear'),
    sortSelect: document.getElementById('gallery-sort'),
    resultsSummary: document.getElementById('results-summary'),
    galleryGrid: document.getElementById('gallery-grid'),
    galleryPrevBtn: document.getElementById('gallery-prev-btn'),
    galleryNextBtn: document.getElementById('gallery-next-btn'),
    emptyState: document.getElementById('empty-state'),
    emptyTitle: document.getElementById('empty-title'),
    emptyCopy: document.getElementById('empty-copy'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    collectionsGrid: document.getElementById('collections-grid'),
    copyrightYear: document.getElementById('copyright-year'),
    navLinks: Array.from(document.querySelectorAll('[data-nav-link]')),
    sections: Array.from(document.querySelectorAll('main section[id]')),

    lightbox: document.getElementById('lightbox'),
    lightboxViewport: document.getElementById('lightbox-viewport'),
    lightboxImage: document.getElementById('lightbox-image'),
    lightboxFallback: document.getElementById('lightbox-fallback'),
    lightboxFallbackTitle: document.getElementById('lightbox-fallback-title'),
    lightboxCounter: document.getElementById('lightbox-counter'),
    lightboxCategory: document.getElementById('lightbox-category'),
    lightboxTitle: document.getElementById('lightbox-title'),
    lightboxDescription: document.getElementById('lightbox-description'),
    lightboxTags: document.getElementById('lightbox-tags'),
    lightboxLocation: document.getElementById('lightbox-location'),
    lightboxCamera: document.getElementById('lightbox-camera'),
    lightboxExposure: document.getElementById('lightbox-exposure'),
    lightboxClose: document.getElementById('lightbox-close'),
    lightboxPrev: document.getElementById('lightbox-prev'),
    lightboxNext: document.getElementById('lightbox-next'),
    lightboxFavBtn: document.getElementById('lightbox-fav-btn'),
    lightboxDownloadBtn: document.getElementById('lightbox-download-btn'),
    zoomInBtn: document.getElementById('zoom-in-btn'),
    zoomOutBtn: document.getElementById('zoom-out-btn'),
    zoomLevel: document.getElementById('zoom-level'),
  };

  function createHeartSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '17');
    svg.setAttribute('height', '17');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>';
    return svg;
  }

  function updateStatsAndCounts() {
    if (dom.statTotalPhotos) {
      dom.statTotalPhotos.textContent = String(GALLERY_PHOTOS.length);
    }
    if (dom.statFavoritesCount) {
      dom.statFavoritesCount.textContent = String(state.favoriteIds.length).padStart(2, '0');
    }

    if (dom.filterBar) {
      dom.filterBar.querySelectorAll('.filter-btn').forEach((btn) => {
        const cat = btn.dataset.category;
        const countEl = btn.querySelector('.filter-count');
        if (countEl) {
          countEl.textContent = String(countForCategory(GALLERY_PHOTOS, cat, state.favoriteIds));
        }
        const isActive = cat === state.activeCategory;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }
  }

  function renderFilterButtons() {
    if (!dom.filterBar) return;
    dom.filterBar.textContent = '';

    const fragment = document.createDocumentFragment();
    CATEGORY_LIST.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn';
      btn.dataset.category = cat;
      btn.setAttribute('aria-pressed', String(cat === state.activeCategory));
      if (cat === state.activeCategory) btn.classList.add('is-active');

      const label = document.createElement('span');
      label.textContent = cat;

      const count = document.createElement('span');
      count.className = 'filter-count';
      count.textContent = String(countForCategory(GALLERY_PHOTOS, cat, state.favoriteIds));

      btn.append(label, count);
      fragment.appendChild(btn);
    });

    dom.filterBar.appendChild(fragment);
  }

  function renderCollections() {
    if (!dom.collectionsGrid) return;
    dom.collectionsGrid.textContent = '';

    const themed = CATEGORY_LIST.filter((c) => c !== 'All Images' && c !== 'Favorites');
    const fragment = document.createDocumentFragment();

    themed.forEach((category) => {
      const cover = GALLERY_PHOTOS.find((p) => p.category === category);
      const count = countForCategory(GALLERY_PHOTOS, category);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'collection-card';
      card.dataset.selectCollection = category;

      if (cover) {
        const img = document.createElement('img');
        img.className = 'collection-bg';
        img.src = cover.src;
        img.alt = '';
        img.loading = 'lazy';
        img.setAttribute('referrerpolicy', 'no-referrer');
        img.addEventListener('error', () => {
          img.hidden = true;
        });
        card.appendChild(img);
      }

      const scrim = document.createElement('span');
      scrim.className = 'collection-scrim';
      scrim.setAttribute('aria-hidden', 'true');

      const content = document.createElement('span');
      content.className = 'collection-content';

      const countEl = document.createElement('span');
      countEl.className = 'collection-count';
      countEl.textContent = `${count} images`;

      const name = document.createElement('h3');
      name.className = 'collection-name';
      name.textContent = category;

      content.append(countEl, name);
      card.append(scrim, content);
      fragment.appendChild(card);
    });

    dom.collectionsGrid.appendChild(fragment);
  }

  function createGalleryCard(photo, index) {
    const article = document.createElement('article');
    article.className = 'gallery-card';
    article.style.animationDelay = `${Math.min(index * 24, 320)}ms`;

    const isFav = state.favoriteIds.includes(photo.id);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'card-fav-btn';
    favBtn.dataset.favId = photo.id;
    favBtn.setAttribute('aria-pressed', String(isFav));
    favBtn.setAttribute(
      'aria-label',
      isFav ? `Remove ${photo.title} from favorites` : `Add ${photo.title} to favorites`
    );
    if (isFav) favBtn.classList.add('is-favorited');
    favBtn.appendChild(createHeartSvg());

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'card-trigger';
    if (photo.aspect === 'portrait') trigger.classList.add('is-portrait');
    if (photo.aspect === 'square') trigger.classList.add('is-square');
    trigger.dataset.photoIndex = String(index);
    trigger.setAttribute('aria-label', `View ${photo.title}, ${photo.category}`);

    const img = document.createElement('img');
    img.className = 'card-image';
    img.src = photo.src;
    img.alt = photo.alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.setAttribute('referrerpolicy', 'no-referrer');

    const fallback = document.createElement('div');
    fallback.className = 'image-fallback';
    fallback.hidden = true;
    const fbTitle = document.createElement('span');
    fbTitle.className = 'fallback-title';
    fbTitle.textContent = photo.title;
    const fbSub = document.createElement('span');
    fbSub.className = 'fallback-sub';
    fbSub.textContent = `${photo.category} · Unavailable`;
    fallback.append(fbTitle, fbSub);

    img.addEventListener('error', () => {
      img.hidden = true;
      fallback.hidden = false;
    });

    const overlay = document.createElement('div');
    overlay.className = 'card-overlay';

    const meta = document.createElement('p');
    meta.className = 'card-meta';
    meta.textContent = photo.category;

    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = photo.title;

    const reveal = document.createElement('div');
    reveal.className = 'card-reveal';
    const revealInner = document.createElement('div');
    revealInner.className = 'card-reveal-inner';

    const desc = document.createElement('p');
    desc.className = 'card-description';
    desc.textContent = photo.description;

    const action = document.createElement('span');
    action.className = 'card-action';
    action.textContent = photo.downloadable ? 'Inspect & download' : 'Inspect frame';

    revealInner.append(desc, action);
    reveal.appendChild(revealInner);
    overlay.append(meta, title, reveal);
    trigger.append(img, fallback, overlay);

    article.append(favBtn, trigger);
    return article;
  }

  function renderSkeletons(count = 8) {
    if (!dom.galleryGrid) return;
    dom.galleryGrid.hidden = false;
    if (dom.emptyState) dom.emptyState.hidden = true;
    dom.galleryGrid.textContent = '';

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i += 1) {
      const skel = document.createElement('div');
      skel.className = 'skeleton-card';
      skel.setAttribute('aria-hidden', 'true');
      fragment.appendChild(skel);
    }
    dom.galleryGrid.appendChild(fragment);
  }

  function renderGallery({ withSkeleton = false } = {}) {
    if (!dom.galleryGrid) return;

    window.clearTimeout(state.skeletonTimer);

    const commit = () => {
      state.visiblePhotos = filterAndSortPhotos(GALLERY_PHOTOS, {
        category: state.activeCategory,
        query: state.searchQuery,
        sortBy: state.sortBy,
        favoriteIds: state.favoriteIds,
      });

      if (dom.resultsSummary) {
        const noun = state.visiblePhotos.length === 1 ? 'image' : 'images';
        dom.resultsSummary.textContent = `Showing ${state.visiblePhotos.length} of ${GALLERY_PHOTOS.length} ${noun}`;
      }

      const disableNav = state.visiblePhotos.length === 0;
      if (dom.galleryPrevBtn) dom.galleryPrevBtn.disabled = disableNav;
      if (dom.galleryNextBtn) dom.galleryNextBtn.disabled = disableNav;

      dom.galleryGrid.textContent = '';

      if (state.visiblePhotos.length === 0) {
        dom.galleryGrid.hidden = true;
        if (dom.emptyState) dom.emptyState.hidden = false;

        if (state.activeCategory === 'Favorites' && !state.searchQuery.trim()) {
          dom.emptyTitle.textContent = 'No favorite images saved yet';
          dom.emptyCopy.textContent =
            'Tap the heart icon on any photograph to build your personal collection across sessions.';
        } else {
          dom.emptyTitle.textContent = 'No images match your search';
          dom.emptyCopy.textContent = `No results in "${state.activeCategory}" for "${state.searchQuery.trim()}". Try a different title, category, or tag.`;
        }
        return;
      }

      dom.galleryGrid.hidden = false;
      if (dom.emptyState) dom.emptyState.hidden = true;

      const fragment = document.createDocumentFragment();
      state.visiblePhotos.forEach((photo, idx) => {
        fragment.appendChild(createGalleryCard(photo, idx));
      });
      dom.galleryGrid.appendChild(fragment);
    };

    if (withSkeleton) {
      renderSkeletons(6);
      state.skeletonTimer = window.setTimeout(commit, 160);
    } else {
      commit();
    }
  }

  function handleToggleFavorite(photoId) {
    state.favoriteIds = toggleFavoriteId(state.favoriteIds, photoId);
    saveFavorites(window.localStorage, state.favoriteIds);
    updateStatsAndCounts();

    const isFav = state.favoriteIds.includes(photoId);

    // Sync grid button immediately without tearing down DOM/scroll
    const gridBtn = dom.galleryGrid?.querySelector(`.card-fav-btn[data-fav-id="${photoId}"]`);
    if (gridBtn) {
      gridBtn.classList.toggle('is-favorited', isFav);
      gridBtn.setAttribute('aria-pressed', String(isFav));
      const photo = GALLERY_PHOTOS.find((p) => p.id === photoId);
      if (photo) {
        gridBtn.setAttribute(
          'aria-label',
          isFav ? `Remove ${photo.title} from favorites` : `Add ${photo.title} to favorites`
        );
      }
    }

    // Sync lightbox button if showing the same photo
    const activePhoto = state.visiblePhotos[state.lightboxIndex];
    if (activePhoto && activePhoto.id === photoId) {
      syncLightboxFavorite(activePhoto);
    }

    // If currently inside Favorites filter and user unfavorited, refresh cleanly
    if (state.activeCategory === 'Favorites') {
      if (state.isLightboxOpen) {
        closeLightbox();
      }
      renderGallery();
    }
  }

  function setCategory(category, { withSkeleton = false, scrollToGallery = false } = {}) {
    state.activeCategory = category;
    updateStatsAndCounts();
    renderGallery({ withSkeleton });

    if (scrollToGallery) {
      document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function resetFilters() {
    state.activeCategory = 'All Images';
    state.searchQuery = '';
    state.sortBy = 'newest';
    if (dom.searchInput) dom.searchInput.value = '';
    if (dom.searchClear) dom.searchClear.hidden = true;
    if (dom.sortSelect) dom.sortSelect.value = 'newest';
    updateStatsAndCounts();
    renderGallery();
  }

  /* Lightbox Zoom, Pan, Download & Navigation
     ======================================================================== */

  function applyZoomTransform() {
    if (!dom.lightboxImage || !dom.lightboxViewport) return;
    dom.lightboxImage.style.transform = `translate3d(${state.panX}px, ${state.panY}px, 0) scale(${state.zoomLevel})`;
    dom.lightboxViewport.classList.toggle('is-zoomed', state.zoomLevel > 1);
    if (dom.zoomLevel) {
      dom.zoomLevel.textContent = `${Math.round(state.zoomLevel * 100)}%`;
    }
    if (dom.zoomOutBtn) dom.zoomOutBtn.disabled = state.zoomLevel <= ZOOM_STEPS[0];
    if (dom.zoomInBtn) {
      dom.zoomInBtn.disabled = state.zoomLevel >= ZOOM_STEPS[ZOOM_STEPS.length - 1];
    }
  }

  function resetZoom() {
    state.zoomLevel = 1;
    state.panX = 0;
    state.panY = 0;
    state.isDragging = false;
    dom.lightboxViewport?.classList.remove('is-dragging');
    applyZoomTransform();
  }

  function stepZoom(direction) {
    const currentIdx = ZOOM_STEPS.findIndex((s) => s >= state.zoomLevel);
    const nextIdx = Math.max(0, Math.min(ZOOM_STEPS.length - 1, currentIdx + direction));
    state.zoomLevel = ZOOM_STEPS[nextIdx];
    if (state.zoomLevel === 1) {
      state.panX = 0;
      state.panY = 0;
    }
    applyZoomTransform();
  }

  function syncLightboxFavorite(photo) {
    if (!dom.lightboxFavBtn || !photo) return;
    const isFav = state.favoriteIds.includes(photo.id);
    dom.lightboxFavBtn.classList.toggle('is-favorited', isFav);
    dom.lightboxFavBtn.setAttribute('aria-pressed', String(isFav));
    dom.lightboxFavBtn.setAttribute(
      'aria-label',
      isFav ? `Remove ${photo.title} from favorites` : `Add ${photo.title} to favorites`
    );
  }

  function populateLightbox(photo, index) {
    if (!photo) return;
    resetZoom();

    dom.lightboxCounter.textContent = formatCounter(index, state.visiblePhotos.length);
    dom.lightboxCategory.textContent = photo.category;
    dom.lightboxTitle.textContent = photo.title;
    dom.lightboxDescription.textContent = photo.description;
    dom.lightboxTags.textContent = photo.tags.map((t) => `#${t}`).join('  ');
    dom.lightboxLocation.textContent = `${photo.location} (${photo.date.slice(0, 4)})`;
    dom.lightboxCamera.textContent = photo.camera;
    dom.lightboxExposure.textContent = photo.exposure;

    dom.lightboxFallback.hidden = true;
    dom.lightboxFallbackTitle.textContent = photo.title;
    dom.lightboxImage.hidden = false;
    dom.lightboxImage.alt = photo.alt;
    dom.lightboxImage.src = photo.src;

    syncLightboxFavorite(photo);

    if (canDownloadPhoto(photo)) {
      dom.lightboxDownloadBtn.hidden = false;
      dom.lightboxDownloadBtn.href = photo.src;
      dom.lightboxDownloadBtn.download = `${photo.id}-gallery-studio.jpg`;
      dom.lightboxDownloadBtn.setAttribute('aria-label', `Download ${photo.title}`);
    } else {
      dom.lightboxDownloadBtn.hidden = true;
      dom.lightboxDownloadBtn.removeAttribute('href');
    }

    const disableNav = state.visiblePhotos.length <= 1;
    dom.lightboxPrev.disabled = disableNav;
    dom.lightboxNext.disabled = disableNav;
  }

  function openLightbox(index, sourceEl = null) {
    if (!state.visiblePhotos.length || index < 0 || index >= state.visiblePhotos.length) return;
    state.lastFocused = sourceEl || document.activeElement;
    state.lightboxIndex = index;
    state.isLightboxOpen = true;

    populateLightbox(state.visiblePhotos[index], index);
    dom.lightbox.hidden = false;
    document.body.classList.add('is-lightbox-open');

    requestAnimationFrame(() => {
      dom.lightbox.classList.add('is-open');
      dom.lightboxClose.focus({ preventScroll: true });
    });
  }

  function closeLightbox() {
    if (!state.isLightboxOpen) return;
    state.isLightboxOpen = false;
    resetZoom();
    dom.lightbox.classList.remove('is-open');
    document.body.classList.remove('is-lightbox-open');

    window.setTimeout(() => {
      if (!state.isLightboxOpen) {
        dom.lightbox.hidden = true;
        if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
          state.lastFocused.focus({ preventScroll: true });
        }
      }
    }, 220);
  }

  function navigateLightbox(step) {
    if (!state.isLightboxOpen || state.visiblePhotos.length <= 1) return;
    const nextIdx = getWrappedIndex(state.lightboxIndex, step, state.visiblePhotos.length);
    if (nextIdx < 0) return;

    state.lightboxIndex = nextIdx;
    dom.lightboxImage.classList.add('is-switching');
    window.setTimeout(() => {
      populateLightbox(state.visiblePhotos[nextIdx], nextIdx);
      requestAnimationFrame(() => {
        dom.lightboxImage.classList.remove('is-switching');
      });
    }, 100);
  }

  function openByPhotoId(photoId) {
    let idx = state.visiblePhotos.findIndex((p) => p.id === photoId);
    if (idx === -1) {
      resetFilters();
      idx = state.visiblePhotos.findIndex((p) => p.id === photoId);
    }
    if (idx !== -1) openLightbox(idx);
  }

  /* Navigation, Mobile Menu & Scroll Reveal
     ======================================================================== */

  function setMobileMenuOpen(isOpen) {
    if (!dom.menuToggle || !dom.mobileNav) return;
    dom.menuToggle.setAttribute('aria-expanded', String(isOpen));
    dom.menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    dom.mobileNav.hidden = !isOpen;
  }

  function updateActiveNav(id) {
    dom.navLinks.forEach((link) => {
      const match = link.dataset.navLink === id;
      link.classList.toggle('is-active', match);
    });
  }

  function setupScrollSpy() {
    if (!dom.sections.length) return;
    let ticking = false;
    const sync = () => {
      const markerY = window.scrollY + Math.min(window.innerHeight * 0.3, 220);
      let activeId = dom.sections[0].id;
      for (const section of dom.sections) {
        if (section.offsetTop <= markerY) activeId = section.id;
      }
      if (state.activeCategory === 'Favorites' && activeId === 'gallery') {
        activeId = 'favorites';
      }
      updateActiveNav(activeId);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(sync);
        }
      },
      { passive: true }
    );
    sync();
  }

  function setupScrollReveal() {
    const targets = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!targets.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    document.documentElement.classList.add('js-anim');
    const reveal = (el) => {
      const delay = Number(el.dataset.revealDelay || 0);
      if (delay > 0) el.style.transitionDelay = `${delay}ms`;
      el.classList.add('is-revealed');
    };

    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
        requestAnimationFrame(() => reveal(el));
      } else {
        obs.observe(el);
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        targets.forEach((el) => {
          if (!el.classList.contains('is-revealed') && el.getBoundingClientRect().top < window.innerHeight * 1.08) {
            reveal(el);
            obs.unobserve(el);
          }
        });
      },
      { passive: true }
    );
  }

  /* Event Wiring
     ======================================================================== */

  function bindEvents() {
    dom.filterBar?.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      setCategory(btn.dataset.category, { withSkeleton: true });
    });

    dom.collectionsGrid?.addEventListener('click', (e) => {
      const card = e.target.closest('.collection-card');
      if (!card) return;
      setCategory(card.dataset.selectCollection, { withSkeleton: true, scrollToGallery: true });
    });

    document.querySelectorAll('[data-open-favorites="true"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        setMobileMenuOpen(false);
        setCategory('Favorites', { scrollToGallery: true });
        updateActiveNav('favorites');
      });
    });

    document.querySelectorAll('[data-footer-category]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        setCategory(link.dataset.footerCategory, { scrollToGallery: true });
      });
    });

    document.querySelectorAll('[data-open-id]').forEach((btn) => {
      btn.addEventListener('click', () => openByPhotoId(btn.dataset.openId));
    });

    dom.searchInput?.addEventListener('input', () => {
      state.searchQuery = dom.searchInput.value;
      if (dom.searchClear) dom.searchClear.hidden = state.searchQuery.length === 0;
      renderGallery();
    });

    dom.searchClear?.addEventListener('click', () => {
      state.searchQuery = '';
      dom.searchInput.value = '';
      dom.searchClear.hidden = true;
      renderGallery();
      dom.searchInput.focus();
    });

    dom.sortSelect?.addEventListener('change', () => {
      state.sortBy = dom.sortSelect.value;
      renderGallery();
    });

    dom.resetFiltersBtn?.addEventListener('click', () => {
      resetFilters();
      dom.searchInput?.focus();
    });

    dom.galleryGrid?.addEventListener('click', (e) => {
      const favBtn = e.target.closest('.card-fav-btn');
      if (favBtn) {
        e.stopPropagation();
        handleToggleFavorite(favBtn.dataset.favId);
        return;
      }
      const trigger = e.target.closest('.card-trigger');
      if (trigger) {
        openLightbox(Number(trigger.dataset.photoIndex), trigger);
      }
    });

    dom.galleryPrevBtn?.addEventListener('click', () => {
      if (!state.visiblePhotos.length) return;
      openLightbox(getWrappedIndex(0, -1, state.visiblePhotos.length));
    });

    dom.galleryNextBtn?.addEventListener('click', () => {
      if (!state.visiblePhotos.length) return;
      openLightbox(0);
    });

    // Lightbox actions
    dom.lightbox?.addEventListener('click', (e) => {
      if (e.target.closest('[data-lightbox-close="true"]')) closeLightbox();
    });
    dom.lightboxClose?.addEventListener('click', closeLightbox);
    dom.lightboxPrev?.addEventListener('click', () => navigateLightbox(-1));
    dom.lightboxNext?.addEventListener('click', () => navigateLightbox(1));
    dom.zoomInBtn?.addEventListener('click', () => stepZoom(1));
    dom.zoomOutBtn?.addEventListener('click', () => stepZoom(-1));

    dom.lightboxFavBtn?.addEventListener('click', () => {
      const active = state.visiblePhotos[state.lightboxIndex];
      if (active) handleToggleFavorite(active.id);
    });

    dom.lightboxImage?.addEventListener('error', () => {
      dom.lightboxImage.hidden = true;
      dom.lightboxFallback.hidden = false;
    });

    // Click to zoom & pointer drag to pan when zoomed
    let movedDuringDrag = false;
    dom.lightboxViewport?.addEventListener('pointerdown', (e) => {
      if (state.zoomLevel <= 1) return;
      state.isDragging = true;
      movedDuringDrag = false;
      state.dragStartX = e.clientX - state.panX;
      state.dragStartY = e.clientY - state.panY;
      dom.lightboxViewport.classList.add('is-dragging');
      dom.lightboxViewport.setPointerCapture?.(e.pointerId);
    });

    dom.lightboxViewport?.addEventListener('pointermove', (e) => {
      if (!state.isDragging) return;
      movedDuringDrag = true;
      state.panX = Math.max(-420, Math.min(420, e.clientX - state.dragStartX));
      state.panY = Math.max(-320, Math.min(320, e.clientY - state.dragStartY));
      applyZoomTransform();
    });

    dom.lightboxViewport?.addEventListener('pointerup', () => {
      state.isDragging = false;
      dom.lightboxViewport?.classList.remove('is-dragging');
    });

    dom.lightboxImage?.addEventListener('click', () => {
      if (movedDuringDrag) {
        movedDuringDrag = false;
        return;
      }
      if (state.zoomLevel > 1) {
        resetZoom();
      } else {
        stepZoom(1);
      }
    });

    // Mobile drawer
    dom.menuToggle?.addEventListener('click', () => {
      const open = dom.menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!open);
    });

    dom.mobileNav?.addEventListener('click', (e) => {
      if (e.target.closest('a') && !e.target.closest('[data-open-favorites]')) {
        setMobileMenuOpen(false);
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (state.isLightboxOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLightbox();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          navigateLightbox(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          navigateLightbox(-1);
        } else if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          stepZoom(1);
        } else if (e.key === '-') {
          e.preventDefault();
          stepZoom(-1);
        }
        return;
      }

      if (e.key === 'Escape' && dom.menuToggle?.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
        dom.menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && dom.menuToggle?.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
      }
    });
  }

  function init() {
    if (dom.copyrightYear) {
      dom.copyrightYear.textContent = String(new Date().getFullYear());
    }
    renderFilterButtons();
    renderCollections();
    updateStatsAndCounts();
    renderGallery({ withSkeleton: false });
    setupScrollSpy();
    setupScrollReveal();
    initAuroraCanvas(dom.auroraCanvas, dom.heroSection);
    bindEvents();
  }

  init();
})();
