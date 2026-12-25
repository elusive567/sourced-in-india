(() => {
  'use strict';

  const STORAGE_KEY = 'sourcedInIndiaList';
  const DATA_URL = './data/specialties.json';

  const REGIONS = ['North', 'West', 'Central', 'East', 'South', 'Northeast'];
  const CATEGORIES = [
    'Textiles',
    'Handicrafts',
    'Spices & Food',
    'Tea & Coffee',
    'Jewelry',
    'Beauty & Wellness',
  ];

  const REGION_META = {
    North: { className: 'region-north', dotColor: '#3B526B' },
    West: { className: 'region-west', dotColor: '#C25232' },
    Central: { className: 'region-central', dotColor: '#A66B1B' },
    East: { className: 'region-east', dotColor: '#944051' },
    South: { className: 'region-south', dotColor: '#316450' },
    Northeast: { className: 'region-northeast', dotColor: '#26646C' },
  };

  const state = {
    statesData: [],
    selectedStateId: 'rajasthan',
    viewMode: 'map',
    filters: {
      query: '',
      region: 'All',
      category: 'All',
      giOnly: false,
    },
    showAllInSelectedState: false,
    shoppingList: [],
    drawerOpen: false,
    toastTimer: null,
    copyTimer: null,
    lastFocusedElement: null,
  };

  const el = {
    catalogStats: document.getElementById('catalogStats'),
    openDrawerBtn: document.getElementById('openDrawerBtn'),
    shoppingCountBadge: document.getElementById('shoppingCountBadge'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    filterSummary: document.getElementById('filterSummary'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    regionFilters: document.getElementById('regionFilters'),
    categoryFilters: document.getElementById('categoryFilters'),
    giOnlyToggle: document.getElementById('giOnlyToggle'),
    loadError: document.getElementById('loadError'),
    workspace: document.getElementById('workspace'),
    explorerHint: document.getElementById('explorerHint'),
    viewMapBtn: document.getElementById('viewMapBtn'),
    viewListBtn: document.getElementById('viewListBtn'),
    mapView: document.getElementById('mapView'),
    tileMap: document.getElementById('tileMap'),
    mapLegend: document.getElementById('mapLegend'),
    listView: document.getElementById('listView'),
    stateList: document.getElementById('stateList'),
    detailPanel: document.getElementById('detailPanel'),
    matchStrip: document.getElementById('matchStrip'),
    matchStripLabel: document.getElementById('matchStripLabel'),
    matchStripChips: document.getElementById('matchStripChips'),
    stateDetail: document.getElementById('stateDetail'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    shoppingDrawer: document.getElementById('shoppingDrawer'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    drawerStats: document.getElementById('drawerStats'),
    drawerBody: document.getElementById('drawerBody'),
    copyChecklistBtn: document.getElementById('copyChecklistBtn'),
    copyChecklistLabel: document.getElementById('copyChecklistLabel'),
    clearCheckedBtn: document.getElementById('clearCheckedBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    toast: document.getElementById('toast'),
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeItemId(stateId, specialtyName) {
    return `${stateId}::${specialtyName}`;
  }

  function getRegionClass(region) {
    return REGION_META[region]?.className || 'region-north';
  }

  function getRegionDot(region) {
    return REGION_META[region]?.dotColor || '#3B526B';
  }

  function hasActiveFilters() {
    return (
      state.filters.query.trim() !== '' ||
      state.filters.region !== 'All' ||
      state.filters.category !== 'All' ||
      state.filters.giOnly
    );
  }

  function hasSpecialtyFilters() {
    return (
      state.filters.query.trim() !== '' ||
      state.filters.category !== 'All' ||
      state.filters.giOnly
    );
  }

  function loadShoppingList() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.stateId === 'string' &&
          typeof item.stateName === 'string' &&
          typeof item.name === 'string'
      );
    } catch {
      return [];
    }
  }

  function saveShoppingList() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.shoppingList));
    } catch {
      showToast('Could not save list to browser storage.');
    }
  }

  function isSaved(itemId) {
    return state.shoppingList.some((item) => item.id === itemId);
  }

  function getSavedCountForState(stateId) {
    return state.shoppingList.filter((item) => item.stateId === stateId).length;
  }

  function toggleShoppingItem(stateObj, specialty) {
    const id = makeItemId(stateObj.id, specialty.name);
    const existingIndex = state.shoppingList.findIndex((item) => item.id === id);

    if (existingIndex >= 0) {
      state.shoppingList.splice(existingIndex, 1);
      saveShoppingList();
      showToast(`Removed "${specialty.name}" from your list`);
    } else {
      const samplePlace = specialty.places?.[0]?.name || '';
      state.shoppingList.push({
        id,
        stateId: stateObj.id,
        stateName: stateObj.name,
        region: stateObj.region,
        name: specialty.name,
        category: specialty.category,
        giTagged: Boolean(specialty.giTagged),
        samplePlace,
        checked: false,
      });
      saveShoppingList();
      showToast(`Added "${specialty.name}" to your list`);
    }

    renderShoppingBadge();
    renderMap();
    renderDetailPanel();
    renderDrawer();
  }

  function toggleItemChecked(itemId) {
    const target = state.shoppingList.find((item) => item.id === itemId);
    if (!target) return;
    target.checked = !target.checked;
    saveShoppingList();
    renderShoppingBadge();
    renderDrawer();
  }

  function removeItemById(itemId) {
    const idx = state.shoppingList.findIndex((item) => item.id === itemId);
    if (idx < 0) return;
    const removed = state.shoppingList.splice(idx, 1)[0];
    saveShoppingList();
    renderShoppingBadge();
    renderMap();
    renderDetailPanel();
    renderDrawer();
    showToast(`Removed "${removed.name}"`);
  }

  function clearCheckedItems() {
    const before = state.shoppingList.length;
    state.shoppingList = state.shoppingList.filter((item) => !item.checked);
    const removedCount = before - state.shoppingList.length;
    if (removedCount === 0) return;
    saveShoppingList();
    renderShoppingBadge();
    renderMap();
    renderDetailPanel();
    renderDrawer();
    showToast(`Cleared ${removedCount} checked ${removedCount === 1 ? 'item' : 'items'}`);
  }

  function clearAllItems() {
    if (state.shoppingList.length === 0) return;
    state.shoppingList = [];
    saveShoppingList();
    renderShoppingBadge();
    renderMap();
    renderDetailPanel();
    renderDrawer();
    showToast('Shopping list cleared');
  }

  function stateMatchesMetadata(stateObj, queryLower) {
    if (!queryLower) return false;
    return (
      stateObj.name.toLowerCase().includes(queryLower) ||
      (stateObj.code || '').toLowerCase().includes(queryLower) ||
      stateObj.region.toLowerCase().includes(queryLower) ||
      (stateObj.tagline || '').toLowerCase().includes(queryLower)
    );
  }

  function specialtyMatchesFilters(specialty, queryLower, skipQuery = false) {
    if (state.filters.category !== 'All' && specialty.category !== state.filters.category) {
      return false;
    }
    if (state.filters.giOnly && !specialty.giTagged) {
      return false;
    }
    if (!queryLower || skipQuery) {
      return true;
    }
    const placeText = (specialty.places || [])
      .map((p) => `${p.name} ${p.type || ''}`)
      .join(' ');
    const haystack = [
      specialty.name,
      specialty.category,
      specialty.description,
      specialty.buyingTip,
      placeText,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(queryLower);
  }

  function computeFilteredResults() {
    const queryLower = state.filters.query.trim().toLowerCase();
    const matchMap = new Map();
    const matchingStates = [];
    let totalMatchingSpecialties = 0;

    for (const stateObj of state.statesData) {
      const regionOk =
        state.filters.region === 'All' || stateObj.region === state.filters.region;
      if (!regionOk) {
        matchMap.set(stateObj.id, { matched: false, specialties: [] });
        continue;
      }

      const metaMatched = stateMatchesMetadata(stateObj, queryLower);
      const matchedSpecs = stateObj.specialties.filter((spec) =>
        specialtyMatchesFilters(spec, queryLower, metaMatched)
      );

      if (matchedSpecs.length > 0) {
        matchMap.set(stateObj.id, { matched: true, specialties: matchedSpecs });
        matchingStates.push(stateObj);
        totalMatchingSpecialties += matchedSpecs.length;
      } else {
        matchMap.set(stateObj.id, { matched: false, specialties: [] });
      }
    }

    return { matchMap, matchingStates, totalMatchingSpecialties };
  }

  function selectState(stateId, { scrollToDetail = false } = {}) {
    if (!state.statesData.some((s) => s.id === stateId)) return;
    state.selectedStateId = stateId;
    state.showAllInSelectedState = false;
    renderMap();
    renderStateList();
    renderDetailPanel();

    if (scrollToDetail && window.innerWidth < 960) {
      el.detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setViewMode(mode) {
    state.viewMode = mode === 'list' ? 'list' : 'map';
    const isMap = state.viewMode === 'map';
    el.viewMapBtn.classList.toggle('is-active', isMap);
    el.viewMapBtn.setAttribute('aria-pressed', String(isMap));
    el.viewListBtn.classList.toggle('is-active', !isMap);
    el.viewListBtn.setAttribute('aria-pressed', String(!isMap));
    el.mapView.hidden = !isMap;
    el.listView.hidden = isMap;
    el.explorerHint.textContent = isMap
      ? 'Select any tile on the stylized map to inspect its craft heritage'
      : 'Browse states alphabetically and pick one to explore';
  }

  function resetFilters() {
    state.filters = {
      query: '',
      region: 'All',
      category: 'All',
      giOnly: false,
    };
    state.showAllInSelectedState = false;
    el.searchInput.value = '';
    el.clearSearchBtn.hidden = true;
    renderAll();
  }

  function renderCatalogStats() {
    const totalStates = state.statesData.length;
    const totalItems = state.statesData.reduce((acc, s) => acc + s.specialties.length, 0);
    const totalGi = state.statesData.reduce(
      (acc, s) => acc + s.specialties.filter((i) => i.giTagged).length,
      0
    );
    el.catalogStats.textContent = `${totalStates} states & UTs · ${totalItems} specialties · ${totalGi} GI-tagged`;
  }

  function renderShoppingBadge() {
    const total = state.shoppingList.length;
    el.shoppingCountBadge.textContent = String(total);
    el.openDrawerBtn.setAttribute(
      'aria-label',
      `Open My Shopping List (${total} ${total === 1 ? 'item' : 'items'})`
    );
  }

  function renderFilterControls() {
    const regionButtons = ['All', ...REGIONS]
      .map((region) => {
        const isActive = state.filters.region === region;
        const label = region === 'All' ? 'All Regions' : region;
        const dot =
          region === 'All'
            ? ''
            : `<span class="region-dot" style="background-color: ${getRegionDot(region)}" aria-hidden="true"></span>`;
        return `<button type="button" class="pill${isActive ? ' is-active' : ''}" data-region="${escapeHtml(region)}" aria-pressed="${isActive}">${dot}<span>${escapeHtml(label)}</span></button>`;
      })
      .join('');
    el.regionFilters.innerHTML = regionButtons;

    const categoryButtons = ['All', ...CATEGORIES]
      .map((category) => {
        const isActive = state.filters.category === category;
        const label = category === 'All' ? 'All Categories' : category;
        return `<button type="button" class="chip${isActive ? ' is-active' : ''}" data-category="${escapeHtml(category)}" aria-pressed="${isActive}">${escapeHtml(label)}</button>`;
      })
      .join('');
    el.categoryFilters.innerHTML = categoryButtons;

    el.giOnlyToggle.classList.toggle('is-active', state.filters.giOnly);
    el.giOnlyToggle.setAttribute('aria-pressed', String(state.filters.giOnly));

    el.clearSearchBtn.hidden = state.filters.query.length === 0;
    el.resetFiltersBtn.hidden = !hasActiveFilters();
  }

  function renderFilterSummary(results) {
    const { matchingStates, totalMatchingSpecialties } = results;
    const totalItems = state.statesData.reduce((acc, s) => acc + s.specialties.length, 0);

    if (!hasActiveFilters()) {
      el.filterSummary.textContent = `Showing all ${state.statesData.length} states & UTs`;
      return;
    }

    if (matchingStates.length === 0) {
      el.filterSummary.textContent = '0 matching states';
      return;
    }

    el.filterSummary.textContent = `${matchingStates.length} ${matchingStates.length === 1 ? 'state' : 'states'} · ${totalMatchingSpecialties} of ${totalItems} specialties`;
  }

  function renderMapLegend() {
    el.mapLegend.innerHTML = REGIONS.map((region) => {
      const isActive = state.filters.region === region;
      return `<button type="button" class="legend-item ${getRegionClass(region)}${isActive ? ' is-active' : ''}" data-legend-region="${escapeHtml(region)}" title="Filter by ${escapeHtml(region)}">
        <span class="legend-swatch" aria-hidden="true"></span>
        <span>${escapeHtml(region)}</span>
      </button>`;
    }).join('');
  }

  function renderMap(resultsOverride) {
    const { matchMap } = resultsOverride || computeFilteredResults();
    const showBadges = hasSpecialtyFilters();

    const waterLabels = [
      `<span class="map-water-label" style="grid-row: 7 / 9; grid-column: 1;" aria-hidden="true">Arabian<br>Sea</span>`,
      `<span class="map-water-label" style="grid-row: 7 / 9; grid-column: 5 / 7;" aria-hidden="true">Bay of<br>Bengal</span>`,
    ].join('');

    const tilesHtml = state.statesData
      .map((stateObj) => {
        const { row, col } = stateObj.gridPos;
        const matchInfo = matchMap.get(stateObj.id) || { matched: false, specialties: [] };
        const isSelected = state.selectedStateId === stateObj.id;
        const isDimmed = hasActiveFilters() && !matchInfo.matched;
        const savedCount = getSavedCountForState(stateObj.id);
        const badgeCount = showBadges && matchInfo.matched ? matchInfo.specialties.length : 0;

        const classes = ['map-tile', getRegionClass(stateObj.region)];
        if (isSelected) classes.push('is-selected');
        if (isDimmed) classes.push('is-dimmed');

        const ariaParts = [stateObj.name, stateObj.region];
        if (badgeCount > 0) {
          ariaParts.push(`${badgeCount} matching ${badgeCount === 1 ? 'specialty' : 'specialties'}`);
        } else {
          ariaParts.push(`${stateObj.specialties.length} specialties`);
        }
        if (savedCount > 0) {
          ariaParts.push(`${savedCount} saved`);
        }

        return `<button
          type="button"
          class="${classes.join(' ')}"
          style="grid-row: ${row}; grid-column: ${col};"
          data-state-id="${escapeHtml(stateObj.id)}"
          title="${escapeHtml(stateObj.name)} — ${escapeHtml(stateObj.region)} (${matchInfo.specialties.length || stateObj.specialties.length})"
          aria-label="${escapeHtml(ariaParts.join(', '))}"
          aria-pressed="${isSelected}"
        >
          <span class="tile-code">${escapeHtml(stateObj.code)}</span>
          ${badgeCount > 0 ? `<span class="tile-match-count" aria-hidden="true">${badgeCount}</span>` : ''}
          ${savedCount > 0 ? `<span class="tile-saved-dot" aria-hidden="true"></span>` : ''}
        </button>`;
      })
      .join('');

    el.tileMap.innerHTML = waterLabels + tilesHtml;
  }

  function renderStateList(resultsOverride) {
    const { matchMap, matchingStates } = resultsOverride || computeFilteredResults();
    const sorted = [...matchingStates].sort((a, b) => a.name.localeCompare(b.name));

    if (sorted.length === 0) {
      el.stateList.innerHTML = `<li class="list-empty-msg">No states match your current search or filters.</li>`;
      return;
    }

    el.stateList.innerHTML = sorted
      .map((stateObj) => {
        const isSelected = state.selectedStateId === stateObj.id;
        const matchCount = matchMap.get(stateObj.id)?.specialties.length ?? stateObj.specialties.length;
        const countLabel = hasSpecialtyFilters()
          ? `${matchCount}/${stateObj.specialties.length}`
          : `${stateObj.specialties.length} items`;

        return `<li class="state-list-item">
          <button
            type="button"
            class="state-list-btn ${getRegionClass(stateObj.region)}${isSelected ? ' is-selected' : ''}"
            data-state-id="${escapeHtml(stateObj.id)}"
            aria-pressed="${isSelected}"
          >
            <span class="state-list-code" aria-hidden="true">${escapeHtml(stateObj.code)}</span>
            <span class="state-list-info">
              <span class="state-list-name">${escapeHtml(stateObj.name)}</span>
              <span class="state-list-meta">${escapeHtml(stateObj.region)} India</span>
            </span>
            <span class="state-list-count">${escapeHtml(countLabel)}</span>
          </button>
        </li>`;
      })
      .join('');
  }

  function renderMatchStrip(results) {
    const { matchingStates } = results;
    if (!hasActiveFilters() || matchingStates.length <= 1) {
      el.matchStrip.hidden = true;
      el.matchStripChips.innerHTML = '';
      return;
    }

    const sorted = [...matchingStates].sort((a, b) => a.name.localeCompare(b.name));
    el.matchStrip.hidden = false;
    el.matchStripLabel.textContent = `${sorted.length} matching states:`;
    el.matchStripChips.innerHTML = sorted
      .map((s) => {
        const active = s.id === state.selectedStateId;
        return `<button type="button" class="match-jump-chip${active ? ' is-selected' : ''}" data-state-id="${escapeHtml(s.id)}">${escapeHtml(s.name)}</button>`;
      })
      .join('');
  }

  function renderSpecialtyCard(stateObj, specialty, isMatched = true) {
    const itemId = makeItemId(stateObj.id, specialty.name);
    const saved = isSaved(itemId);

    const giBadge = specialty.giTagged
      ? `<span class="gi-badge" title="Geographical Indication (GI) Tagged Heritage">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="6"/>
            <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>
          </svg>
          GI-Tagged
        </span>`
      : '';

    const saveIcon = saved
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`;

    const placesHtml = (specialty.places || [])
      .map(
        (place) => `<li class="place-item">
          <div class="place-info">
            <span class="place-name">${escapeHtml(place.name)}</span>
            ${place.type ? `<span class="place-type">${escapeHtml(place.type)}</span>` : ''}
          </div>
          <a
            href="${escapeHtml(place.mapsUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="maps-link"
          >
            <span>Open in Google Maps</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M7 17 17 7"/>
              <path d="M7 7h10v10"/>
            </svg>
          </a>
        </li>`
      )
      .join('');

    return `<article class="specialty-card${isMatched ? '' : ' is-non-match'}">
      <div class="specialty-top">
        <div class="specialty-heading-group">
          <div class="specialty-badges">
            <span class="category-tag">${escapeHtml(specialty.category)}</span>
            ${giBadge}
          </div>
          <h3 class="specialty-name">${escapeHtml(specialty.name)}</h3>
        </div>
        <button
          type="button"
          class="btn-save${saved ? ' is-saved' : ''}"
          data-save-state="${escapeHtml(stateObj.id)}"
          data-save-name="${escapeHtml(specialty.name)}"
          aria-pressed="${saved}"
        >
          ${saveIcon}
          <span>${saved ? 'Saved' : 'Add to List'}</span>
        </button>
      </div>

      <p class="specialty-description">${escapeHtml(specialty.description)}</p>

      <div class="buying-tip">
        <span class="buying-tip-label">Authenticity &amp; Buying Tip</span>
        <span>${escapeHtml(specialty.buyingTip)}</span>
      </div>

      <div class="places-section">
        <h4 class="places-heading">Where to Shop</h4>
        <ul class="places-list">${placesHtml}</ul>
      </div>
    </article>`;
  }

  function renderDetailPanel(resultsOverride) {
    const results = resultsOverride || computeFilteredResults();
    renderMatchStrip(results);

    const { matchMap, matchingStates } = results;
    if (matchingStates.length === 0) {
      el.stateDetail.innerHTML = `<div class="empty-state">
        <h2 class="empty-state-title">No matching specialties found</h2>
        <p class="empty-state-text">Try a broader search term or remove one of the region, category, or GI-tag filters to explore more of India's craft atlas.</p>
        <button type="button" class="btn-reset-primary" data-action="reset-all">Reset all filters</button>
      </div>`;
      return;
    }

    const selectedObj = state.statesData.find((s) => s.id === state.selectedStateId);
    if (!selectedObj) return;

    const matchInfo = matchMap.get(selectedObj.id) || { matched: false, specialties: [] };
    const matchedNames = new Set(matchInfo.specialties.map((s) => s.name));
    const giCount = selectedObj.specialties.filter((s) => s.giTagged).length;
    const isFilteringSpecs = hasSpecialtyFilters();
    const hasHiddenItems =
      isFilteringSpecs &&
      matchInfo.matched &&
      matchInfo.specialties.length < selectedObj.specialties.length;

    const specsToRender =
      !isFilteringSpecs || state.showAllInSelectedState
        ? selectedObj.specialties
        : matchInfo.matched
          ? matchInfo.specialties
          : selectedObj.specialties;

    const contextBar = !matchInfo.matched && hasActiveFilters()
      ? `<div class="filter-context-bar">
          <span>Showing full catalog for <strong>${escapeHtml(selectedObj.name)}</strong> (outside current filter).</span>
          <button type="button" class="btn-inline-toggle" data-action="reset-all">Reset filters</button>
        </div>`
      : hasHiddenItems
        ? `<div class="filter-context-bar">
            <span>Showing ${matchInfo.specialties.length} of ${selectedObj.specialties.length} specialties matching your filters.</span>
            <button type="button" class="btn-inline-toggle" data-action="toggle-show-all">${state.showAllInSelectedState ? 'Show matching only' : `Show all ${selectedObj.specialties.length}`}</button>
          </div>`
        : '';

    const cardsHtml = specsToRender
      .map((spec) =>
        renderSpecialtyCard(
          selectedObj,
          spec,
          !isFilteringSpecs || !matchInfo.matched || matchedNames.has(spec.name)
        )
      )
      .join('');

    el.stateDetail.innerHTML = `
      <header class="state-header ${getRegionClass(selectedObj.region)}">
        <span class="state-eyebrow">${escapeHtml(selectedObj.region)} India</span>
        <div class="state-title-row">
          <h2 class="state-name">${escapeHtml(selectedObj.name)}</h2>
          <span class="state-stats-badge">${selectedObj.specialties.length} specialties · ${giCount} GI-tagged</span>
        </div>
        <p class="state-tagline">${escapeHtml(selectedObj.tagline)}</p>
        ${contextBar}
      </header>
      <div class="specialty-grid">${cardsHtml}</div>
    `;
  }

  function renderDrawer() {
    const total = state.shoppingList.length;
    const checkedCount = state.shoppingList.filter((i) => i.checked).length;

    if (total === 0) {
      el.drawerStats.textContent = '0 items saved';
      el.drawerBody.innerHTML = `<div class="drawer-empty">
        <div class="drawer-empty-icon" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>
            <path d="M3 6h18"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <h3>Your list is empty</h3>
        <p>Tap <strong>Add to List</strong> on any regional specialty to build your personalized India shopping itinerary.</p>
      </div>`;
      el.copyChecklistBtn.disabled = true;
      el.clearCheckedBtn.disabled = true;
      el.clearAllBtn.disabled = true;
      return;
    }

    el.drawerStats.textContent = `${total} ${total === 1 ? 'item' : 'items'} saved · ${checkedCount} checked off`;
    el.copyChecklistBtn.disabled = false;
    el.clearCheckedBtn.disabled = checkedCount === 0;
    el.clearAllBtn.disabled = false;

    const groups = new Map();
    for (const item of state.shoppingList) {
      if (!groups.has(item.stateId)) {
        groups.set(item.stateId, {
          stateId: item.stateId,
          stateName: item.stateName,
          items: [],
        });
      }
      groups.get(item.stateId).items.push(item);
    }

    el.drawerBody.innerHTML = Array.from(groups.values())
      .map((group) => {
        const itemsHtml = group.items
          .map((item) => {
            const checkboxId = `chk-${item.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
            return `<li class="drawer-item${item.checked ? ' is-checked' : ''}">
              <input
                type="checkbox"
                class="drawer-checkbox"
                id="${escapeHtml(checkboxId)}"
                data-check-id="${escapeHtml(item.id)}"
                ${item.checked ? 'checked' : ''}
              >
              <div class="drawer-item-content">
                <label class="drawer-item-name" for="${escapeHtml(checkboxId)}">${escapeHtml(item.name)}</label>
                <div class="drawer-item-meta">
                  <span class="drawer-item-cat">${escapeHtml(item.category)}</span>
                  ${item.giTagged ? '<span class="drawer-item-gi">GI-Tagged</span>' : ''}
                  ${item.samplePlace ? `<span class="drawer-item-place">${escapeHtml(item.samplePlace)}</span>` : ''}
                </div>
              </div>
              <button
                type="button"
                class="drawer-remove-btn"
                data-remove-id="${escapeHtml(item.id)}"
                aria-label="Remove ${escapeHtml(item.name)}"
                title="Remove"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18"/>
                  <path d="m6 6 12 12"/>
                </svg>
              </button>
            </li>`;
          })
          .join('');

        return `<div class="drawer-state-group">
          <button type="button" class="drawer-state-heading" data-jump-state="${escapeHtml(group.stateId)}">
            <span>${escapeHtml(group.stateName)}</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14"/>
              <path d="m12 5 7 7-7 7"/>
            </svg>
          </button>
          <ul class="drawer-items-list">${itemsHtml}</ul>
        </div>`;
      })
      .join('');
  }

  function formatChecklistText() {
    const groups = new Map();
    for (const item of state.shoppingList) {
      if (!groups.has(item.stateName)) {
        groups.set(item.stateName, []);
      }
      groups.get(item.stateName).push(item);
    }

    const sections = ['Sourced in India — My Shopping List'];
    for (const [stateName, items] of groups.entries()) {
      sections.push('');
      sections.push(stateName);
      for (const item of items) {
        const mark = item.checked ? '[x]' : '[ ]';
        const tags = [item.category];
        if (item.giTagged) tags.push('GI-Tagged');
        const placeSuffix = item.samplePlace ? ` — e.g., ${item.samplePlace}` : '';
        sections.push(`${mark} ${item.name} (${tags.join(', ')})${placeSuffix}`);
      }
    }
    return sections.join('\n');
  }

  async function copyChecklist() {
    if (state.shoppingList.length === 0) return;
    const text = formatChecklistText();

    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      el.copyChecklistBtn.classList.add('is-copied');
      el.copyChecklistLabel.textContent = 'Copied!';
      showToast('Checklist copied to clipboard');
      clearTimeout(state.copyTimer);
      state.copyTimer = setTimeout(() => {
        el.copyChecklistBtn.classList.remove('is-copied');
        el.copyChecklistLabel.textContent = 'Copy Checklist';
      }, 2000);
    } else {
      showToast('Could not copy automatically. Please try again.');
    }
  }

  function openDrawer() {
    if (state.drawerOpen) return;
    state.drawerOpen = true;
    state.lastFocusedElement = document.activeElement;
    el.drawerBackdrop.hidden = false;
    el.shoppingDrawer.setAttribute('aria-hidden', 'false');
    el.openDrawerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    // Allow layout paint before triggering transition
    requestAnimationFrame(() => {
      el.drawerBackdrop.classList.add('is-open');
      el.shoppingDrawer.classList.add('is-open');
      el.closeDrawerBtn.focus();
    });
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    state.drawerOpen = false;
    el.drawerBackdrop.classList.remove('is-open');
    el.shoppingDrawer.classList.remove('is-open');
    el.shoppingDrawer.setAttribute('aria-hidden', 'true');
    el.openDrawerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    setTimeout(() => {
      if (!state.drawerOpen) {
        el.drawerBackdrop.hidden = true;
      }
    }, 260);

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('is-visible');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.toast.classList.remove('is-visible');
    }, 2400);
  }

  function renderAll({ autoSelectMatch = false } = {}) {
    const results = computeFilteredResults();

    if (autoSelectMatch && results.matchingStates.length > 0) {
      const currentMatched = results.matchMap.get(state.selectedStateId)?.matched;
      if (!currentMatched) {
        state.selectedStateId = results.matchingStates[0].id;
        state.showAllInSelectedState = false;
      }
    }

    renderFilterControls();
    renderFilterSummary(results);
    renderMapLegend();
    renderMap(results);
    renderStateList(results);
    renderDetailPanel(results);
    renderShoppingBadge();
    renderDrawer();
  }

  function bindEvents() {
    // Search input
    el.searchInput.addEventListener('input', (event) => {
      state.filters.query = event.target.value;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    el.clearSearchBtn.addEventListener('click', () => {
      state.filters.query = '';
      el.searchInput.value = '';
      state.showAllInSelectedState = false;
      el.searchInput.focus();
      renderAll({ autoSelectMatch: true });
    });

    el.resetFiltersBtn.addEventListener('click', resetFilters);

    // Region pills
    el.regionFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-region]');
      if (!btn) return;
      state.filters.region = btn.dataset.region;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    // Category chips
    el.categoryFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-category]');
      if (!btn) return;
      state.filters.category = btn.dataset.category;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    // GI-only toggle
    el.giOnlyToggle.addEventListener('click', () => {
      state.filters.giOnly = !state.filters.giOnly;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    // View mode toggle
    el.viewMapBtn.addEventListener('click', () => setViewMode('map'));
    el.viewListBtn.addEventListener('click', () => setViewMode('list'));

    // Map tile selection
    el.tileMap.addEventListener('click', (event) => {
      const tile = event.target.closest('button[data-state-id]');
      if (!tile) return;
      selectState(tile.dataset.stateId, { scrollToDetail: true });
    });

    // Legend region filter toggle
    el.mapLegend.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-legend-region]');
      if (!btn) return;
      const targetRegion = btn.dataset.legendRegion;
      state.filters.region = state.filters.region === targetRegion ? 'All' : targetRegion;
      state.showAllInSelectedState = false;
      renderAll({ autoSelectMatch: true });
    });

    // Alphabetical list selection
    el.stateList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-state-id]');
      if (!btn) return;
      selectState(btn.dataset.stateId, { scrollToDetail: true });
    });

    // Match strip jump chips
    el.matchStripChips.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-state-id]');
      if (!btn) return;
      selectState(btn.dataset.stateId, { scrollToDetail: false });
    });

    // Detail panel actions
    el.stateDetail.addEventListener('click', (event) => {
      const saveBtn = event.target.closest('button[data-save-state][data-save-name]');
      if (saveBtn) {
        const stateObj = state.statesData.find((s) => s.id === saveBtn.dataset.saveState);
        const spec = stateObj?.specialties.find((sp) => sp.name === saveBtn.dataset.saveName);
        if (stateObj && spec) {
          toggleShoppingItem(stateObj, spec);
        }
        return;
      }

      const actionBtn = event.target.closest('button[data-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;
      if (action === 'reset-all') {
        resetFilters();
      } else if (action === 'toggle-show-all') {
        state.showAllInSelectedState = !state.showAllInSelectedState;
        renderDetailPanel();
      }
    });

    // Drawer open / close
    el.openDrawerBtn.addEventListener('click', openDrawer);
    el.closeDrawerBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.drawerOpen) {
        closeDrawer();
      }
    });

    // Drawer item interactions
    el.drawerBody.addEventListener('change', (event) => {
      const checkbox = event.target.closest('input[data-check-id]');
      if (!checkbox) return;
      toggleItemChecked(checkbox.dataset.checkId);
    });

    el.drawerBody.addEventListener('click', (event) => {
      const removeBtn = event.target.closest('button[data-remove-id]');
      if (removeBtn) {
        removeItemById(removeBtn.dataset.removeId);
        return;
      }

      const jumpBtn = event.target.closest('button[data-jump-state]');
      if (jumpBtn) {
        const stateId = jumpBtn.dataset.jumpState;
        closeDrawer();
        selectState(stateId, { scrollToDetail: true });
      }
    });

    // Drawer footer buttons
    el.copyChecklistBtn.addEventListener('click', copyChecklist);
    el.clearCheckedBtn.addEventListener('click', clearCheckedItems);
    el.clearAllBtn.addEventListener('click', clearAllItems);
  }

  async function init() {
    state.shoppingList = loadShoppingList();
    bindEvents();
    renderShoppingBadge();
    renderDrawer();

    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${DATA_URL}`);
      }
      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('Dataset is empty or invalid.');
      }

      state.statesData = data;
      if (!state.statesData.some((s) => s.id === state.selectedStateId)) {
        state.selectedStateId = state.statesData[0].id;
      }

      renderCatalogStats();
      renderAll();
    } catch (error) {
      el.catalogStats.textContent = 'Dataset unavailable';
      el.workspace.hidden = true;
      el.loadError.hidden = false;
      el.loadError.innerHTML = `<strong>Unable to load <code>data/specialties.json</code>.</strong> If you opened <code>index.html</code> directly from disk (<code>file://</code>), start a local static server instead (for example: <code>python3 -m http.server 8000</code>) and visit <code>http://localhost:8000</code>.<br><small>${escapeHtml(error.message)}</small>`;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
