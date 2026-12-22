const PRESETS = [
    { label: "베토벤 × 카라얀 × 베를린 필", composer: "beethoven", orchestra: "berlin-phil", conductor: "karajan", q: "Symphony 9" },
    { label: "라흐마니노프 × 임윤찬", composer: "rachmaninoff", soloist: "yunchan-lim", q: "Piano Concerto 3" },
    { label: "쇼팽 × 조성진", composer: "chopin", soloist: "seong-jin-cho" },
    { label: "말러 × 번스타인", composer: "mahler", conductor: "bernstein" },
    { label: "베토벤 × 클라이버 × 빈 필", composer: "beethoven", orchestra: "vienna-phil", conductor: "kleiber" },
    { label: "바흐 × 요요 마", composer: "bach", soloist: "yo-yo-ma", q: "Cello Suite" },
    { label: "차이콥스키 × 아르헤리치", composer: "tchaikovsky", soloist: "martha-argerich" },
    { label: "드보르자크 × 두다멜", composer: "dvorak", conductor: "dudamel", q: "New World" }
];

const FAVORITES_KEY = "clair_favorites_v1";
const CACHE_PREFIX = "clair_search_cache_v2:";
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const CATEGORY_LABEL = {
    COMPOSER: "작곡가",
    SOLOIST: "독주자",
    ORCHESTRA: "오케스트라",
    CONDUCTOR: "지휘자"
};

const state = {
    catalog: {
        COMPOSER: [],
        SOLOIST: [],
        ORCHESTRA: [],
        CONDUCTOR: []
    },
    activeTab: "COMPOSER",
    selected: {
        composer: null,
        soloist: null,
        orchestra: null,
        conductor: null
    },
    keyword: "",
    order: "viewCount",
    duration: "any",
    proFilter: "pro",
    tracks: [],
    favorites: [],
    currentIndex: -1,
    currentTrack: null,
    ytPlayer: null,
    ytReady: false,
    isPlaying: false,
    pendingVideoId: null,
    mobileView: "browse",
    lastBrowseTab: "COMPOSER",
    tracksScrollY: 0,
    apiConfigured: false,
    todayCalls: 0,
    dailyLimit: 100,
    cacheCount: 0
};

const els = {
    quotaBadge: document.getElementById("quotaBadge"),
    presetList: document.getElementById("presetList"),
    selectedChips: document.getElementById("selectedChips"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    proFilterSelect: document.getElementById("proFilterSelect"),
    orderSelect: document.getElementById("orderSelect"),
    durationSelect: document.getElementById("durationSelect"),
    refreshBtn: document.getElementById("refreshBtn"),
    searchForm: document.getElementById("searchForm"),
    keywordInput: document.getElementById("keywordInput"),
    catalogGrid: document.getElementById("catalogGrid"),
    suggestedWorksBar: document.getElementById("suggestedWorksBar"),
    favoritesEmpty: document.getElementById("favoritesEmpty"),
    trackList: document.getElementById("trackList"),
    resultsTitle: document.getElementById("resultsTitle"),
    resultsQuery: document.getElementById("resultsQuery"),
    cacheBadge: document.getElementById("cacheBadge"),
    loadingList: document.getElementById("loadingList"),
    errorBanner: document.getElementById("errorBanner"),
    playerPlaceholder: document.getElementById("playerPlaceholder"),
    npTitle: document.getElementById("npTitle"),
    npChannel: document.getElementById("npChannel"),
    npStats: document.getElementById("npStats"),
    npFavBtn: document.getElementById("npFavBtn"),
    prevBtn: document.getElementById("prevBtn"),
    rewindBtn: document.getElementById("rewindBtn"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    forwardBtn: document.getElementById("forwardBtn"),
    nextBtn: document.getElementById("nextBtn"),
    miniPlayPauseBtn: document.getElementById("miniPlayPauseBtn"),
    miniNextBtn: document.getElementById("miniNextBtn"),
    miniExpandArea: document.getElementById("miniExpandArea"),
    miniThumb: document.getElementById("miniThumb"),
    miniThumbPlaceholder: document.getElementById("miniThumbPlaceholder"),
    miniTitle: document.getElementById("miniTitle"),
    miniChannel: document.getElementById("miniChannel"),
    mobileTracksBadge: document.getElementById("mobileTracksBadge"),
    mobileFavBadge: document.getElementById("mobileFavBadge"),
    autoNextToggle: document.getElementById("autoNextToggle"),
    openYouTubeBtn: document.getElementById("openYouTubeBtn"),
    embedNotice: document.getElementById("embedNotice"),
    countComposer: document.getElementById("countComposer"),
    countSoloist: document.getElementById("countSoloist"),
    countOrchestra: document.getElementById("countOrchestra"),
    countConductor: document.getElementById("countConductor"),
    countFavorites: document.getElementById("countFavorites")
};

// YouTube IFrame API callback
window.onYouTubeIframeAPIReady = function () {
    state.ytPlayer = new YT.Player("youtubePlayer", {
        width: "100%",
        height: "100%",
        playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1
        },
        events: {
            onReady: () => {
                state.ytReady = true;
                if (state.pendingVideoId) {
                    const id = state.pendingVideoId;
                    state.pendingVideoId = null;
                    state.ytPlayer.loadVideoById(id);
                }
            },
            onStateChange: (event) => {
                if (event.data === YT.PlayerState.PLAYING) {
                    state.isPlaying = true;
                    updatePlayPauseButtons();
                } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.CUED) {
                    state.isPlaying = false;
                    updatePlayPauseButtons();
                } else if (event.data === YT.PlayerState.ENDED) {
                    state.isPlaying = false;
                    updatePlayPauseButtons();
                    if (els.autoNextToggle.checked) {
                        playRelative(1);
                    }
                }
            },
            onError: () => {
                els.embedNotice.hidden = false;
            }
        }
    });
};

async function init() {
    renderPresets();
    bindEvents();
    await Promise.all([loadCatalog(), loadFavorites()]);
    renderCatalog();
    renderSelectedChips();

    // Load initial popular list with a classic centerpiece
    applyPreset(PRESETS[0]);
}

function renderPresets() {
    els.presetList.innerHTML = "";
    PRESETS.forEach((preset) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset-chip";
        btn.textContent = preset.label;
        btn.addEventListener("click", () => applyPreset(preset));
        els.presetList.appendChild(btn);
    });
}

function bindEvents() {
    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            state.activeTab = btn.dataset.tab;
            if (state.activeTab !== "FAVORITES") {
                state.lastBrowseTab = state.activeTab;
            }
            renderCatalog();
        });
    });

    document.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            setMobileView(btn.dataset.mobileTab);
        });
    });

    els.miniExpandArea.addEventListener("click", () => {
        setMobileView("player");
    });

    els.searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.keyword = els.keywordInput.value.trim();
        renderSelectedChips();
        fetchTracks(false);
        if (isMobileViewport()) {
            setMobileView("tracks");
        }
    });

    els.proFilterSelect.addEventListener("change", () => {
        state.proFilter = els.proFilterSelect.value;
        fetchTracks(false);
    });

    els.orderSelect.addEventListener("change", () => {
        state.order = els.orderSelect.value;
        fetchTracks(false);
    });

    els.durationSelect.addEventListener("change", () => {
        state.duration = els.durationSelect.value;
        fetchTracks(false);
    });

    els.refreshBtn.addEventListener("click", () => fetchTracks(true));

    els.clearAllBtn.addEventListener("click", () => {
        state.selected = { composer: null, soloist: null, orchestra: null, conductor: null };
        state.keyword = "";
        els.keywordInput.value = "";
        renderSelectedChips();
        renderCatalog();
        renderSuggestedWorks();
    });

    els.prevBtn.addEventListener("click", () => playRelative(-1));
    els.rewindBtn.addEventListener("click", () => seekRelative(-15));
    els.forwardBtn.addEventListener("click", () => seekRelative(15));
    els.nextBtn.addEventListener("click", () => playRelative(1));
    els.miniNextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        playRelative(1);
    });
    els.playPauseBtn.addEventListener("click", togglePlayPause);
    els.miniPlayPauseBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        togglePlayPause();
    });
    els.npFavBtn.addEventListener("click", () => {
        if (state.currentTrack) {
            toggleFavorite(state.currentTrack);
        }
    });
}

function isMobileViewport() {
    return window.matchMedia("(max-width: 768px)").matches;
}

function setMobileView(view) {
    if (isMobileViewport() && state.mobileView === "tracks" && view !== "tracks") {
        state.tracksScrollY = window.scrollY;
    }

    state.mobileView = view;
    document.body.dataset.mobileView = view;
    document.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mobileTab === view);
    });

    if (view === "favorites") {
        state.activeTab = "FAVORITES";
        renderCatalog();
    } else if (view === "browse") {
        if (state.activeTab === "FAVORITES") {
            state.activeTab = state.lastBrowseTab || "COMPOSER";
            document.querySelectorAll(".tab-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.tab === state.activeTab);
            });
        }
        renderCatalog();
    }

    if (isMobileViewport()) {
        if (view === "tracks") {
            requestAnimationFrame(() => window.scrollTo({ top: state.tracksScrollY || 0, behavior: "auto" }));
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }
}

function seekRelative(deltaSeconds) {
    if (!state.ytReady || !state.ytPlayer || !state.currentTrack || !state.ytPlayer.getCurrentTime) return;
    const current = Number(state.ytPlayer.getCurrentTime() || 0);
    const target = Math.max(0, current + deltaSeconds);
    state.ytPlayer.seekTo(target, true);
}

function togglePlayPause() {
    if (!state.ytReady || !state.ytPlayer || !state.currentTrack) return;
    const playerState = state.ytPlayer.getPlayerState ? state.ytPlayer.getPlayerState() : -1;
    if (playerState === YT.PlayerState.PLAYING) {
        state.ytPlayer.pauseVideo();
    } else {
        state.ytPlayer.playVideo();
    }
}

function updatePlayPauseButtons() {
    const icon = state.isPlaying ? "❚❚" : "▶";
    const enabled = Boolean(state.currentTrack);
    els.playPauseBtn.textContent = icon;
    els.playPauseBtn.disabled = !enabled;
    els.rewindBtn.disabled = !enabled;
    els.forwardBtn.disabled = !enabled;
    els.miniPlayPauseBtn.textContent = icon;
    els.miniPlayPauseBtn.disabled = !enabled;
}

function updateMobileBadges() {
    if (els.mobileTracksBadge) {
        els.mobileTracksBadge.textContent = state.tracks.length;
        els.mobileTracksBadge.hidden = state.tracks.length === 0;
    }
    if (els.mobileFavBadge) {
        els.mobileFavBadge.textContent = state.favorites.length;
        els.mobileFavBadge.hidden = state.favorites.length === 0;
    }
}

async function loadCatalog() {
    const res = await fetch("/api/catalog");
    if (!res.ok) return;
    const data = await res.json();
    state.catalog.COMPOSER = data.composers || [];
    state.catalog.SOLOIST = data.soloists || [];
    state.catalog.ORCHESTRA = data.orchestras || [];
    state.catalog.CONDUCTOR = data.conductors || [];
    state.apiConfigured = Boolean(data.apiConfigured);
    state.todayCalls = data.todaySearchCalls || 0;
    state.dailyLimit = data.dailySearchLimit || 100;
    state.cacheCount = data.cacheEntryCount || 0;

    els.countComposer.textContent = state.catalog.COMPOSER.length;
    els.countSoloist.textContent = state.catalog.SOLOIST.length;
    els.countOrchestra.textContent = state.catalog.ORCHESTRA.length;
    els.countConductor.textContent = state.catalog.CONDUCTOR.length;
    updateQuotaBadge();
}

function readLocalFavorites() {
    try {
        const raw = localStorage.getItem(FAVORITES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeLocalFavorites(list) {
    try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    } catch {
        // ignore quota errors
    }
}

function getLocalCacheCount() {
    try {
        let count = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(CACHE_PREFIX)) count++;
        }
        return count;
    } catch {
        return 0;
    }
}

function readLocalSearchCache(cacheKey) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + cacheKey);
        if (!raw) return null;
        const entry = JSON.parse(raw);
        if (!entry || !entry.savedAt || Date.now() - entry.savedAt > CACHE_TTL_MS) {
            localStorage.removeItem(CACHE_PREFIX + cacheKey);
            return null;
        }
        return entry.data;
    } catch {
        return null;
    }
}

function writeLocalSearchCache(cacheKey, data) {
    try {
        localStorage.setItem(
            CACHE_PREFIX + cacheKey,
            JSON.stringify({ savedAt: Date.now(), data })
        );
    } catch {
        // ignore storage full
    }
}

async function loadFavorites() {
    state.favorites = readLocalFavorites();
    els.countFavorites.textContent = state.favorites.length;
    updateMobileBadges();
}

function updateQuotaBadge() {
    if (!state.apiConfigured) {
        els.quotaBadge.className = "status-pill warn";
        els.quotaBadge.textContent = "API 키 미설정 (Vercel 환경변수 확인)";
        return;
    }
    state.cacheCount = getLocalCacheCount();
    els.quotaBadge.className = "status-pill ok";
    els.quotaBadge.textContent = `CDN + 로컬 캐시 ${state.cacheCount}건`;
}

function applyPreset(preset) {
    state.selected = {
        composer: findCatalogItem("COMPOSER", preset.composer),
        soloist: findCatalogItem("SOLOIST", preset.soloist),
        orchestra: findCatalogItem("ORCHESTRA", preset.orchestra),
        conductor: findCatalogItem("CONDUCTOR", preset.conductor)
    };
    state.keyword = preset.q || "";
    els.keywordInput.value = state.keyword;
    renderSelectedChips();
    renderCatalog();
    renderSuggestedWorks();
    fetchTracks(false);
    if (isMobileViewport() && state.mobileView === "favorites") {
        setMobileView("tracks");
    }
}

function findCatalogItem(category, id) {
    if (!id) return null;
    return state.catalog[category].find((item) => item.id === id) || null;
}

function renderCatalog() {
    els.catalogGrid.innerHTML = "";

    if (state.activeTab === "FAVORITES") {
        els.suggestedWorksBar.hidden = true;
        if (state.favorites.length === 0) {
            els.favoritesEmpty.hidden = false;
            return;
        }
        els.favoritesEmpty.hidden = true;
        state.favorites.forEach((fav) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "artist-card";
            card.innerHTML = `
                <div class="card-head">
                    <div class="thumb-wrap" style="width:74px;">
                        <img src="${escapeAttr(fav.thumbnailUrl)}" alt="">
                        ${fav.durationFormatted ? `<span class="duration-pill">${escapeHtml(fav.durationFormatted)}</span>` : ""}
                    </div>
                    <div style="min-width:0;">
                        <div class="artist-name-ko" style="font-size:13.5px;">${escapeHtml(fav.title)}</div>
                        <div class="artist-sub" style="margin-top:3px;">${escapeHtml(fav.channelTitle)}</div>
                    </div>
                </div>
                <div class="artist-sig">${escapeHtml(fav.viewCountFormatted || "")} · 클릭하여 바로 재생</div>
            `;
            card.addEventListener("click", () => {
                playTrack({
                    videoId: fav.videoId,
                    title: fav.title,
                    channelTitle: fav.channelTitle,
                    thumbnailUrl: fav.thumbnailUrl,
                    durationFormatted: fav.durationFormatted,
                    viewCount: fav.viewCount,
                    viewCountFormatted: fav.viewCountFormatted
                }, -1);
            });
            els.catalogGrid.appendChild(card);
        });
        return;
    }

    els.favoritesEmpty.hidden = true;
    const key = state.activeTab.toLowerCase();
    const selectedItem = state.selected[key];
    const items = state.catalog[state.activeTab] || [];

    items.forEach((item) => {
        const isSelected = selectedItem && selectedItem.id === item.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `artist-card${isSelected ? " selected" : ""}`;
        card.innerHTML = `
            <div class="card-head">
                <div class="monogram" style="background: linear-gradient(135deg, ${escapeAttr(item.accentColor)}, #2a241f);">
                    ${escapeHtml(item.initials)}
                </div>
                <div style="min-width:0;">
                    <div class="artist-name-ko">${escapeHtml(item.nameKo)}</div>
                    <div class="artist-name-en">${escapeHtml(item.nameEn)}</div>
                </div>
            </div>
            <div class="artist-sub">${escapeHtml(item.subtitle)}</div>
            <div class="artist-sig">${escapeHtml(item.signature)}</div>
        `;
        card.addEventListener("click", () => toggleSelection(key, item));
        els.catalogGrid.appendChild(card);
    });

    renderSuggestedWorks();
}

function renderSuggestedWorks() {
    const activeItem =
        state.selected[state.activeTab.toLowerCase()] ||
        state.selected.composer ||
        state.selected.soloist;

    if (!activeItem || !activeItem.suggestedWorks || activeItem.suggestedWorks.length === 0 || state.activeTab === "FAVORITES") {
        els.suggestedWorksBar.hidden = true;
        return;
    }

    els.suggestedWorksBar.hidden = false;
    els.suggestedWorksBar.innerHTML = `<span class="suggested-label">${escapeHtml(activeItem.nameKo)} 추천 곡</span>`;
    activeItem.suggestedWorks.forEach((work) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "work-chip";
        chip.textContent = work;
        chip.addEventListener("click", () => {
            state.keyword = work;
            els.keywordInput.value = work;
            renderSelectedChips();
            fetchTracks(false);
        });
        els.suggestedWorksBar.appendChild(chip);
    });
}

function toggleSelection(key, item) {
    if (state.selected[key] && state.selected[key].id === item.id) {
        state.selected[key] = null;
    } else {
        state.selected[key] = item;
    }
    renderSelectedChips();
    renderCatalog();
    fetchTracks(false);
}

function renderSelectedChips() {
    const entries = [
        ["composer", "작곡가", state.selected.composer],
        ["soloist", "독주자", state.selected.soloist],
        ["orchestra", "오케스트라", state.selected.orchestra],
        ["conductor", "지휘자", state.selected.conductor]
    ].filter(([, , item]) => item !== null);

    const hasKeyword = Boolean(state.keyword);
    els.clearAllBtn.hidden = entries.length === 0 && !hasKeyword;

    if (entries.length === 0 && !hasKeyword) {
        els.selectedChips.innerHTML = `<span class="empty-chip-hint">아래에서 작곡가, 독주자, 오케스트라, 지휘자를 자유롭게 선택해 보세요</span>`;
        return;
    }

    els.selectedChips.innerHTML = "";
    entries.forEach(([key, label, item]) => {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.innerHTML = `<span class="chip-cat">${label}</span> ${escapeHtml(item.nameKo)} <button type="button" aria-label="${label} 해제">×</button>`;
        chip.querySelector("button").addEventListener("click", () => {
            state.selected[key] = null;
            renderSelectedChips();
            renderCatalog();
            fetchTracks(false);
        });
        els.selectedChips.appendChild(chip);
    });

    if (hasKeyword) {
        const chip = document.createElement("span");
        chip.className = "chip";
        chip.innerHTML = `<span class="chip-cat">키워드</span> ${escapeHtml(state.keyword)} <button type="button" aria-label="키워드 해제">×</button>`;
        chip.querySelector("button").addEventListener("click", () => {
            state.keyword = "";
            els.keywordInput.value = "";
            renderSelectedChips();
            fetchTracks(false);
        });
        els.selectedChips.appendChild(chip);
    }
}

async function fetchTracks(refresh) {
    const params = new URLSearchParams();
    if (state.selected.composer) params.set("composer", state.selected.composer.id);
    if (state.selected.soloist) params.set("soloist", state.selected.soloist.id);
    if (state.selected.orchestra) params.set("orchestra", state.selected.orchestra.id);
    if (state.selected.conductor) params.set("conductor", state.selected.conductor.id);
    if (state.keyword) params.set("q", state.keyword);
    params.set("order", state.order);
    params.set("duration", state.duration);
    params.set("filter", state.proFilter);
    if (refresh) params.set("refresh", "true");

    const queryString = params.toString();
    const cacheKey = `${params.get("composer") || ""}|${params.get("soloist") || ""}|${params.get("orchestra") || ""}|${params.get("conductor") || ""}|${(params.get("q") || "").toLowerCase()}|${state.order}|${state.duration}|${state.proFilter}`;

    els.errorBanner.hidden = true;
    els.loadingList.hidden = false;
    els.trackList.innerHTML = "";
    els.cacheBadge.hidden = true;

    if (!refresh) {
        const localHit = readLocalSearchCache(cacheKey);
        if (localHit) {
            applyTrackResults(localHit, true);
            els.loadingList.hidden = true;
            return;
        }
    }

    try {
        const res = await fetch(`/api/tracks?${queryString}`);
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || "연주 목록을 불러오지 못했습니다.");
        }

        writeLocalSearchCache(cacheKey, data);
        applyTrackResults(data, Boolean(data.cached));
    } catch (err) {
        els.errorBanner.hidden = false;
        els.errorBanner.textContent = err.message;
    } finally {
        els.loadingList.hidden = true;
    }
}

function applyTrackResults(data, fromLocalCache) {
    state.tracks = data.tracks || [];
    updateQuotaBadge();
    updateMobileBadges();

    const orderText = state.order === "viewCount" ? "인기순" : (state.order === "date" ? "최신순" : "관련도순");
    const filterSummary = [];
    if (typeof data.verifiedCount === "number" && data.verifiedCount > 0) {
        filterSummary.push(`공식 ${data.verifiedCount}곡`);
    }
    if (typeof data.filteredOutCount === "number" && data.filteredOutCount > 0) {
        filterSummary.push(`비전문·노이즈 ${data.filteredOutCount}개 제외`);
    }
    els.resultsTitle.textContent = `${orderText} 연주 목록 (${state.tracks.length}곡)`;
    els.resultsQuery.textContent = [
        `검색어: ${data.query}`,
        ...filterSummary
    ].join(" · ");
    els.cacheBadge.hidden = false;
    els.cacheBadge.className = `cache-badge ${fromLocalCache ? "hit" : "live"}`;
    els.cacheBadge.textContent = fromLocalCache ? "캐시됨 · 할당량 0" : "실시간 조회 (CDN 캐싱)";

    renderTrackList();
}

function renderTrackList() {
    els.trackList.innerHTML = "";
    if (state.tracks.length === 0) {
        els.trackList.innerHTML = `<div class="empty-state" style="margin:12px;"><p>조건에 맞는 연주를 찾지 못했습니다.</p><span>조건을 조금 줄이거나 길이 필터를 '전체 길이'로 바꿔 보세요.</span></div>`;
        return;
    }

    const favSet = new Set(state.favorites.map((f) => f.videoId));

    state.tracks.forEach((track, idx) => {
        const isPlaying = state.currentTrack && state.currentTrack.videoId === track.videoId;
        const isSaved = favSet.has(track.videoId);

        const row = document.createElement("div");
        row.className = `track-row${isPlaying ? " playing" : ""}`;
        const proBadgeHtml = track.isVerifiedPro
            ? `<span class="pro-badge" title="${escapeAttr(track.proBadge || "공식 채널")}">${escapeHtml(track.proBadge || "공식")}</span>`
            : "";

        row.innerHTML = `
            <div class="thumb-wrap">
                <img src="${escapeAttr(track.thumbnailUrl)}" alt="" loading="lazy">
                ${isPlaying ? `<div class="playing-indicator">▶ 재생 중</div>` : ""}
                ${track.durationFormatted ? `<span class="duration-pill">${escapeHtml(track.durationFormatted)}</span>` : ""}
            </div>
            <div class="track-info">
                <div class="track-title">${escapeHtml(track.title)}</div>
                <div class="track-sub">
                    ${proBadgeHtml}
                    <span>${escapeHtml(track.channelTitle)}</span>
                    <span>·</span>
                    <span class="track-views">${escapeHtml(track.viewCountFormatted)}</span>
                </div>
            </div>
            <button type="button" class="fav-btn${isSaved ? " saved" : ""}" title="즐겨찾기" aria-label="즐겨찾기">${isSaved ? "♥" : "♡"}</button>
        `;

        row.addEventListener("click", (e) => {
            if (e.target.closest(".fav-btn")) return;
            playTrack(track, idx);
        });

        row.querySelector(".fav-btn").addEventListener("click", (e) => {
            e.stopPropagation();
            toggleFavorite(track);
        });

        els.trackList.appendChild(row);
    });
}

function playTrack(track, index) {
    state.currentTrack = track;
    state.currentIndex = index;

    els.playerPlaceholder.classList.add("hidden");
    els.embedNotice.hidden = false;
    els.npTitle.textContent = track.title;
    els.npChannel.textContent = track.channelTitle;
    els.npStats.textContent = [track.viewCountFormatted, track.durationFormatted].filter(Boolean).join(" · ");
    els.openYouTubeBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(track.videoId)}`;
    els.openYouTubeBtn.classList.remove("disabled");
    els.npFavBtn.disabled = false;

    // Sync mobile mini player bar
    els.miniTitle.textContent = track.title;
    els.miniChannel.textContent = [track.channelTitle, track.durationFormatted].filter(Boolean).join(" · ");
    if (track.thumbnailUrl) {
        els.miniThumb.src = track.thumbnailUrl;
        els.miniThumb.hidden = false;
        els.miniThumbPlaceholder.hidden = true;
    } else {
        els.miniThumb.hidden = true;
        els.miniThumbPlaceholder.hidden = false;
    }

    // 모바일에서 영상이 visible 상태가 된 뒤에 재생 요청 (iOS/Android 자동재생 차단 완화)
    if (isMobileViewport() && state.mobileView !== "player") {
        setMobileView("player");
    }

    updateNowPlayingFavButton();
    updateTransportButtons();
    updatePlayPauseButtons();

    if (state.ytReady && state.ytPlayer) {
        state.ytPlayer.loadVideoById(track.videoId);
    } else {
        state.pendingVideoId = track.videoId;
    }

    renderTrackList();
}

function playRelative(delta) {
    if (state.tracks.length === 0) return;
    const base = state.currentIndex >= 0 ? state.currentIndex : 0;
    const nextIndex = (base + delta + state.tracks.length) % state.tracks.length;
    playTrack(state.tracks[nextIndex], nextIndex);
}

function updateTransportButtons() {
    const enabled = state.tracks.length > 1;
    els.prevBtn.disabled = !enabled;
    els.nextBtn.disabled = !enabled;
    els.miniNextBtn.disabled = !enabled;
}

function updateNowPlayingFavButton() {
    if (!state.currentTrack) return;
    const saved = state.favorites.some((f) => f.videoId === state.currentTrack.videoId);
    els.npFavBtn.textContent = saved ? "♥ 보관됨" : "♡ 보관";
    els.npFavBtn.classList.toggle("active", saved);
}

async function toggleFavorite(track) {
    const exists = state.favorites.some((f) => f.videoId === track.videoId);
    if (exists) {
        state.favorites = state.favorites.filter((f) => f.videoId !== track.videoId);
    } else {
        state.favorites.unshift({
            videoId: track.videoId,
            title: track.title,
            channelTitle: track.channelTitle || "",
            thumbnailUrl: track.thumbnailUrl || "",
            durationFormatted: track.durationFormatted || "",
            viewCount: track.viewCount || 0,
            viewCountFormatted: track.viewCountFormatted || "",
            savedAt: new Date().toISOString()
        });
    }
    writeLocalFavorites(state.favorites);

    els.countFavorites.textContent = state.favorites.length;
    updateMobileBadges();
    updateNowPlayingFavButton();
    renderTrackList();
    if (state.activeTab === "FAVORITES") {
        renderCatalog();
    }
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function escapeAttr(str) {
    return escapeHtml(str);
}

init();
