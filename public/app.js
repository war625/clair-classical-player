import {
    RADIO_STATIONS,
    ARCHIVE_COMPOSER_GROUPS,
    FEATURED_ARCHIVE_ALBUMS,
    COMPOSER_BIRTHDAYS
} from "./audioSources.js?v=5";
import {
    MOOD_CURATIONS,
    getDefaultMoodIdByKstHour,
    CLASSICAL_GLOSSARY,
    STUDY_COURSES,
    TOTAL_CHECKLIST_ITEMS
} from "./studyData.js?v=2";
import {
    escapeHtml,
    escapeAttr,
    formatRelativeTime,
    isMobileViewport,
    readStorageJson,
    writeStorageJson,
    readTimedCache,
    writeTimedCache
} from "./modules/utils.js?v=1";
import {
    GLOSSARY_MAP,
    renderGlossaryHighlightedHtml,
    lookupGlossaryFromWiki
} from "./modules/glossary.js?v=1";
import { renderChaptersCard } from "./modules/chapters.js?v=1";
import {
    createSyncPatchSnapshot,
    restoreSyncPatchSnapshot,
    postSyncPatch
} from "./modules/sync.js?v=1";
import { renderLearnHub } from "./modules/learn.js?v=3";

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

const OFFICIAL_CHANNELS = [
    { id: "all", name: "전체 공식" },
    { id: "berlin-phil", name: "베를린 필" },
    { id: "dg", name: "DG" },
    { id: "dw-classical", name: "DW Classical" },
    { id: "hr-sinfonie", name: "hr-Sinfonie" },
    { id: "warner", name: "Warner" },
    { id: "decca", name: "Decca" },
    { id: "medici", name: "medici.tv" }
];

const PROFILE_STORAGE_KEY = "clair_profile_name_v1";
const SPLIT_RATIO_KEY = "clair_split_ratio_v1";
const DEFAULT_LEFT_PCT = 54;
const EXPANDED_LEFT_PCT = 32;
const THEME_KEY = "clair_theme_v1";
const THEMES = [
    { id: "ivory", label: "아이보리", metaColor: "#f6f2eb" },
    { id: "navy", label: "네이비", metaColor: "#0e131b" },
    { id: "stone", label: "스톤", metaColor: "#f1efea" }
];
const HISTORY_KEY = "clair_history_v1";
const CACHE_PREFIX = "clair_search_cache_v4:";
const LATEST_CACHE_PREFIX = "clair_latest_cache_v2:";
const AUTO_SEARCH_KEY = "clair_auto_search_v1";
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const LATEST_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_HISTORY = 30;

const CHOSEONG = [
    "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ",
    "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"
];

const CUSTOM_COLORS = ["#8db38a", "#c9a461", "#7a89a8", "#a8766f", "#8d79a3", "#5e8f8c"];

const state = {
    catalog: {
        COMPOSER: [],
        SOLOIST: [],
        ORCHESTRA: [],
        CONDUCTOR: []
    },
    customArtists: [],
    activeTab: "COMPOSER",
    libraryTab: "favorites",
    catalogFilter: "",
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
    playQueue: [],
    latestChannel: "all",
    latestTracks: [],
    activeSource: "youtube", // "youtube" | "radio" | "archive"
    audioMode: "youtube", // "youtube" | "radio" | "archive"
    activeRadioId: null,
    archiveAlbums: [],
    archiveIsPopular: false,
    archiveAlbumTitle: "",
    archiveAlbumMeta: null,
    archiveTracks: [],
    archiveView: "albums", // "albums" | "tracks"
    archiveGroup: "ALL",
    archiveIsSearchResult: false,
    archiveSearchLoaded: false,
    radioPollTimer: null,
    currentLiveQuery: "",
    favorites: [],
    history: [],
    hiddenVideos: [],
    checklist: [],
    activeMoodId: getDefaultMoodIdByKstHour(),
    openCourseId: STUDY_COURSES[0]?.id || "beethoven-sym",
    learnTab: "start", // "start" | "history" | "basics" | "orchestra" | "lineage" | "checklist"
    selectedOrchSectionId: "violin1",
    returnToLearn: null, // { learnTab, selectedOrchSectionId, label }
    glossaryCategory: "전체",
    syncConfigured: false,
    syncStatus: "checking", // "checking" | "unconfigured" | "profile-needed" | "synced" | "error"
    syncLastUpdatedAt: null,
    syncLastPullAt: 0,
    profileName: "",
    syncHasLegacy: false,
    syncLegacyCounts: { hidden: 0, favorites: 0, custom: 0 },
    syncInFlight: false,
    lastSearchMeta: null,
    currentIndex: -1,
    currentTrack: null,
    ytPlayer: null,
    ytReady: false,
    isPlaying: false,
    pendingVideoId: null,
    mobileView: "browse",
    mobileCatalogExpanded: false,
    lastBrowseTab: "COMPOSER",
    tracksScrollY: 0,
    customModalCategory: "COMPOSER",
    sleepTimerMode: null, // null | "end" | number(minutes)
    sleepEndsAt: 0,
    sleepTickTimer: null,
    sleepFadeTimer: null,
    apiConfigured: false,
    cacheCount: 0,
    comboMode: false,
    pendingSearch: false
};

const els = {
    quotaBadge: document.getElementById("quotaBadge"),
    presetList: document.getElementById("presetList"),
    selectedChips: document.getElementById("selectedChips"),
    comboModeBtn: document.getElementById("comboModeBtn"),
    applyComboBtn: document.getElementById("applyComboBtn"),
    floatingComboBar: document.getElementById("floatingComboBar"),
    floatingComboSummary: document.getElementById("floatingComboSummary"),
    floatingComboSearchBtn: document.getElementById("floatingComboSearchBtn"),
    floatingComboClearBtn: document.getElementById("floatingComboClearBtn"),
    mobileFilterToggle: document.getElementById("mobileFilterToggle"),
    mobileFilterSummary: document.getElementById("mobileFilterSummary"),
    filterControlsPanel: document.getElementById("filterControlsPanel"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    proFilterSelect: document.getElementById("proFilterSelect"),
    orderSelect: document.getElementById("orderSelect"),
    durationSelect: document.getElementById("durationSelect"),
    refreshBtn: document.getElementById("refreshBtn"),
    searchForm: document.getElementById("searchForm"),
    keywordInput: document.getElementById("keywordInput"),
    catalogToolbar: document.getElementById("catalogToolbar"),
    catalogFilterInput: document.getElementById("catalogFilterInput"),
    catalogFilterClear: document.getElementById("catalogFilterClear"),
    openAddArtistBtn: document.getElementById("openAddArtistBtn"),
    latestChannelBar: document.getElementById("latestChannelBar"),
    latestChannelChips: document.getElementById("latestChannelChips"),
    refreshLatestBtn: document.getElementById("refreshLatestBtn"),
    latestFeedInline: document.getElementById("latestFeedInline"),
    latestLoading: document.getElementById("latestLoading"),
    latestError: document.getElementById("latestError"),
    latestTrackList: document.getElementById("latestTrackList"),
    librarySubTabs: document.getElementById("librarySubTabs"),
    subCountFav: document.getElementById("subCountFav"),
    subCountHistory: document.getElementById("subCountHistory"),
    subCountHidden: document.getElementById("subCountHidden"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    clearHiddenBtn: document.getElementById("clearHiddenBtn"),
    radioMoodBar: document.getElementById("radioMoodBar"),
    glossaryOpenBtn: document.getElementById("glossaryOpenBtn"),
    glossaryPopover: document.getElementById("glossaryPopover"),
    glossaryPopoverCat: document.getElementById("glossaryPopoverCat"),
    glossaryPopoverTerm: document.getElementById("glossaryPopoverTerm"),
    glossaryPopoverClose: document.getElementById("glossaryPopoverClose"),
    glossaryPopoverDesc: document.getElementById("glossaryPopoverDesc"),
    glossaryPopoverAllBtn: document.getElementById("glossaryPopoverAllBtn"),
    glossaryModal: document.getElementById("glossaryModal"),
    glossarySearchInput: document.getElementById("glossarySearchInput"),
    glossaryCatChips: document.getElementById("glossaryCatChips"),
    glossaryList: document.getElementById("glossaryList"),
    glossaryWikiResult: document.getElementById("glossaryWikiResult"),
    chaptersCard: document.getElementById("chaptersCard"),
    chaptersList: document.getElementById("chaptersList"),
    learnBackBar: document.getElementById("learnBackBar"),
    learnBackBtn: document.getElementById("learnBackBtn"),
    learnBackDismissBtn: document.getElementById("learnBackDismissBtn"),
    workspace: document.querySelector(".workspace"),
    workspaceSplitter: document.getElementById("workspaceSplitter"),
    playerExpandBtn: document.getElementById("playerExpandBtn"),
    topbarProfileBtn: document.getElementById("topbarProfileBtn"),
    syncStatusBtn: document.getElementById("syncStatusBtn"),
    syncModal: document.getElementById("syncModal"),
    syncModalStatus: document.getElementById("syncModalStatus"),
    syncSetupGuide: document.getElementById("syncSetupGuide"),
    profileCurrentCard: document.getElementById("profileCurrentCard"),
    profileCurrentName: document.getElementById("profileCurrentName"),
    profileSyncNowBtn: document.getElementById("profileSyncNowBtn"),
    legacyImportBox: document.getElementById("legacyImportBox"),
    legacyImportText: document.getElementById("legacyImportText"),
    legacyImportBtn: document.getElementById("legacyImportBtn"),
    syncAuthForm: document.getElementById("syncAuthForm"),
    syncKeyField: document.getElementById("syncKeyField"),
    syncKeyInput: document.getElementById("syncKeyInput"),
    syncDismissBtn: document.getElementById("syncDismissBtn"),
    syncClearKeyBtn: document.getElementById("syncClearKeyBtn"),
    profileManageActions: document.getElementById("profileManageActions"),
    profileDeleteBtn: document.getElementById("profileDeleteBtn"),
    syncNowBtn: document.getElementById("syncNowBtn"),
    catalogGrid: document.getElementById("catalogGrid"),
    suggestedWorksBar: document.getElementById("suggestedWorksBar"),
    favoritesEmpty: document.getElementById("favoritesEmpty"),
    favoritesEmptyTitle: document.getElementById("favoritesEmptyTitle"),
    favoritesEmptyDesc: document.getElementById("favoritesEmptyDesc"),
    radioSection: document.getElementById("radioSection"),
    radioGrid: document.getElementById("radioGrid"),
    archiveSection: document.getElementById("archiveSection"),
    archiveSearchForm: document.getElementById("archiveSearchForm"),
    archiveSearchInput: document.getElementById("archiveSearchInput"),
    archiveModeFeatured: document.getElementById("archiveModeFeatured"),
    archiveModePopular: document.getElementById("archiveModePopular"),
    archivePresetRow: document.getElementById("archivePresetRow"),
    archiveTransNotice: document.getElementById("archiveTransNotice"),
    archiveLoading: document.getElementById("archiveLoading"),
    archiveError: document.getElementById("archiveError"),
    archiveAlbumHeader: document.getElementById("archiveAlbumHeader"),
    archiveBackBtn: document.getElementById("archiveBackBtn"),
    archiveAlbumTitle: document.getElementById("archiveAlbumTitle"),
    archiveAlbumGrid: document.getElementById("archiveAlbumGrid"),
    archiveTrackList: document.getElementById("archiveTrackList"),
    directAudio: document.getElementById("directAudio"),
    audioStage: document.getElementById("audioStage"),
    audioArt: document.getElementById("audioArt"),
    audioDisc: document.getElementById("audioDisc"),
    audioModeBadge: document.getElementById("audioModeBadge"),
    audioBgHint: document.getElementById("audioBgHint"),
    audioProgressWrap: document.getElementById("audioProgressWrap"),
    audioSeekBar: document.getElementById("audioSeekBar"),
    audioTimeCur: document.getElementById("audioTimeCur"),
    audioTimeDur: document.getElementById("audioTimeDur"),
    trackList: document.getElementById("trackList"),
    resultsTitle: document.getElementById("resultsTitle"),
    resultsQuery: document.getElementById("resultsQuery"),
    cacheBadge: document.getElementById("cacheBadge"),
    loadingList: document.getElementById("loadingList"),
    errorBanner: document.getElementById("errorBanner"),
    playerPlaceholder: document.getElementById("playerPlaceholder"),
    npTitle: document.getElementById("npTitle"),
    npChannel: document.getElementById("npChannel"),
    npSourcePill: document.getElementById("npSourcePill"),
    npStats: document.getElementById("npStats"),
    infoCard: document.getElementById("infoCard"),
    infoCardLabel: document.getElementById("infoCardLabel"),
    infoCardBody: document.getElementById("infoCardBody"),
    infoCardActions: document.getElementById("infoCardActions"),
    wikiCard: document.getElementById("wikiCard"),
    wikiCardBadge: document.getElementById("wikiCardBadge"),
    wikiCardLink: document.getElementById("wikiCardLink"),
    wikiCardTabs: document.getElementById("wikiCardTabs"),
    wikiCardThumb: document.getElementById("wikiCardThumb"),
    wikiCardTitle: document.getElementById("wikiCardTitle"),
    wikiCardSummary: document.getElementById("wikiCardSummary"),
    wikiCardToggle: document.getElementById("wikiCardToggle"),
    refreshInfoBtn: document.getElementById("refreshInfoBtn"),
    searchInfoYouTubeBtn: document.getElementById("searchInfoYouTubeBtn"),
    searchInfoArchiveBtn: document.getElementById("searchInfoArchiveBtn"),
    randomPickBtn: document.getElementById("randomPickBtn"),
    dailyBanner: document.getElementById("dailyBanner"),
    dailyBannerBadge: document.getElementById("dailyBannerBadge"),
    dailyBannerText: document.getElementById("dailyBannerText"),
    dailyBannerSource: document.getElementById("dailyBannerSource"),
    dailyBannerCta: document.getElementById("dailyBannerCta"),
    dailyBannerClose: document.getElementById("dailyBannerClose"),
    timeRecBar: document.getElementById("timeRecBar"),
    sleepTimerBtn: document.getElementById("sleepTimerBtn"),
    sleepTimerModal: document.getElementById("sleepTimerModal"),
    sleepCancelBtn: document.getElementById("sleepCancelBtn"),
    npFavBtn: document.getElementById("npFavBtn"),
    npHideBtn: document.getElementById("npHideBtn"),
    undoToast: document.getElementById("undoToast"),
    undoToastText: document.getElementById("undoToastText"),
    undoToastBtn: document.getElementById("undoToastBtn"),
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
    mobileCatalogBar: document.getElementById("mobileCatalogBar"),
    mobileCatalogBarLabel: document.getElementById("mobileCatalogBarLabel"),
    mobileCatalogExpandBtn: document.getElementById("mobileCatalogExpandBtn"),
    mobileBackToCatalogBtn: document.getElementById("mobileBackToCatalogBtn"),
    mobileFavBadge: document.getElementById("mobileFavBadge"),
    autoNextToggle: document.getElementById("autoNextToggle"),
    openYouTubeBtn: document.getElementById("openYouTubeBtn"),
    embedNotice: document.getElementById("embedNotice"),
    countComposer: document.getElementById("countComposer"),
    countSoloist: document.getElementById("countSoloist"),
    countOrchestra: document.getElementById("countOrchestra"),
    countConductor: document.getElementById("countConductor"),
    countFavorites: document.getElementById("countFavorites"),
    // Modals
    addArtistModal: document.getElementById("addArtistModal"),
    addArtistForm: document.getElementById("addArtistForm"),
    customNameKo: document.getElementById("customNameKo"),
    customQueryTerm: document.getElementById("customQueryTerm"),
    customSubtitle: document.getElementById("customSubtitle")
};

// YouTube IFrame API initialization (safe against ES module race condition)
function initYouTubePlayer() {
    if (state.ytPlayer || !window.YT || typeof window.YT.Player !== "function") return;
    const slot = document.getElementById("youtubePlayer");
    if (!slot) return;
    state.ytPlayer = new YT.Player("youtubePlayer", {
        width: "100%",
        height: "100%",
        playerVars: {
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin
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
                    if (handleSleepOnTrackEnd()) return;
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
}

window.onYouTubeIframeAPIReady = initYouTubePlayer;
if (window.YT && typeof window.YT.Player === "function") {
    initYouTubePlayer();
} else if (window.YT && typeof window.YT.ready === "function") {
    window.YT.ready(initYouTubePlayer);
}

async function init() {
    document.documentElement.dataset.theme = "ivory";
    state.comboMode = false;
    renderPresets();
    renderDailyBanner();
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            const today = getKstDateKey();
            if (today !== lastDailyCheckedDate) renderDailyBanner();
            if (Date.now() - state.syncLastPullAt > 30000) {
                pullServerSync({ silent: true });
            }
        }
    });
    renderTimeRecommendation();
    renderRadioMoodBar();
    renderLatestChannelChips();
    renderRadioGrid();
    renderArchivePresets();
    bindAudioEvents();
    cleanupLegacyUserStorage();
    loadHistory();
    loadProfileName();
    initWorkspaceSplitter();
    bindEvents();
    updateComboModeButton();
    updateMobileFilterSummary();
    await loadCatalog();
    updateCategoryCounts();
    renderCatalog();
    renderSelectedChips();

    // 초기 진입 시 기본 검색어/아티스트 선택값 없이 빈 상태로 시작
    state.selected = {
        composer: null,
        soloist: null,
        orchestra: null,
        conductor: null
    };
    state.keyword = "";
    els.keywordInput.value = "";
    state.pendingSearch = false;
    renderSelectedChips();
    renderCatalog();
    renderSuggestedWorks();
    updateApplyComboButton();
    els.resultsTitle.textContent = "음악가를 누르면 바로 검색됩니다";
    els.resultsQuery.textContent = "작곡가·연주자·오케스트라·지휘자를 누르면 즉시 인기 명연주가 열립니다. 여러 명을 묶으려면 '＋ 조합 모드'를 켜세요.";

    // 별명 계정 상태 확인 (첫 방문 시 부드럽게 별명 입력 안내)
    pullServerSync({ silent: true, promptIfNoProfile: true });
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

function renderLatestChannelChips() {
    els.latestChannelChips.innerHTML = "";
    OFFICIAL_CHANNELS.forEach((ch) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `latest-chip${state.latestChannel === ch.id ? " active" : ""}`;
        btn.textContent = ch.name;
        btn.addEventListener("click", () => {
            state.latestChannel = ch.id;
            renderLatestChannelChips();
            fetchLatestFeed(false);
        });
        els.latestChannelChips.appendChild(btn);
    });
}

function bindEvents() {
    document.querySelectorAll("[data-source-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
            setSource(btn.dataset.sourceBtn);
        });
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            state.activeTab = btn.dataset.tab;
            if (state.activeTab !== "FAVORITES") {
                state.lastBrowseTab = state.activeTab;
            }
            if (["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR"].includes(state.activeTab)) {
                state.mobileCatalogExpanded = true;
            }
            if (state.activeTab === "LATEST") {
                fetchLatestFeed(false);
            }
            renderCatalog();
        });
    });

    document.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
        btn.addEventListener("click", () => setMobileView(btn.dataset.mobileTab));
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.libraryTab = btn.dataset.libraryTab;
            document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
            renderCatalog();
        });
    });

    els.clearHistoryBtn.addEventListener("click", () => {
        state.history = [];
        writeStorageJson(HISTORY_KEY, []);
        updateLibraryCounts();
        renderCatalog();
    });

    els.clearHiddenBtn.addEventListener("click", () => {
        if (state.hiddenVideos.length === 0) return;
        ensureSyncAuthOrPrompt("숨긴 영상 전체 복원", () => {
            const snap = createSyncPatchSnapshot(state);
            const backup = [...state.hiddenVideos];
            state.hiddenVideos = [];
            updateLibraryCounts();
            renderCatalog();
            pushSyncPatch({ clearHidden: true, hiddenVideos: [] }, snap);
            showUndoToast(`숨긴 영상 ${backup.length}개를 모두 복원했습니다.`, () => {
                const undoSnap = createSyncPatchSnapshot(state);
                state.hiddenVideos = backup;
                updateLibraryCounts();
                renderCatalog();
                pushSyncPatch({ hiddenVideos: backup }, undoSnap);
            });
        });
    });

    if (els.glossaryOpenBtn) {
        els.glossaryOpenBtn.addEventListener("click", openGlossaryModal);
    }
    if (els.glossaryPopoverClose) {
        els.glossaryPopoverClose.addEventListener("click", () => {
            if (els.glossaryPopover) els.glossaryPopover.hidden = true;
        });
    }
    if (els.glossaryPopoverAllBtn) {
        els.glossaryPopoverAllBtn.addEventListener("click", openGlossaryModal);
    }
    if (els.glossarySearchInput) {
        els.glossarySearchInput.addEventListener("input", renderGlossaryModalList);
    }
    if (els.wikiCardSummary) {
        els.wikiCardSummary.addEventListener("click", (e) => {
            const termBtn = e.target.closest(".glossary-term");
            if (!termBtn) return;
            showGlossaryPopover(termBtn.dataset.term || "");
        });
    }

    if (els.learnBackBtn) {
        els.learnBackBtn.addEventListener("click", returnToLearnHub);
    }
    if (els.learnBackDismissBtn) {
        els.learnBackDismissBtn.addEventListener("click", () => {
            state.returnToLearn = null;
            updateLearnBackBar();
        });
    }

    if (els.topbarProfileBtn) {
        els.topbarProfileBtn.addEventListener("click", () => openSyncModal(""));
    }

    // 데스크톱 키보드 단축키: Space(재생/정지), ←/→(15초 이동), [ / ](이전/다음 곡)
    document.addEventListener("keydown", (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const tag = (e.target?.tagName || "").toUpperCase();
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;
        if (e.code === "Space") {
            if (!state.currentTrack) return;
            e.preventDefault();
            togglePlayPause();
        } else if (e.key === "ArrowLeft") {
            if (!state.currentTrack || state.audioMode === "radio") return;
            e.preventDefault();
            seekRelative(-15);
        } else if (e.key === "ArrowRight") {
            if (!state.currentTrack || state.audioMode === "radio") return;
            e.preventDefault();
            seekRelative(15);
        } else if (e.key === "[") {
            if (state.tracks.length <= 1) return;
            e.preventDefault();
            playRelative(-1);
        } else if (e.key === "]") {
            if (state.tracks.length <= 1) return;
            e.preventDefault();
            playRelative(1);
        }
    });
    if (els.syncStatusBtn) {
        els.syncStatusBtn.addEventListener("click", () => openSyncModal(""));
    }
    if (els.syncDismissBtn) {
        els.syncDismissBtn.addEventListener("click", () => {
            pendingSyncAction = null;
            closeModal("syncModal");
        });
    }
    if (els.profileSyncNowBtn) {
        els.profileSyncNowBtn.addEventListener("click", async () => {
            els.profileSyncNowBtn.disabled = true;
            try {
                await pullServerSync({ silent: false });
            } finally {
                els.profileSyncNowBtn.disabled = false;
            }
        });
    }
    if (els.legacyImportBtn) {
        els.legacyImportBtn.addEventListener("click", async () => {
            if (!state.profileName) return;
            els.legacyImportBtn.disabled = true;
            els.legacyImportBtn.textContent = "가져오는 중…";
            try {
                const res = await fetch("/api/sync", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "migrateLegacy", nickname: state.profileName })
                });
                const payload = await res.json().catch(() => ({}));
                if (res.ok && payload.data) {
                    state.syncHasLegacy = false;
                    applyServerSyncDoc(payload.data);
                    renderSyncModalUI();
                    showUndoToast("기존 보관함 데이터를 가져왔습니다.", null);
                } else {
                    renderSyncModalUI(payload.error || "가져오기에 실패했습니다.");
                }
            } catch {
                renderSyncModalUI("네트워크 오류로 가져오지 못했습니다.");
            } finally {
                els.legacyImportBtn.disabled = false;
                els.legacyImportBtn.textContent = "이 별명으로 가져오기";
            }
        });
    }
    if (els.syncAuthForm) {
        els.syncAuthForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const entered = (els.syncKeyInput?.value || "").replace(/\s+/g, " ").trim().slice(0, 20);
            if (!entered) {
                renderSyncModalUI("별명을 1~20자로 입력해 주세요.");
                els.syncKeyInput?.focus();
                return;
            }
            if (els.syncNowBtn) {
                els.syncNowBtn.disabled = true;
                els.syncNowBtn.textContent = "확인 중…";
            }
            try {
                const ok = await activateProfile(entered);
                if (ok) {
                    if (pendingSyncAction) {
                        const pending = pendingSyncAction;
                        pendingSyncAction = null;
                        closeModal("syncModal");
                        pending.run();
                    } else if (!state.syncHasLegacy) {
                        closeModal("syncModal");
                    }
                }
            } finally {
                if (els.syncNowBtn) {
                    els.syncNowBtn.disabled = false;
                    renderSyncModalUI();
                }
            }
        });
    }
    if (els.syncClearKeyBtn) {
        els.syncClearKeyBtn.addEventListener("click", () => {
            clearLocalProfile("이 기기에서 계정을 지웠습니다. 새 별명을 입력하거나 다른 계정으로 전환할 수 있습니다.");
        });
    }
    if (els.profileDeleteBtn) {
        els.profileDeleteBtn.addEventListener("click", async () => {
            if (!state.profileName) return;
            const targetName = state.profileName;
            const confirmed = window.confirm(`"${targetName}" 계정의 서버 보관함(즐겨찾기·숨긴 영상·나만의 음악가)을 완전히 삭제할까요?\n삭제 후에는 복구할 수 없습니다.`);
            if (!confirmed) return;
            els.profileDeleteBtn.disabled = true;
            try {
                const res = await fetch("/api/sync", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "deleteProfile", nickname: targetName })
                });
                if (!res.ok) {
                    const p = await res.json().catch(() => ({}));
                    renderSyncModalUI(p.error || "계정 삭제에 실패했습니다.");
                    return;
                }
                clearLocalProfile(`"${targetName}" 계정을 서버에서 삭제했습니다.`);
            } catch {
                renderSyncModalUI("네트워크 오류로 계정을 삭제하지 못했습니다.");
            } finally {
                els.profileDeleteBtn.disabled = false;
            }
        });
    }

    els.undoToastBtn.addEventListener("click", () => {
        if (typeof undoToastAction === "function") {
            const fn = undoToastAction;
            hideUndoToast();
            fn();
        }
    });

    els.miniExpandArea.addEventListener("click", () => setMobileView("player"));

    // 카탈로그 실시간 필터 (한글/영문/초성)
    els.catalogFilterInput.addEventListener("input", () => {
        state.catalogFilter = els.catalogFilterInput.value.trim();
        els.catalogFilterClear.hidden = !state.catalogFilter;
        renderCatalog();
    });

    els.catalogFilterClear.addEventListener("click", () => {
        state.catalogFilter = "";
        els.catalogFilterInput.value = "";
        els.catalogFilterClear.hidden = true;
        renderCatalog();
    });

    // 공식 채널 최신 명연주 새로고침
    els.refreshLatestBtn.addEventListener("click", () => fetchLatestFeed(true));

    // Archive.org 명반 검색
    els.archiveSearchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = els.archiveSearchInput.value.trim();
        if (!q) {
            els.archiveError.textContent = "검색할 작곡가·지휘자·곡명을 입력하거나 위 추천 태그를 눌러 주세요.";
            els.archiveError.hidden = false;
            return;
        }
        fetchArchiveAlbums(q);
    });

    els.archiveBackBtn.addEventListener("click", () => {
        archiveRequestSeq++;
        state.archiveView = "albums";
        els.archiveLoading.hidden = true;
        els.archiveAlbumHeader.hidden = true;
        els.archiveTrackList.hidden = true;
        els.archiveAlbumGrid.hidden = false;
    });

    els.refreshInfoBtn.addEventListener("click", () => {
        if (state.audioMode === "radio" && state.activeRadioId) {
            fetchRadioNowPlaying(state.activeRadioId);
        }
    });

    els.searchInfoYouTubeBtn.addEventListener("click", () => {
        if (!state.currentLiveQuery) return;
        state.selected = { composer: null, soloist: null, orchestra: null, conductor: null };
        state.keyword = state.currentLiveQuery;
        els.keywordInput.value = state.keyword;
        setSource("youtube");
        renderSelectedChips();
        fetchTracks(false);
        if (isMobileViewport()) setMobileView("tracks");
    });

    els.searchInfoArchiveBtn.addEventListener("click", () => {
        if (!state.currentLiveQuery) return;
        setSource("archive");
        els.archiveSearchInput.value = state.currentLiveQuery;
        fetchArchiveAlbums(state.currentLiveQuery);
        if (isMobileViewport()) setMobileView("browse");
    });

    // 나만의 음악가 추가 모달
    els.openAddArtistBtn.addEventListener("click", openAddArtistModal);
    document.querySelectorAll("#customCategoryPick .pick-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
            state.customModalCategory = chip.dataset.cat;
            document.querySelectorAll("#customCategoryPick .pick-chip").forEach((c) => c.classList.toggle("active", c === chip));
        });
    });
    els.addArtistForm.addEventListener("submit", handleAddCustomArtist);

    if (els.mobileCatalogExpandBtn) {
        els.mobileCatalogExpandBtn.addEventListener("click", () => {
            state.mobileCatalogExpanded = !state.mobileCatalogExpanded;
            updateMobileYouTubeCompact();
            if (state.mobileCatalogExpanded) {
                window.scrollTo({ top: 0, behavior: "smooth" });
            }
        });
    }

    if (els.mobileBackToCatalogBtn) {
        els.mobileBackToCatalogBtn.addEventListener("click", () => {
            state.mobileCatalogExpanded = true;
            updateMobileYouTubeCompact();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // 모바일 필터 접기/펼치기
    if (els.mobileFilterToggle && els.filterControlsPanel) {
        els.mobileFilterToggle.addEventListener("click", () => {
            const isOpen = els.filterControlsPanel.classList.toggle("open");
            els.mobileFilterToggle.classList.toggle("open", isOpen);
            els.mobileFilterToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // 랜덤 명반/라디오 즉시 재생
    els.randomPickBtn.addEventListener("click", playRandomMasterpiece);

    // 부드러운 취침 타이머 (Fade-out)
    els.sleepTimerBtn.addEventListener("click", () => {
        updateSleepModalSelection();
        els.sleepTimerModal.hidden = false;
    });
    document.querySelectorAll("[data-sleep-min]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const val = btn.dataset.sleepMin;
            setSleepTimer(val === "end" ? "end" : Number(val));
            closeModal("sleepTimerModal");
        });
    });
    els.sleepCancelBtn.addEventListener("click", () => {
        clearSleepTimer();
        closeModal("sleepTimerModal");
    });

    // 모달 닫기 (버튼 & 배경 클릭)
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", () => {
            if (btn.dataset.closeModal === "syncModal") pendingSyncAction = null;
            closeModal(btn.dataset.closeModal);
        });
    });
    document.querySelectorAll(".sheet-backdrop").forEach((backdrop) => {
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) {
                if (backdrop.id === "syncModal") pendingSyncAction = null;
                backdrop.hidden = true;
            }
        });
    });

    els.searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        state.keyword = els.keywordInput.value.trim();
        renderSelectedChips();
        fetchTracks(false);
        if (isMobileViewport()) setMobileView("tracks");
    });

    els.applyComboBtn.addEventListener("click", () => {
        fetchTracks(false);
        if (isMobileViewport()) setMobileView("tracks");
    });

    if (els.floatingComboSearchBtn) {
        els.floatingComboSearchBtn.addEventListener("click", () => {
            fetchTracks(false);
            if (isMobileViewport()) setMobileView("tracks");
        });
    }
    if (els.floatingComboClearBtn) {
        els.floatingComboClearBtn.addEventListener("click", () => {
            els.clearAllBtn.click();
        });
    }

    if (els.comboModeBtn) {
        els.comboModeBtn.addEventListener("click", () => {
            state.comboMode = !state.comboMode;
            updateComboModeButton();
            renderSelectedChips();
            if (!state.comboMode && state.pendingSearch) {
                fetchTracks(false);
            }
        });
    }

    els.proFilterSelect.addEventListener("change", () => {
        state.proFilter = els.proFilterSelect.value;
        updateMobileFilterSummary();
        requestTracksOrPrompt(false, false);
    });

    els.orderSelect.addEventListener("change", () => {
        state.order = els.orderSelect.value;
        updateMobileFilterSummary();
        requestTracksOrPrompt(false, false);
    });

    els.durationSelect.addEventListener("change", () => {
        state.duration = els.durationSelect.value;
        updateMobileFilterSummary();
        requestTracksOrPrompt(false, false);
    });

    els.refreshBtn.addEventListener("click", () => fetchTracks(true));

    els.clearAllBtn.addEventListener("click", () => {
        tracksRequestSeq++;
        state.selected = { composer: null, soloist: null, orchestra: null, conductor: null };
        state.keyword = "";
        els.keywordInput.value = "";
        state.tracks = [];
        els.trackList.innerHTML = "";
        els.cacheBadge.hidden = true;
        state.pendingSearch = false;
        state.mobileCatalogExpanded = true;
        updateApplyComboButton();
        renderSelectedChips();
        renderCatalog();
        renderSuggestedWorks();
        updateMobileBadges();
        requestTracksOrPrompt(false, false);
        window.scrollTo({ top: 0, behavior: "smooth" });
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
        if (state.currentTrack) toggleFavorite(state.currentTrack);
    });
    els.npHideBtn.addEventListener("click", () => {
        if (state.currentTrack) hideYouTubeVideo(state.currentTrack);
    });
}

function getLearnTabLabel(tabId) {
    const map = {
        start: "입문",
        history: "시대 흐름",
        basics: "제목·기초",
        orchestra: "악기 배치",
        lineage: "계보도",
        checklist: "명곡 정복"
    };
    return map[tabId] || "배움";
}

function updateLearnBackBar() {
    if (!els.learnBackBar) return;
    const isInsideLearn = state.activeTab === "LEARN" && (!isMobileViewport() || state.mobileView === "learn");
    if (isInsideLearn || !state.returnToLearn) {
        els.learnBackBar.hidden = true;
        return;
    }
    els.learnBackBtn.textContent = `← 배움 · ${state.returnToLearn.label}(으)로 돌아가기`;
    els.learnBackBar.hidden = false;
}

function rememberReturnToLearn() {
    state.returnToLearn = {
        learnTab: state.learnTab || "start",
        selectedOrchSectionId: state.selectedOrchSectionId || "violin1",
        label: getLearnTabLabel(state.learnTab)
    };
    updateLearnBackBar();
}

function returnToLearnHub() {
    const target = state.returnToLearn;
    state.returnToLearn = null;
    if (target) {
        state.learnTab = target.learnTab;
        state.selectedOrchSectionId = target.selectedOrchSectionId;
    }
    setSource("learn");
    updateLearnBackBar();
}

function syncSourceSelection(source) {
    const target = ["youtube", "radio", "archive", "learn", "library"].includes(source) ? source : "youtube";
    state.activeSource = target;
    document.body.dataset.source = target;
    updateApplyComboButton();
    document.querySelectorAll("[data-source-btn]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.sourceBtn === target);
    });
}

function setSource(source) {
    syncSourceSelection(source);

    if (source === "learn") {
        state.activeTab = "LEARN";
        renderCatalog();
        if (isMobileViewport() && state.mobileView !== "learn") {
            setMobileView("learn");
        }
        return;
    }

    if (source === "library") {
        state.activeTab = "FAVORITES";
        if (state.libraryTab === "checklist") state.libraryTab = "favorites";
        renderCatalog();
        if (isMobileViewport() && state.mobileView !== "favorites") {
            setMobileView("favorites");
        }
        return;
    }

    if (source === "radio") {
        state.activeTab = "RADIO";
        renderCatalog();
    } else if (source === "archive") {
        state.activeTab = "ARCHIVE";
        if (!state.archiveSearchLoaded) {
            const q = els.archiveSearchInput.value.trim();
            if (q) {
                fetchArchiveAlbums(q);
            } else {
                showFeaturedArchiveAlbums();
            }
        }
        renderCatalog();
    } else {
        const restore = ["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR", "LATEST"].includes(state.lastBrowseTab)
            ? state.lastBrowseTab
            : "COMPOSER";
        state.activeTab = restore;
        document.querySelectorAll(".tab-btn").forEach((b) => {
            b.classList.toggle("active", b.dataset.tab === restore);
        });
        renderCatalog();
    }

    if (isMobileViewport() && state.mobileView !== "browse") {
        setMobileView("browse");
    }
}

function updateNowPlayingSourcePill(source) {
    const map = {
        youtube: { cls: "src-youtube", label: "▶ YouTube" },
        radio: { cls: "src-radio", label: "📻 24h 라디오" },
        archive: { cls: "src-archive", label: "🏛 명반 MP3" }
    };
    const info = map[source] || map.youtube;
    els.npSourcePill.className = `source-pill ${info.cls}`;
    els.npSourcePill.textContent = info.label;
}

function sourceMiniPillHtml(source) {
    if (source === "radio") return `<span class="source-pill src-radio">LIVE</span>`;
    if (source === "archive") return `<span class="source-pill src-archive">MP3</span>`;
    return `<span class="source-pill src-youtube">YT</span>`;
}

// isMobileViewport moved to ./modules/utils.js

function updateMobileYouTubeCompact() {
    const isYtCatalog = state.activeSource === "youtube" &&
        ["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR"].includes(state.activeTab);
    const hasTracksOrSearch = state.tracks.length > 0 ||
        Object.values(state.selected).some(Boolean) ||
        Boolean(state.keyword.trim());
    const compact = Boolean(isYtCatalog && hasTracksOrSearch && !state.mobileCatalogExpanded);

    document.body.classList.toggle("mobile-yt-compact", compact);
    document.body.classList.toggle("mobile-yt-has-tracks", Boolean(isYtCatalog && hasTracksOrSearch));

    if (els.mobileCatalogBar) {
        els.mobileCatalogBar.hidden = !(isYtCatalog && hasTracksOrSearch);
    }
    if (els.mobileBackToCatalogBtn) {
        els.mobileBackToCatalogBtn.hidden = !compact;
    }
    if (els.mobileCatalogExpandBtn) {
        els.mobileCatalogExpandBtn.textContent = state.mobileCatalogExpanded ? "연주 목록 보기 ▾" : "← 처음 목록 전체 보기";
        els.mobileCatalogExpandBtn.setAttribute("aria-expanded", String(state.mobileCatalogExpanded));
    }
    if (els.mobileCatalogBarLabel) {
        const tabLabels = { COMPOSER: "작곡가", SOLOIST: "연주자", ORCHESTRA: "오케스트라", CONDUCTOR: "지휘자" };
        const curLabel = tabLabels[state.activeTab] || "음악가";
        els.mobileCatalogBarLabel.textContent = state.mobileCatalogExpanded
            ? `${curLabel} 전체 목록`
            : `${curLabel} 좌우로 넘겨 바로 바꾸기`;
    }
    if (compact) {
        requestAnimationFrame(() => {
            const selCard = els.catalogGrid?.querySelector(".artist-card.selected");
            if (selCard && typeof selCard.scrollIntoView === "function") {
                selCard.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
            }
        });
    }
}

function setMobileView(view) {
    // 모바일에서 'tracks'는 이제 'browse'(탐색·목록 통합 화면)로 일원화!
    const wantsTracksFocus = view === "tracks";
    const normalized = wantsTracksFocus ? "browse" : view;
    const tappedBrowseAgain = !wantsTracksFocus && normalized === "browse" && state.mobileView === "browse";

    state.mobileView = normalized;
    document.body.dataset.mobileView = normalized;
    document.querySelectorAll(".mobile-nav-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.mobileTab === normalized);
    });
    updateLearnBackBar();

    if (normalized === "learn") {
        syncSourceSelection("learn");
        state.activeTab = "LEARN";
        renderCatalog();
    } else if (normalized === "favorites") {
        syncSourceSelection("library");
        state.activeTab = "FAVORITES";
        if (state.libraryTab === "checklist") state.libraryTab = "favorites";
        renderCatalog();
    } else if (normalized === "browse") {
        if (state.activeSource === "radio") {
            state.activeTab = "RADIO";
        } else if (state.activeSource === "archive") {
            state.activeTab = "ARCHIVE";
        } else if (state.activeTab === "FAVORITES" || state.activeTab === "LEARN") {
            if (state.activeSource === "library" || state.activeSource === "learn") syncSourceSelection("youtube");
            state.activeTab = state.lastBrowseTab || "COMPOSER";
            document.querySelectorAll(".tab-btn").forEach((b) => {
                b.classList.toggle("active", b.dataset.tab === state.activeTab);
            });
        }
        if (wantsTracksFocus) {
            state.mobileCatalogExpanded = false;
        } else if (tappedBrowseAgain) {
            // 하단 '탐색 · 목록' 탭을 다시 누르면 처음 전체 목록으로 즉시 복귀!
            state.mobileCatalogExpanded = true;
        }
        renderCatalog();
    }

    updateMobileYouTubeCompact();

    if (isMobileViewport()) {
        if (wantsTracksFocus) {
            requestAnimationFrame(() => {
                const playlist = document.querySelector(".playlist-card");
                if (playlist) {
                    const rect = playlist.getBoundingClientRect();
                    if (rect.top > window.innerHeight * 0.65) {
                        playlist.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                }
            });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    }
}

function seekYouTubeTo(seconds) {
    if (state.audioMode !== "youtube" || !state.ytReady || !state.ytPlayer || !state.ytPlayer.seekTo) return;
    state.ytPlayer.seekTo(Math.max(0, Number(seconds) || 0), true);
    if (state.ytPlayer.playVideo) {
        try { state.ytPlayer.playVideo(); } catch {}
    }
}

function seekRelative(deltaSeconds) {
    if (state.audioMode === "archive") {
        const cur = Number(els.directAudio.currentTime || 0);
        const target = Math.max(0, cur + deltaSeconds);
        if (hasNativeAudio()) {
            window.ClairNativeAudio.seekTo(Math.round(target * 1000));
        } else {
            els.directAudio.currentTime = target;
        }
        return;
    }
    if (state.audioMode === "radio") return;
    if (!state.ytReady || !state.ytPlayer || !state.currentTrack || !state.ytPlayer.getCurrentTime) return;
    const current = Number(state.ytPlayer.getCurrentTime() || 0);
    state.ytPlayer.seekTo(Math.max(0, current + deltaSeconds), true);
}

function togglePlayPause() {
    if (state.audioMode === "radio" || state.audioMode === "archive") {
        if (hasNativeAudio()) {
            window.ClairNativeAudio.togglePlayPause();
            return;
        }
        if (els.directAudio.paused) {
            els.directAudio.play().catch(() => {});
        } else {
            els.directAudio.pause();
        }
        return;
    }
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
    const isSeekable = state.audioMode !== "radio";
    els.playPauseBtn.textContent = icon;
    els.playPauseBtn.disabled = !enabled;
    els.rewindBtn.disabled = !enabled || !isSeekable;
    els.forwardBtn.disabled = !enabled || !isSeekable;
    els.miniPlayPauseBtn.textContent = icon;
    els.miniPlayPauseBtn.disabled = !enabled;
}

function updateMobileBadges() {
    if (els.mobileFavBadge) {
        els.mobileFavBadge.textContent = state.favorites.length;
        els.mobileFavBadge.hidden = state.favorites.length === 0;
    }
    updateMobileYouTubeCompact();
}

function applyWorkspaceSplit(leftPct, persist = true) {
    if (!els.workspace) return;
    const clamped = Math.max(26, Math.min(64, Number(leftPct) || DEFAULT_LEFT_PCT));
    els.workspace.style.setProperty("--left-pct", `${clamped}%`);
    if (persist) {
        try { localStorage.setItem(SPLIT_RATIO_KEY, String(Math.round(clamped * 10) / 10)); } catch {}
    }
    if (els.playerExpandBtn) {
        const isExpanded = clamped <= EXPANDED_LEFT_PCT + 6;
        els.playerExpandBtn.classList.toggle("active", isExpanded);
        els.playerExpandBtn.textContent = isExpanded ? "⤡ 기본" : "⤢ 크게";
    }
}

function initWorkspaceSplitter() {
    if (!els.workspace) return;
    let saved = DEFAULT_LEFT_PCT;
    try {
        const raw = Number(localStorage.getItem(SPLIT_RATIO_KEY));
        if (Number.isFinite(raw) && raw >= 26 && raw <= 64) saved = raw;
    } catch {}
    applyWorkspaceSplit(saved, false);

    if (els.playerExpandBtn) {
        els.playerExpandBtn.addEventListener("click", () => {
            const current = parseFloat(getComputedStyle(els.workspace).getPropertyValue("--left-pct")) || DEFAULT_LEFT_PCT;
            const isExpanded = current <= EXPANDED_LEFT_PCT + 6;
            applyWorkspaceSplit(isExpanded ? DEFAULT_LEFT_PCT : EXPANDED_LEFT_PCT, true);
        });
    }

    if (!els.workspaceSplitter) return;
    els.workspaceSplitter.addEventListener("dblclick", () => {
        applyWorkspaceSplit(DEFAULT_LEFT_PCT, true);
    });

    els.workspaceSplitter.addEventListener("pointerdown", (e) => {
        if (isMobileViewport()) return;
        e.preventDefault();
        const rect = els.workspace.getBoundingClientRect();
        document.body.classList.add("is-resizing");
        els.workspaceSplitter.setPointerCapture?.(e.pointerId);

        const onMove = (ev) => {
            if (!rect.width) return;
            const relX = ev.clientX - rect.left;
            const pct = (relX / rect.width) * 100;
            applyWorkspaceSplit(pct, false);
        };
        const onUp = (ev) => {
            document.body.classList.remove("is-resizing");
            els.workspaceSplitter.removeEventListener("pointermove", onMove);
            els.workspaceSplitter.removeEventListener("pointerup", onUp);
            els.workspaceSplitter.removeEventListener("pointercancel", onUp);
            const current = parseFloat(getComputedStyle(els.workspace).getPropertyValue("--left-pct")) || DEFAULT_LEFT_PCT;
            applyWorkspaceSplit(current, true);
        };
        els.workspaceSplitter.addEventListener("pointermove", onMove);
        els.workspaceSplitter.addEventListener("pointerup", onUp);
        els.workspaceSplitter.addEventListener("pointercancel", onUp);
    });
}

function updateLibraryCounts() {
    els.countFavorites.textContent = state.favorites.length;
    els.subCountFav.textContent = state.favorites.length;
    els.subCountHistory.textContent = state.history.length;
    if (els.subCountHidden) els.subCountHidden.textContent = state.hiddenVideos.length;
    updateMobileBadges();
}

function updateCategoryCounts() {
    els.countComposer.textContent = getCategoryItems("COMPOSER").length;
    els.countSoloist.textContent = getCategoryItems("SOLOIST").length;
    els.countOrchestra.textContent = getCategoryItems("ORCHESTRA").length;
    els.countConductor.textContent = getCategoryItems("CONDUCTOR").length;
}

function getCategoryItems(category) {
    const custom = state.customArtists.filter((a) => a.category === category);
    const builtIn = state.catalog[category] || [];
    return [...custom, ...builtIn];
}

function findCatalogItem(category, id) {
    if (!id) return null;
    return getCategoryItems(category).find((item) => item.id === id) || null;
}

// Storage helpers moved to ./modules/utils.js

function cleanupLegacyUserStorage() {
    // 즐겨찾기·숨김·나만의 음악가 및 구 암호 키 정리 (별명 기반 서버 전용)
    try {
        localStorage.removeItem("clair_favorites_v1");
        localStorage.removeItem("clair_hidden_videos_v1");
        localStorage.removeItem("clair_custom_artists_v1");
        localStorage.removeItem("clair_sync_key_v1");
    } catch {}
    updateLibraryCounts();
}

function loadHistory() {
    const list = readStorageJson(HISTORY_KEY, []);
    state.history = Array.isArray(list) ? list : [];
    updateLibraryCounts();
}

function isYouTubeTrack(track) {
    return Boolean(track && !track.streamUrl && track.source !== "radio" && track.source !== "archive" && track.videoId);
}

function getHiddenVideoIdSet() {
    return new Set(state.hiddenVideos.map((h) => h.videoId));
}

let undoToastTimer = null;
let undoToastAction = null;

function hideUndoToast() {
    if (undoToastTimer) {
        clearTimeout(undoToastTimer);
        undoToastTimer = null;
    }
    undoToastAction = null;
    if (els.undoToast) els.undoToast.hidden = true;
}

function showUndoToast(message, onUndo) {
    if (!els.undoToast) return;
    if (undoToastTimer) clearTimeout(undoToastTimer);
    undoToastAction = onUndo || null;
    els.undoToastText.textContent = message;
    els.undoToastBtn.hidden = !onUndo;
    els.undoToast.hidden = false;
    undoToastTimer = setTimeout(() => {
        hideUndoToast();
    }, 5500);
}

function updateNowPlayingHideButton() {
    if (!els.npHideBtn) return;
    const isYt = isYouTubeTrack(state.currentTrack);
    els.npHideBtn.hidden = !isYt;
    els.npHideBtn.disabled = !isYt;
}

function stopCurrentYouTubeDisplay() {
    if (state.ytReady && state.ytPlayer && state.ytPlayer.stopVideo) {
        try { state.ytPlayer.stopVideo(); } catch {}
    }
    state.currentTrack = null;
    state.currentIndex = -1;
    state.isPlaying = false;
    els.playerPlaceholder.classList.remove("hidden");
    els.embedNotice.hidden = true;
    els.npTitle.textContent = "선택된 연주가 없습니다";
    els.npChannel.textContent = "목록에서 연주를 선택해 주세요.";
    els.npStats.textContent = "";
    els.openYouTubeBtn.classList.add("disabled");
    els.npFavBtn.disabled = true;
    els.npFavBtn.textContent = "♡ 보관";
    els.npFavBtn.classList.remove("active");
    els.infoCard.hidden = true;
    if (els.chaptersCard) els.chaptersCard.hidden = true;
    resetWikiCard();
    els.miniTitle.textContent = "재생 중인 곡 없음";
    els.miniChannel.textContent = "Clair 클래식 감상실";
    els.miniThumb.hidden = true;
    els.miniThumbPlaceholder.hidden = false;
    updateNowPlayingHideButton();
    updateTransportButtons();
    updatePlayPauseButtons();
}

function hideYouTubeVideo(track) {
    if (!isYouTubeTrack(track)) return;
    const vid = track.videoId;
    if (getHiddenVideoIdSet().has(vid)) return;

    ensureSyncAuthOrPrompt("영상 숨기기", () => {
        if (getHiddenVideoIdSet().has(vid)) return;
        applyHideYouTubeVideo(track);
    });
}

function applyHideYouTubeVideo(track) {
    const vid = track.videoId;
    const entry = {
        videoId: vid,
        title: track.title || "",
        channelTitle: track.channelTitle || "",
        thumbnailUrl: track.thumbnailUrl || "",
        durationFormatted: track.durationFormatted || "",
        hiddenAt: new Date().toISOString()
    };

    const wasCurrent = Boolean(state.currentTrack && state.currentTrack.videoId === vid);
    const prevIdx = state.currentIndex;
    const prevTrack = track;
    const prevTracksIndex = state.tracks.findIndex((t) => t.videoId === vid);
    const prevLatestIndex = state.latestTracks.findIndex((t) => t.videoId === vid);

    const snap = createSyncPatchSnapshot(state);
    state.hiddenVideos = [entry, ...state.hiddenVideos.filter((h) => h.videoId !== vid)];
    pushSyncPatch({ hiddenVideos: [entry] }, snap);

    state.tracks = state.tracks.filter((t) => t.videoId !== vid);
    state.latestTracks = state.latestTracks.filter((t) => t.videoId !== vid);

    if (wasCurrent) {
        if (state.tracks.length > 0) {
            const nextIdx = Math.min(Math.max(prevIdx, 0), state.tracks.length - 1);
            playTrack(state.tracks[nextIdx], nextIdx);
        } else {
            stopCurrentYouTubeDisplay();
        }
    } else if (state.currentTrack) {
        state.currentIndex = state.tracks.findIndex((t) => t.videoId === state.currentTrack.videoId);
    }

    refreshSearchResultsHeader();
    updateLibraryCounts();
    updateTransportButtons();
    renderTrackList();
    if (state.activeTab === "LATEST") renderLatestTrackList();
    if (state.activeTab === "FAVORITES") renderCatalog();

    showUndoToast("이 영상을 숨겼습니다. 다음부터 나오지 않습니다.", () => {
        const undoSnap = createSyncPatchSnapshot(state);
        state.hiddenVideos = state.hiddenVideos.filter((h) => h.videoId !== vid);
        pushSyncPatch({ removedHiddenIds: [vid] }, undoSnap);
        if (prevTracksIndex >= 0 && !state.tracks.some((t) => t.videoId === vid)) {
            const insertAt = Math.min(prevTracksIndex, state.tracks.length);
            state.tracks.splice(insertAt, 0, prevTrack);
            if (state.currentTrack) {
                state.currentIndex = state.tracks.findIndex((t) => t.videoId === state.currentTrack.videoId);
            }
        }
        if (prevLatestIndex >= 0 && !state.latestTracks.some((t) => t.videoId === vid)) {
            const insertAt = Math.min(prevLatestIndex, state.latestTracks.length);
            state.latestTracks.splice(insertAt, 0, prevTrack);
        }
        refreshSearchResultsHeader();
        updateLibraryCounts();
        updateTransportButtons();
        renderTrackList();
        if (state.activeTab === "LATEST") renderLatestTrackList();
        if (state.activeTab === "FAVORITES") renderCatalog();
    });
}

function unhideYouTubeVideo(videoId) {
    const target = state.hiddenVideos.find((h) => h.videoId === videoId);
    if (!target) return;
    ensureSyncAuthOrPrompt("영상 복원", () => {
        const current = state.hiddenVideos.find((h) => h.videoId === videoId);
        if (!current) return;
        const snap = createSyncPatchSnapshot(state);
        state.hiddenVideos = state.hiddenVideos.filter((h) => h.videoId !== videoId);
        pushSyncPatch({ removedHiddenIds: [videoId] }, snap);
        updateLibraryCounts();
        if (state.activeTab === "FAVORITES") renderCatalog();
        showUndoToast("영상을 복원했습니다. 다음 검색부터 다시 표시됩니다.", () => {
            if (!getHiddenVideoIdSet().has(videoId)) {
                const undoSnap = createSyncPatchSnapshot(state);
                state.hiddenVideos = [current, ...state.hiddenVideos];
                pushSyncPatch({ hiddenVideos: [current] }, undoSnap);
                updateLibraryCounts();
                if (state.activeTab === "FAVORITES") renderCatalog();
            }
        });
    });
}

// === 별명 기반 계정 동기화 (Upstash Redis · /api/sync, 서버 전용 저장) ===
let pendingSyncAction = null;

function ensureSyncAuthOrPrompt(actionLabel, runFn) {
    if (state.syncStatus === "checking") {
        showUndoToast("서버 연결 확인 중입니다. 잠시 후 다시 눌러 주세요.", null);
        return false;
    }
    if (!state.syncConfigured || !state.profileName || state.syncStatus === "profile-needed") {
        pendingSyncAction = { label: actionLabel, run: runFn };
        openSyncModal(actionLabel);
        return false;
    }
    runFn();
    return true;
}

function loadProfileName() {
    try {
        state.profileName = (localStorage.getItem(PROFILE_STORAGE_KEY) || "").trim().slice(0, 20);
    } catch {
        state.profileName = "";
    }
    updateSyncStatusUI();
}

function saveProfileName(val) {
    state.profileName = String(val || "").replace(/\s+/g, " ").trim().slice(0, 20);
    try {
        if (state.profileName) {
            localStorage.setItem(PROFILE_STORAGE_KEY, state.profileName);
        } else {
            localStorage.removeItem(PROFILE_STORAGE_KEY);
        }
    } catch {}
}

function clearLocalProfile(toastMsg = "") {
    saveProfileName("");
    state.hiddenVideos = [];
    state.favorites = [];
    state.customArtists = [];
    state.checklist = [];
    state.syncLastUpdatedAt = null;
    state.syncHasLegacy = false;
    state.syncStatus = state.syncConfigured ? "profile-needed" : "unconfigured";
    if (els.syncKeyInput) els.syncKeyInput.value = "";
    updateLibraryCounts();
    updateCategoryCounts();
    updateNowPlayingFavButton();
    updateSyncStatusUI();
    renderSyncModalUI();
    renderCatalog();
    if (toastMsg) showUndoToast(toastMsg, null);
}

function updateSyncStatusUI() {
    const label = state.profileName ? `👤 ${state.profileName}` : "👤 별명 설정";
    if (els.learnBackBtn) {
        els.learnBackBtn.addEventListener("click", returnToLearnHub);
    }
    if (els.learnBackDismissBtn) {
        els.learnBackDismissBtn.addEventListener("click", () => {
            state.returnToLearn = null;
            updateLearnBackBar();
        });
    }

    if (els.topbarProfileBtn) {
        els.topbarProfileBtn.textContent = label;
        els.topbarProfileBtn.classList.toggle("is-active", Boolean(state.profileName && state.syncStatus === "synced"));
    }
    if (!els.syncStatusBtn) return;
    els.syncStatusBtn.classList.remove("is-synced", "is-auth-needed", "is-pending");
    if (state.syncStatus === "synced" && state.profileName) {
        els.syncStatusBtn.textContent = `👤 ${state.profileName} · 동기화됨`;
        els.syncStatusBtn.classList.add("is-synced");
    } else if (state.syncStatus === "profile-needed") {
        els.syncStatusBtn.textContent = "👤 별명 설정 필요";
        els.syncStatusBtn.classList.add("is-auth-needed");
    } else if (state.syncStatus === "unconfigured") {
        els.syncStatusBtn.textContent = "☁️ 서버 미연결";
        els.syncStatusBtn.classList.add("is-pending");
    } else if (state.syncStatus === "error") {
        els.syncStatusBtn.textContent = "☁️ 재시도";
        els.syncStatusBtn.classList.add("is-auth-needed");
    } else {
        els.syncStatusBtn.textContent = "☁️ 연결 확인…";
    }
}

function renderSyncModalUI(extraError = "") {
    if (!els.syncModalStatus) return;
    els.syncModalStatus.classList.remove("ok", "warn");
    if (extraError) {
        els.syncModalStatus.textContent = extraError;
        els.syncModalStatus.classList.add("warn");
    } else if (state.syncStatus === "synced" && state.profileName) {
        const rel = state.syncLastUpdatedAt ? ` · 최근 ${formatRelativeTime(state.syncLastUpdatedAt)}` : "";
        els.syncModalStatus.textContent = `✅ '${state.profileName}' 보관함 연결됨${rel}`;
        els.syncModalStatus.classList.add("ok");
    } else if (state.syncStatus === "profile-needed") {
        els.syncModalStatus.textContent = pendingSyncAction
            ? `👤 '${pendingSyncAction.label}'을(를) 저장하려면 별명을 입력해 주세요.`
            : "👋 처음 오셨네요! 사용하실 별명을 입력하면 나만의 보관함이 생성됩니다.";
        els.syncModalStatus.classList.add("warn");
    } else if (state.syncStatus === "unconfigured") {
        els.syncModalStatus.textContent = "⚠️ 아직 서버 저장소(Upstash Redis)가 연결되지 않았습니다.";
    } else if (state.syncStatus === "error") {
        els.syncModalStatus.textContent = "⚠️ 서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.";
        els.syncModalStatus.classList.add("warn");
    } else {
        els.syncModalStatus.textContent = "서버 상태를 확인하는 중…";
    }

    const hasProfile = Boolean(state.profileName && state.syncConfigured);
    if (els.syncSetupGuide) els.syncSetupGuide.hidden = state.syncConfigured;
    if (els.profileCurrentCard) els.profileCurrentCard.hidden = !hasProfile;
    if (els.profileCurrentName) els.profileCurrentName.textContent = state.profileName || "";
    if (els.profileManageActions) els.profileManageActions.hidden = !hasProfile;
    if (els.syncKeyField) els.syncKeyField.hidden = !state.syncConfigured;
    if (els.syncKeyInput && document.activeElement !== els.syncKeyInput) {
        els.syncKeyInput.value = state.profileName || "";
    }
    if (els.legacyImportBox) {
        const showLegacy = hasProfile && state.syncHasLegacy;
        els.legacyImportBox.hidden = !showLegacy;
        if (showLegacy && els.legacyImportText) {
            const c = state.syncLegacyCounts || { hidden: 0, favorites: 0, custom: 0 };
            const parts = [];
            if (c.favorites) parts.push(`즐겨찾기 ${c.favorites}`);
            if (c.hidden) parts.push(`숨김 ${c.hidden}`);
            if (c.custom) parts.push(`음악가 ${c.custom}`);
            els.legacyImportText.textContent = `${parts.join(" · ")} 항목을 이 별명으로 옮길 수 있습니다.`;
        }
    }
    if (els.syncNowBtn) {
        els.syncNowBtn.hidden = !state.syncConfigured;
        els.syncNowBtn.textContent = pendingSyncAction
            ? "시작하고 저장"
            : (hasProfile ? "다른 별명으로 전환" : "시작하기");
    }
}

function openSyncModal(actionLabel = "") {
    if (!els.syncModal) return;
    if (!actionLabel) pendingSyncAction = null;
    renderSyncModalUI();
    els.syncModal.hidden = false;
    if (state.syncConfigured && !state.profileName && els.syncKeyInput) {
        setTimeout(() => els.syncKeyInput.focus(), 60);
    }
    if (state.syncStatus === "checking" || state.syncStatus === "unconfigured") {
        pullServerSync({ silent: true }).then(() => {
            renderSyncModalUI();
        });
    }
}

async function activateProfile(nickname) {
    try {
        const res = await fetch("/api/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "createOrLoad", nickname })
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            renderSyncModalUI(payload.error || "계정을 열지 못했습니다.");
            return false;
        }
        state.syncConfigured = Boolean(payload.configured);
        state.syncHasLegacy = Boolean(payload.hasLegacyData);
        state.syncLegacyCounts = payload.legacyCounts || { hidden: 0, favorites: 0, custom: 0 };
        saveProfileName(payload.profile?.nickname || nickname);
        applyServerSyncDoc(payload.data || {});
        state.syncStatus = "synced";
        updateSyncStatusUI();
        renderSyncModalUI();
        showUndoToast(
            payload.created
                ? `'${state.profileName}' 보관함을 새로 만들었습니다.`
                : `'${state.profileName}' 보관함을 불러왔습니다.`,
            null
        );
        return true;
    } catch {
        renderSyncModalUI("네트워크 오류로 계정을 열지 못했습니다.");
        return false;
    }
}

function applyServerSyncDoc(doc) {
    if (!doc || typeof doc !== "object") return;
    state.hiddenVideos = Array.isArray(doc.hiddenVideos) ? doc.hiddenVideos : [];
    state.favorites = Array.isArray(doc.favorites) ? doc.favorites : [];
    state.customArtists = Array.isArray(doc.customArtists) ? doc.customArtists : [];
    state.checklist = Array.isArray(doc.checklist) ? doc.checklist : [];
    state.syncLastUpdatedAt = doc.updatedAt || new Date().toISOString();

    const hiddenSet = getHiddenVideoIdSet();
    if (state.tracks.length > 0 && hiddenSet.size > 0) {
        const filtered = state.tracks.filter((t) => !hiddenSet.has(t.videoId));
        if (filtered.length !== state.tracks.length) {
            state.tracks = filtered;
            if (state.currentTrack) {
                state.currentIndex = state.tracks.findIndex((t) => t.videoId === state.currentTrack.videoId);
            }
            refreshSearchResultsHeader();
            renderTrackList();
        }
    }

    updateLibraryCounts();
    updateCategoryCounts();
    updateNowPlayingFavButton();
    updateTransportButtons();
    if (state.activeTab === "LATEST") renderLatestTrackList();
    if (state.activeTab === "FAVORITES" || ["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR"].includes(state.activeTab)) {
        renderCatalog();
    }
}

async function pullServerSync({ silent = true, promptIfNoProfile = false } = {}) {
    if (state.syncInFlight) return;
    state.syncInFlight = true;
    state.syncLastPullAt = Date.now();
    try {
        const url = state.profileName
            ? `/api/sync?profile=${encodeURIComponent(state.profileName)}`
            : "/api/sync";
        const res = await fetch(url, { method: "GET", cache: "no-store" });
        const payload = await res.json().catch(() => ({}));
        state.syncConfigured = Boolean(payload.configured);
        state.syncHasLegacy = Boolean(payload.hasLegacyData);
        state.syncLegacyCounts = payload.legacyCounts || { hidden: 0, favorites: 0, custom: 0 };

        if (!state.syncConfigured) {
            state.syncStatus = "unconfigured";
            updateSyncStatusUI();
            if (!silent) renderSyncModalUI();
            return;
        }

        if (!res.ok) {
            state.syncStatus = "error";
            updateSyncStatusUI();
            if (!silent) renderSyncModalUI(payload.error || "서버 동기화에 실패했습니다.");
            return;
        }

        if (!state.profileName) {
            state.syncStatus = "profile-needed";
            updateSyncStatusUI();
            if (!silent) renderSyncModalUI();
            if (promptIfNoProfile && els.syncModal && els.syncModal.hidden) {
                openSyncModal("");
            }
            return;
        }

        applyServerSyncDoc(payload.data || { hiddenVideos: [], favorites: [], customArtists: [] });
        state.syncStatus = "synced";
        updateSyncStatusUI();
        if (!silent) {
            renderSyncModalUI();
            showUndoToast(`'${state.profileName}' 보관함을 동기화했습니다.`, null);
        }
    } catch {
        state.syncStatus = "error";
        updateSyncStatusUI();
        if (!silent) renderSyncModalUI("네트워크 오류로 동기화하지 못했습니다.");
    } finally {
        state.syncInFlight = false;
    }
}

async function pushSyncPatch(patch, rollbackSnapshot = null) {
    if (!state.syncConfigured || !state.profileName || state.syncStatus === "profile-needed" || state.syncStatus === "unconfigured") {
        return;
    }
    try {
        const result = await postSyncPatch({ nickname: state.profileName, patch });
        if (result.ok) {
            applyServerSyncDoc(result.data);
            state.syncStatus = "synced";
            updateSyncStatusUI();
        } else {
            if (rollbackSnapshot) {
                restoreSyncPatchSnapshot(state, rollbackSnapshot);
                refreshAfterRollback();
            }
            showUndoToast(result.error, null);
        }
    } catch {
        if (rollbackSnapshot) {
            restoreSyncPatchSnapshot(state, rollbackSnapshot);
            refreshAfterRollback();
        }
        showUndoToast("⚠️ 네트워크 오류로 서버 저장이 취소되었습니다.", null);
    }
}

function refreshAfterRollback() {
    updateLibraryCounts();
    updateCategoryCounts();
    updateNowPlayingFavButton();
    renderTrackList();
    if (state.activeTab === "LATEST") renderLatestTrackList();
    if (state.activeTab === "FAVORITES") renderCatalog();
}

function recordHistory(track) {
    const entry = {
        videoId: track.videoId,
        source: track.source || "youtube",
        streamUrl: track.streamUrl || "",
        albumId: track.albumId || "",
        radioId: track.radioId || "",
        title: track.title,
        channelTitle: track.channelTitle || "",
        thumbnailUrl: track.thumbnailUrl || "",
        durationFormatted: track.durationFormatted || "",
        durationSeconds: track.durationSeconds || 0,
        viewCount: track.viewCount || 0,
        viewCountFormatted: track.viewCountFormatted || "",
        isVerifiedPro: Boolean(track.isVerifiedPro),
        proBadge: track.proBadge || "",
        playedAt: new Date().toISOString()
    };
    state.history = [entry, ...state.history.filter((h) => h.videoId !== track.videoId)].slice(0, MAX_HISTORY);
    writeStorageJson(HISTORY_KEY, state.history);
    updateLibraryCounts();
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

// readTimedCache / writeTimedCache moved to ./modules/utils.js

async function loadCatalog() {
    const res = await fetch("/api/catalog");
    if (!res.ok) return;
    const data = await res.json();
    state.catalog.COMPOSER = data.composers || [];
    state.catalog.SOLOIST = data.soloists || [];
    state.catalog.ORCHESTRA = data.orchestras || [];
    state.catalog.CONDUCTOR = data.conductors || [];
    state.apiConfigured = Boolean(data.apiConfigured);
    updateQuotaBadge();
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

// === 초성 추출 & 카탈로그 실시간 필터 ===
function getChoseong(str) {
    let result = "";
    for (const ch of String(str || "")) {
        const code = ch.charCodeAt(0);
        if (code >= 0xac00 && code <= 0xd7a3) {
            result += CHOSEONG[Math.floor((code - 0xac00) / 588)];
        } else {
            result += ch;
        }
    }
    return result;
}

function matchesCatalogFilter(item, query) {
    if (!query) return true;
    const q = query.toLowerCase().replace(/\s+/g, "");
    const haystack = [item.nameKo, item.nameEn, item.queryTerm, item.subtitle, item.signature]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .replace(/\s+/g, "");
    if (haystack.includes(q)) return true;
    // 초성 검색 (예: ㅂㅌㅂ -> 베토벤)
    const cho = getChoseong(item.nameKo).replace(/\s+/g, "");
    return cho.includes(q);
}

// === 나만의 음악가·오케스트라 추가 ===
function openAddArtistModal() {
    const defaultCat = ["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR"].includes(state.activeTab)
        ? state.activeTab
        : "COMPOSER";
    state.customModalCategory = defaultCat;
    document.querySelectorAll("#customCategoryPick .pick-chip").forEach((c) => {
        c.classList.toggle("active", c.dataset.cat === defaultCat);
    });
    els.addArtistForm.reset();
    els.addArtistModal.hidden = false;
    setTimeout(() => els.customNameKo.focus(), 80);
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.hidden = true;
}

function makeInitials(nameKo, queryTerm) {
    const clean = (queryTerm || nameKo || "MY").trim();
    const words = clean.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
        return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
}

function handleAddCustomArtist(e) {
    e.preventDefault();
    const nameKo = els.customNameKo.value.trim();
    const queryTerm = els.customQueryTerm.value.trim();
    const subtitle = els.customSubtitle.value.trim() || "내가 추가한 아티스트";
    if (!nameKo || !queryTerm) return;

    const category = state.customModalCategory;
    const item = {
        id: `custom-${Date.now()}`,
        category,
        nameKo,
        nameEn: queryTerm,
        queryTerm,
        subtitle,
        signature: `직접 추가 · 검색어 "${queryTerm}"`,
        initials: makeInitials(nameKo, queryTerm),
        accentColor: CUSTOM_COLORS[state.customArtists.length % CUSTOM_COLORS.length],
        suggestedWorks: [],
        isCustom: true
    };

    const commit = () => {
        const snap = createSyncPatchSnapshot(state);
        state.customArtists.unshift(item);
        pushSyncPatch({ customArtists: [item] }, snap);
        updateCategoryCounts();

        // 해당 탭으로 이동해 바로 선택 & 검색!
        state.activeTab = category;
        state.lastBrowseTab = category;
        document.querySelectorAll(".tab-btn").forEach((b) => {
            b.classList.toggle("active", b.dataset.tab === category);
        });
        state.selected[category.toLowerCase()] = item;
        state.catalogFilter = "";
        els.catalogFilterInput.value = "";
        els.catalogFilterClear.hidden = true;
        renderSelectedChips();
        renderCatalog();
        fetchTracks(false);
        if (isMobileViewport()) setMobileView("tracks");
    };
    closeModal("addArtistModal");
    ensureSyncAuthOrPrompt("나만의 음악가 추가", commit);
}

function deleteCustomArtist(id) {
    ensureSyncAuthOrPrompt("나만의 음악가 삭제", () => {
        const snap = createSyncPatchSnapshot(state);
        state.customArtists = state.customArtists.filter((a) => a.id !== id);
        pushSyncPatch({ removedCustomIds: [id] }, snap);
        for (const key of ["composer", "soloist", "orchestra", "conductor"]) {
            if (state.selected[key] && state.selected[key].id === id) {
                state.selected[key] = null;
            }
        }
        updateCategoryCounts();
        renderSelectedChips();
        renderCatalog();
    });
}

function updateMobileFilterSummary() {
    if (!els.mobileFilterSummary) return;
    const isDefault = state.proFilter === "pro" && state.order === "viewCount" && state.duration === "any";
    if (isDefault) {
        els.mobileFilterSummary.textContent = "⚙ 세부 옵션";
        return;
    }
    const pro = state.proFilter === "strict" ? "공식만" : (state.proFilter === "all" ? "전체" : "전문");
    const ord = state.order === "date" ? "최신순" : (state.order === "relevance" ? "관련도" : "인기순");
    const dur = state.duration === "long" ? " · 20분+" : (state.duration === "medium" ? " · 4~20분" : (state.duration === "short" ? " · 4분↓" : ""));
    els.mobileFilterSummary.textContent = `⚙ ${pro} · ${ord}${dur}`;
}

// === 오늘의 클래식 배너 (탄생일 / 한국어 위키백과 1일 1선, 닫기 + KST 자정 초기화) ===
const DAILY_WIKI_CACHE_PREFIX = "clair_daily_wiki_v2:";
const DAILY_DISMISSED_DATE_KEY = "clair_daily_dismissed_date_v1";
let lastDailyCheckedDate = "";

function getKstDateKey() {
    const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
    const y = kst.getUTCFullYear();
    const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
    const d = String(kst.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function bindDailyBannerTarget(targetGroup) {
    const goArchive = () => {
        setSource("archive");
        showFeaturedArchiveAlbums(targetGroup || "베토벤");
    };
    if (els.dailyBannerCta) {
        els.dailyBannerCta.onclick = (e) => {
            e.stopPropagation();
            goArchive();
        };
    }
    if (els.dailyBannerClose) {
        els.dailyBannerClose.onclick = (e) => {
            e.stopPropagation();
            try {
                localStorage.setItem(DAILY_DISMISSED_DATE_KEY, getKstDateKey());
            } catch { /* ignore storage errors */ }
            els.dailyBanner.hidden = true;
        };
    }
    els.dailyBanner.onclick = (e) => {
        if (e.target.closest("a, button")) return;
        goArchive();
    };
}

function applyDailyWikiData(data) {
    if (!data || !data.summary) return false;
    els.dailyBannerBadge.textContent = "오늘의 클래식";
    els.dailyBannerText.textContent = data.label
        ? `${data.label} — ${data.summary}`
        : data.summary;
    if (els.dailyBannerSource && data.sourceUrl) {
        els.dailyBannerSource.href = data.sourceUrl;
        els.dailyBannerSource.textContent = "위키백과 ↗";
        els.dailyBannerSource.hidden = false;
    }
    bindDailyBannerTarget(data.group);
    els.dailyBanner.hidden = false;
    return true;
}

async function renderDailyBanner() {
    const dateKey = getKstDateKey();
    lastDailyCheckedDate = dateKey;
    try {
        if (localStorage.getItem(DAILY_DISMISSED_DATE_KEY) === dateKey) {
            els.dailyBanner.hidden = true;
            return;
        }
    } catch { /* ignore storage errors */ }

    const mmdd = dateKey.slice(5);
    const bday = COMPOSER_BIRTHDAYS.find((b) => b.mmdd === mmdd);

    if (bday) {
        els.dailyBannerBadge.textContent = "🎂 탄생 기념일";
        els.dailyBannerText.textContent = bday.msg;
        if (els.dailyBannerSource) els.dailyBannerSource.hidden = true;
        bindDailyBannerTarget(bday.group);
        els.dailyBanner.hidden = false;
        return;
    }

    const cacheKey = `${DAILY_WIKI_CACHE_PREFIX}${dateKey}`;
    try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
            const parsed = JSON.parse(cached);
            if (applyDailyWikiData(parsed)) return;
        }
    } catch { /* ignore storage errors */ }

    try {
        const res = await fetch(`/api/daily?date=${encodeURIComponent(dateKey)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (applyDailyWikiData(data)) {
            try {
                // Remove stale previous-day entries cleanly
                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith(DAILY_WIKI_CACHE_PREFIX) && k !== cacheKey) {
                        localStorage.removeItem(k);
                    }
                }
                localStorage.setItem(cacheKey, JSON.stringify(data));
            } catch { /* ignore quota errors */ }
        }
    } catch {
        // Keep banner hidden if external Wikipedia fetch fails — never show fake quotes
        els.dailyBanner.hidden = true;
    }
}

// === 시간대별 자동 추천 명반 ===
function playRadioById(radioId) {
    const idx = RADIO_STATIONS.findIndex((r) => r.id === radioId);
    if (idx < 0) return;
    const radioTracks = RADIO_STATIONS.map((r) => ({
        videoId: `radio:${r.id}`,
        radioId: r.id,
        source: "radio",
        title: r.name,
        channelTitle: r.country,
        thumbnailUrl: "",
        durationFormatted: "LIVE",
        viewCountFormatted: "무료·광고 없음",
        streamUrl: r.streamUrl
    }));
    syncSourceSelection("radio");
    state.tracks = radioTracks;
    playTrack(radioTracks[idx], idx);
}

function renderRadioMoodBar() {
    if (!els.radioMoodBar) return;
    els.radioMoodBar.innerHTML = `<span class="mood-quick-label">🎧 상황별 즉시 듣기</span>`;
    MOOD_CURATIONS.forEach((mood) => {
        const stId = mood.radioIds[0];
        const st = RADIO_STATIONS.find((r) => r.id === stId);
        if (!st) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mood-quick-chip";
        btn.title = `${st.name} 바로 재생`;
        btn.textContent = `${mood.icon} ${mood.label}`;
        btn.addEventListener("click", () => playRadioById(st.id));
        els.radioMoodBar.appendChild(btn);
    });
}

function renderTimeRecommendation() {
    const mood = MOOD_CURATIONS.find((m) => m.id === state.activeMoodId) || MOOD_CURATIONS[0];
    const albums = mood.albumIds
        .map((id) => FEATURED_ARCHIVE_ALBUMS.find((a) => a.identifier === id))
        .filter(Boolean);
    const radios = mood.radioIds
        .map((id) => RADIO_STATIONS.find((r) => r.id === id))
        .filter(Boolean);

    els.timeRecBar.hidden = false;
    els.timeRecBar.innerHTML = `
        <div class="mood-tabs-row" role="tablist" aria-label="기분·상황별 큐레이션"></div>
        <div class="time-rec-head">
            <span class="time-rec-title">${mood.icon} ${escapeHtml(mood.label)} 추천</span>
            <span class="time-rec-desc">${escapeHtml(mood.desc)} · 할당량 0</span>
        </div>
        <div class="time-rec-chips"></div>
    `;

    const tabRow = els.timeRecBar.querySelector(".mood-tabs-row");
    MOOD_CURATIONS.forEach((m) => {
        const t = document.createElement("button");
        t.type = "button";
        t.role = "tab";
        t.className = `mood-tab-btn${m.id === mood.id ? " active" : ""}`;
        t.setAttribute("aria-selected", String(m.id === mood.id));
        t.textContent = `${m.icon} ${m.label}`;
        t.addEventListener("click", () => {
            state.activeMoodId = m.id;
            renderTimeRecommendation();
        });
        tabRow.appendChild(t);
    });

    const chipRow = els.timeRecBar.querySelector(".time-rec-chips");
    radios.slice(0, 2).forEach((st) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "time-rec-chip is-radio";
        chip.textContent = `📻 ${st.name}`;
        chip.addEventListener("click", () => playRadioById(st.id));
        chipRow.appendChild(chip);
    });
    albums.forEach((album) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "time-rec-chip";
        chip.textContent = `${album.group} · ${album.title}`;
        chip.addEventListener("click", () => fetchArchiveTracks(album));
        chipRow.appendChild(chip);
    });
}

// === 🎲 오늘의 랜덤 명반 (할당량 0!) ===
async function playRandomMasterpiece() {
    if (FEATURED_ARCHIVE_ALBUMS.length === 0) return;
    // 전체 엄선 명반 중 1장 랜덤 선택 (연속 중복 방지)
    const pool = FEATURED_ARCHIVE_ALBUMS.filter(
        (a) => a.identifier !== state.currentTrack?.albumId
    );
    const chosen = pool[Math.floor(Math.random() * pool.length)] || FEATURED_ARCHIVE_ALBUMS[0];

    els.randomPickBtn.textContent = "🎲 선곡 중…";
    els.randomPickBtn.disabled = true;
    try {
        setSource("archive");
        await fetchArchiveTracks(chosen);
        if (state.archiveTracks.length > 0) {
            const pickIdx = Math.floor(Math.random() * Math.min(state.archiveTracks.length, 4));
            state.tracks = [...state.archiveTracks];
            updateMobileBadges();
            playTrack(state.archiveTracks[pickIdx], pickIdx);
        }
    } finally {
        els.randomPickBtn.textContent = "🎲 랜덤";
        els.randomPickBtn.disabled = false;
    }
}

// === 🌙 부드러운 취침 타이머 (Fade-out) ===
function setSleepTimer(mode) {
    clearSleepTimer();
    state.sleepTimerMode = mode;
    if (mode === "end") {
        els.sleepTimerBtn.textContent = "🌙 곡 끝나면 정지";
        els.sleepTimerBtn.classList.add("active");
        updateSleepModalSelection();
        return;
    }

    state.sleepEndsAt = Date.now() + mode * 60 * 1000;
    els.sleepTimerBtn.classList.add("active");
    updateSleepModalSelection();
    tickSleepTimer();
    state.sleepTickTimer = setInterval(tickSleepTimer, 1000);
}

function tickSleepTimer() {
    if (typeof state.sleepTimerMode !== "number") return;
    const remMs = state.sleepEndsAt - Date.now();
    if (remMs <= 0) {
        triggerSleepFadeOut();
        return;
    }
    const totalSec = Math.ceil(remMs / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = String(totalSec % 60).padStart(2, "0");
    els.sleepTimerBtn.textContent = `🌙 ${min}:${sec}`;
}

function triggerSleepFadeOut() {
    if (state.sleepTickTimer) {
        clearInterval(state.sleepTickTimer);
        state.sleepTickTimer = null;
    }
    if (state.sleepFadeTimer) return;

    // 5초 동안 부드럽게 볼륨을 줄인 뒤 정지
    let step = 0;
    const steps = 10;
    const startAudioVol = els.directAudio.volume ?? 1;
    let startYtVol = 100;
    if (state.ytReady && state.ytPlayer?.getVolume) {
        try { startYtVol = state.ytPlayer.getVolume(); } catch {}
    }

    state.sleepFadeTimer = setInterval(() => {
        step++;
        const ratio = Math.max(0, 1 - step / steps);
        if (state.audioMode === "radio" || state.audioMode === "archive") {
            if (!hasNativeAudio()) {
                els.directAudio.volume = startAudioVol * ratio;
            }
        } else if (state.ytReady && state.ytPlayer?.setVolume) {
            try { state.ytPlayer.setVolume(Math.round(startYtVol * ratio)); } catch {}
        }

        if (step >= steps) {
            clearInterval(state.sleepFadeTimer);
            state.sleepFadeTimer = null;
            stopEverythingForSleep();
            // 볼륨 원복 (다음 재생 때 정상 음량!)
            els.directAudio.volume = startAudioVol || 1;
            if (state.ytReady && state.ytPlayer?.setVolume) {
                try { state.ytPlayer.setVolume(startYtVol || 100); } catch {}
            }
            clearSleepTimer();
        }
    }, 500);
}

function stopEverythingForSleep() {
    if (state.audioMode === "radio" || state.audioMode === "archive") {
        if (hasNativeAudio()) {
            try { window.ClairNativeAudio.stop(); } catch {}
        } else {
            try { els.directAudio.pause(); } catch {}
        }
    } else if (state.ytReady && state.ytPlayer?.pauseVideo) {
        try { state.ytPlayer.pauseVideo(); } catch {}
    }
    state.isPlaying = false;
    updatePlayPauseButtons();
}

function handleSleepOnTrackEnd() {
    if (state.sleepTimerMode === "end") {
        stopEverythingForSleep();
        clearSleepTimer();
        return true;
    }
    return false;
}

function clearSleepTimer() {
    if (state.sleepTickTimer) {
        clearInterval(state.sleepTickTimer);
        state.sleepTickTimer = null;
    }
    if (state.sleepFadeTimer) {
        clearInterval(state.sleepFadeTimer);
        state.sleepFadeTimer = null;
    }
    state.sleepTimerMode = null;
    state.sleepEndsAt = 0;
    els.sleepTimerBtn.textContent = "🌙 타이머";
    els.sleepTimerBtn.classList.remove("active");
    updateSleepModalSelection();
}

function updateSleepModalSelection() {
    document.querySelectorAll("[data-sleep-min]").forEach((btn) => {
        const val = btn.dataset.sleepMin;
        const active = (val === "end" && state.sleepTimerMode === "end")
            || (val !== "end" && Number(val) === state.sleepTimerMode);
        btn.classList.toggle("active", active);
    });
}

let latestRequestSeq = 0;

// === 공식 채널 최신 명연주 ===
async function fetchLatestFeed(refresh) {
    const seq = ++latestRequestSeq;
    const cacheKey = `${LATEST_CACHE_PREFIX}${state.latestChannel}`;
    els.latestError.hidden = true;
    els.latestLoading.hidden = false;
    els.latestTrackList.innerHTML = "";

    if (!refresh) {
        const hit = readTimedCache(cacheKey, LATEST_TTL_MS);
        if (hit) {
            if (seq !== latestRequestSeq) return;
            state.latestTracks = hit.tracks || [];
            renderLatestTrackList();
            els.latestLoading.hidden = true;
            return;
        }
    }

    try {
        const params = new URLSearchParams({ channel: state.latestChannel });
        if (refresh) params.set("refresh", "true");
        const res = await fetch(`/api/latest?${params.toString()}`);
        const data = await res.json();
        if (seq !== latestRequestSeq) return;
        if (!res.ok) {
            throw new Error(data.error || "최신 명연주를 불러오지 못했습니다.");
        }
        writeTimedCache(cacheKey, data);
        state.latestTracks = data.tracks || [];
        renderLatestTrackList();
    } catch (err) {
        if (seq !== latestRequestSeq) return;
        els.latestError.hidden = false;
        els.latestError.textContent = err.message;
    } finally {
        if (seq === latestRequestSeq) {
            els.latestLoading.hidden = true;
        }
    }
}

function renderLatestTrackList() {
    els.latestTrackList.innerHTML = "";
    const hiddenSet = getHiddenVideoIdSet();
    const visibleTracks = state.latestTracks.filter((t) => !hiddenSet.has(t.videoId));
    const hiddenCount = state.latestTracks.length - visibleTracks.length;
    if (visibleTracks.length === 0) {
        els.latestTrackList.innerHTML = `<div class="empty-state" style="margin:12px;"><p>표시할 최신 명연주가 없습니다.</p><span>${hiddenCount > 0 ? "숨긴 영상은 보관함 → 숨김 탭에서 복원할 수 있습니다." : "잠시 후 다시 시도하거나 다른 공식 채널을 선택해 보세요."}</span></div>`;
        return;
    }
    const favSet = new Set(state.favorites.map((f) => f.videoId));
    visibleTracks.forEach((track, idx) => {
        const row = createTrackRow(track, favSet.has(track.videoId), () => {
            state.playQueue = [...visibleTracks];
            playTrack(track, idx);
        });
        els.latestTrackList.appendChild(row);
    });
}

// === Presets & Selection ===
function applyPreset(preset) {
    state.selected = {
        composer: findCatalogItem("COMPOSER", preset.composer),
        soloist: findCatalogItem("SOLOIST", preset.soloist),
        orchestra: findCatalogItem("ORCHESTRA", preset.orchestra),
        conductor: findCatalogItem("CONDUCTOR", preset.conductor)
    };
    state.keyword = preset.q || "";
    els.keywordInput.value = state.keyword;
    state.mobileCatalogExpanded = false;
    if (state.activeSource !== "youtube") {
        setSource("youtube");
    }
    renderSelectedChips();
    renderCatalog();
    renderSuggestedWorks();
    fetchTracks(false);
    if (isMobileViewport()) setMobileView("tracks");
}

function renderCatalog() {
    document.body.dataset.tab = String(state.activeTab || "").toLowerCase();
    els.catalogGrid.innerHTML = "";
    const isLatest = state.activeTab === "LATEST";
    const isFavorites = state.activeTab === "FAVORITES";
    const isLearn = state.activeTab === "LEARN";
    const isRadio = state.activeTab === "RADIO";
    const isArchive = state.activeTab === "ARCHIVE";

    els.catalogToolbar.hidden = isLatest || isFavorites || isLearn || isRadio || isArchive;
    els.latestChannelBar.hidden = !isLatest;
    els.latestFeedInline.hidden = !isLatest;
    els.librarySubTabs.hidden = !isFavorites;
    els.radioSection.hidden = !isRadio;
    els.archiveSection.hidden = !isArchive;
    els.catalogGrid.hidden = isLatest || isRadio || isArchive;

    if (isLatest || isRadio || isArchive) {
        els.suggestedWorksBar.hidden = true;
        els.favoritesEmpty.hidden = true;
        updateLearnBackBar();
        updateMobileYouTubeCompact();
        if (isRadio) renderRadioGrid();
        return;
    }

    els.catalogGrid.classList.toggle("is-checklist", isLearn);
    if (isLearn) {
        els.suggestedWorksBar.hidden = true;
        els.favoritesEmpty.hidden = true;
        updateLearnBackBar();
        updateMobileYouTubeCompact();
        renderLearnHub(els.catalogGrid, state, {
            onChangeLearnTab: (tabId) => {
                state.learnTab = tabId;
                renderCatalog();
            },
            onSelectOrchSection: (secId) => {
                state.selectedOrchSectionId = secId;
                renderCatalog();
            },
            onOpenGlossaryTerm: (term) => {
                state.glossaryCategory = "전체";
                if (els.glossarySearchInput) els.glossarySearchInput.value = term;
                openGlossaryModal();
            },
            onOpenGlossaryModal: () => {
                state.glossaryCategory = "전체";
                if (els.glossarySearchInput) els.glossarySearchInput.value = "";
                openGlossaryModal();
            },
            onPlayArchive: (archiveId) => {
                const album = FEATURED_ARCHIVE_ALBUMS.find((a) => a.identifier === archiveId);
                if (!album) return;
                rememberReturnToLearn();
                setSource("archive");
                updateLearnBackBar();
                fetchArchiveTracks(album);
            },
            onPlaySearch: ({ composer, q }) => {
                rememberReturnToLearn();
                playChecklistItem({ composer: composer || "", q: q || "", title: q || "" });
                updateLearnBackBar();
            },
            renderChecklist: (target) => renderStudyChecklist(target)
        });
        return;
    }

    if (isFavorites) {
        els.suggestedWorksBar.hidden = true;
        const isHistory = state.libraryTab === "history";
        const isHidden = state.libraryTab === "hidden";
        els.clearHistoryBtn.hidden = !isHistory || state.history.length === 0;
        els.clearHiddenBtn.hidden = !isHidden || state.hiddenVideos.length === 0;
        updateLearnBackBar();
        updateMobileYouTubeCompact();

        if (isHidden) {
            if (state.hiddenVideos.length === 0) {
                els.favoritesEmpty.hidden = false;
                els.favoritesEmptyTitle.textContent = "숨긴 YouTube 영상이 없습니다.";
                els.favoritesEmptyDesc.textContent = "영상을 보거나 목록에서 '🚫 숨기기' 버튼을 누르면 다음부터 검색·목록에 나오지 않습니다.";
                return;
            }
            els.favoritesEmpty.hidden = true;
            state.hiddenVideos.forEach((item) => {
                const card = document.createElement("div");
                card.className = "artist-card hidden-video-card";
                const timeLabel = item.hiddenAt ? formatRelativeTime(item.hiddenAt) : "";
                card.innerHTML = `
                    <div class="card-head">
                        <div class="thumb-wrap" style="width:82px;">
                            <img src="${escapeAttr(item.thumbnailUrl)}" alt="" loading="lazy">
                            ${item.durationFormatted ? `<span class="duration-pill">${escapeHtml(item.durationFormatted)}</span>` : ""}
                        </div>
                        <div style="min-width:0; flex:1;">
                            <div class="artist-name-ko" style="font-size:13.5px; white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(item.title)}</div>
                            <div class="artist-sub" style="margin-top:3px;">${escapeHtml(item.channelTitle || "YouTube")}</div>
                        </div>
                    </div>
                    <div class="hidden-card-foot">
                        <span class="artist-sig" style="margin:0;">${timeLabel ? `숨긴 시점: ${timeLabel}` : "숨김 처리됨"}</span>
                        <button type="button" class="btn-restore-hidden">복원</button>
                    </div>
                `;
                card.querySelector(".btn-restore-hidden").addEventListener("click", () => {
                    unhideYouTubeVideo(item.videoId);
                });
                els.catalogGrid.appendChild(card);
            });
            return;
        }

        const list = isHistory ? state.history : state.favorites;

        if (list.length === 0) {
            els.favoritesEmpty.hidden = false;
            els.favoritesEmptyTitle.textContent = isHistory
                ? "최근 들은 곡이 아직 없습니다."
                : "아직 저장한 연주가 없습니다.";
            els.favoritesEmptyDesc.textContent = isHistory
                ? "연주를 재생하면 이곳에 최대 30곡까지 자동으로 기록됩니다."
                : "마음에 드는 영상 옆의 하트 버튼을 눌러 나만의 클래식 보관함을 만들어 보세요.";
            return;
        }

        els.favoritesEmpty.hidden = true;
        list.forEach((item) => {
            const card = document.createElement("div");
            card.className = "artist-card lib-item-card";
            card.setAttribute("role", "button");
            card.tabIndex = 0;
            const timeLabel = isHistory && item.playedAt ? formatRelativeTime(item.playedAt) : "";
            const srcPill = sourceMiniPillHtml(item.source || "youtube");
            const footMeta = [escapeHtml(item.viewCountFormatted || ""), timeLabel ? `최근 재생: ${timeLabel}` : "눌러서 바로 재생"].filter(Boolean).join(" · ");
            card.innerHTML = `
                <div class="card-head">
                    <div class="thumb-wrap" style="width:82px;">
                        <img src="${escapeAttr(item.thumbnailUrl)}" alt="">
                        ${item.durationFormatted ? `<span class="duration-pill">${escapeHtml(item.durationFormatted)}</span>` : ""}
                    </div>
                    <div style="min-width:0; flex:1;">
                        <div class="artist-name-ko" style="font-size:13.5px; white-space:normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${escapeHtml(item.title)}</div>
                        <div class="artist-sub" style="margin-top:3px;">${srcPill} ${escapeHtml(item.channelTitle)}</div>
                    </div>
                </div>
                <div class="lib-card-foot">
                    <span class="artist-sig" style="margin:0; padding-left:0;">${footMeta}</span>
                    <button type="button" class="btn-lib-delete" aria-label="${escapeAttr(item.title)} 삭제">삭제</button>
                </div>
            `;
            const openItem = () => {
                const targetSource = item.source === "radio" || item.source === "archive" ? item.source : "youtube";
                syncSourceSelection(targetSource);
                playTrack(item, -1);
            };
            card.addEventListener("click", openItem);
            card.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openItem();
                }
            });
            card.querySelector(".btn-lib-delete").addEventListener("click", (e) => {
                e.stopPropagation();
                if (isHistory) {
                    state.history = state.history.filter((h) => h.videoId !== item.videoId);
                    writeStorageJson(HISTORY_KEY, state.history);
                    updateLibraryCounts();
                    renderCatalog();
                } else {
                    toggleFavorite(item);
                }
            });
            els.catalogGrid.appendChild(card);
        });
        return;
    }

    els.favoritesEmpty.hidden = true;
    const key = state.activeTab.toLowerCase();
    const selectedItem = state.selected[key];
    const allItems = getCategoryItems(state.activeTab);
    const items = allItems.filter((item) => matchesCatalogFilter(item, state.catalogFilter));

    if (items.length === 0) {
        els.favoritesEmpty.hidden = false;
        els.favoritesEmptyTitle.textContent = "찾는 음악가·단체가 없습니다.";
        els.favoritesEmptyDesc.textContent = `위 "+ 추가" 버튼으로 "${state.catalogFilter}"을(를) 직접 등록해 바로 들어보세요.`;
        return;
    }

    items.forEach((item) => {
        const isSelected = selectedItem && selectedItem.id === item.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `artist-card${isSelected ? " selected" : ""}`;
        card.innerHTML = `
            ${item.isCustom ? `<span class="card-delete-btn" role="button" tabindex="0" title="삭제" aria-label="삭제">×</span>` : ""}
            <div class="card-head">
                <div class="monogram" style="background: linear-gradient(135deg, ${escapeAttr(item.accentColor)}, #2a241f);">
                    ${escapeHtml(item.initials)}
                </div>
                <div style="min-width:0; flex:1;">
                    <div class="artist-name-ko">${escapeHtml(item.nameKo)}${item.isCustom ? `<span class="my-badge">MY</span>` : ""}</div>
                    <div class="artist-name-en">${escapeHtml(item.nameEn)}</div>
                </div>
            </div>
            <div class="artist-sub">${escapeHtml(item.subtitle)}</div>
            <div class="artist-sig">${escapeHtml(item.signature)}</div>
        `;
        if (item.isCustom) {
            const delBtn = card.querySelector(".card-delete-btn");
            delBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                deleteCustomArtist(item.id);
            });
        }
        card.addEventListener("click", () => toggleSelection(key, item));
        els.catalogGrid.appendChild(card);
    });

    renderSuggestedWorks();
    updateMobileYouTubeCompact();
}

function renderSuggestedWorks() {
    const activeItem =
        state.selected[state.activeTab.toLowerCase()] ||
        state.selected.composer ||
        state.selected.soloist;

    if (
        !activeItem ||
        !activeItem.suggestedWorks ||
        activeItem.suggestedWorks.length === 0 ||
        state.activeTab === "FAVORITES" ||
        state.activeTab === "LATEST"
    ) {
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
            if (isMobileViewport()) setMobileView("tracks");
        });
        els.suggestedWorksBar.appendChild(chip);
    });
}

function updateComboModeButton() {
    if (!els.comboModeBtn) return;
    els.comboModeBtn.textContent = state.comboMode ? "✓ 조합 모드 ON" : "＋ 조합 모드";
    els.comboModeBtn.classList.toggle("active", state.comboMode);
    els.comboModeBtn.setAttribute("aria-pressed", String(state.comboMode));
}

function getComboSummaryText() {
    const names = [
        state.selected.composer?.nameKo,
        state.selected.soloist?.nameKo,
        state.selected.orchestra?.nameKo,
        state.selected.conductor?.nameKo,
        state.keyword ? `"${state.keyword}"` : ""
    ].filter(Boolean);
    return names.join(" × ");
}

function updateApplyComboButton() {
    const summary = getComboSummaryText();
    const hasAny = Boolean(summary);
    const count = [
        state.selected.composer,
        state.selected.soloist,
        state.selected.orchestra,
        state.selected.conductor,
        state.keyword
    ].filter(Boolean).length;

    const showApply = Boolean(hasAny && (state.comboMode || state.pendingSearch));
    els.applyComboBtn.hidden = !showApply;
    if (showApply) {
        els.applyComboBtn.textContent = state.pendingSearch
            ? `🔍 이 조합 검색 (${count})`
            : `🔍 다시 검색 (${count})`;
        els.applyComboBtn.classList.toggle("is-pending", state.pendingSearch);
    }

    if (els.floatingComboBar) {
        const showFloating = Boolean(state.pendingSearch && hasAny && state.activeSource === "youtube");
        els.floatingComboBar.hidden = !showFloating;
        document.body.classList.toggle("has-floating-combo", showFloating);
        if (showFloating && els.floatingComboSummary) {
            els.floatingComboSummary.textContent = summary;
        }
    }
}

function buildCurrentSearchParams(refresh) {
    const params = new URLSearchParams();
    const extraTerms = [];

    for (const key of ["composer", "soloist", "orchestra", "conductor"]) {
        const item = state.selected[key];
        if (!item) continue;
        if (item.isCustom) {
            extraTerms.push(item.queryTerm);
        } else {
            params.set(key, item.id);
        }
    }
    if (extraTerms.length > 0) params.set("extra", extraTerms.join(" "));
    if (state.keyword) params.set("q", state.keyword);
    params.set("order", state.order);
    params.set("duration", state.duration);
    params.set("filter", state.proFilter);
    params.set("v", "4");
    if (refresh) params.set("refresh", "true");

    const cacheKey = `${CACHE_PREFIX}${params.get("composer") || ""}|${params.get("soloist") || ""}|${params.get("orchestra") || ""}|${params.get("conductor") || ""}|${(params.get("extra") || "").toLowerCase()}|${(params.get("q") || "").toLowerCase()}|${state.order}|${state.duration}|${state.proFilter}`;
    return { params, queryString: params.toString(), cacheKey };
}

function requestTracksOrPrompt(refresh, isInitial) {
    const hasSelection = Object.values(state.selected).some(Boolean) || Boolean(state.keyword.trim());
    if (!hasSelection) {
        state.pendingSearch = false;
        updateApplyComboButton();
        els.resultsTitle.textContent = "음악가를 누르면 바로 검색됩니다";
        els.resultsQuery.textContent = "작곡가·연주자·오케스트라·지휘자를 선택하거나 검색창에 곡명을 입력하세요.";
        return;
    }
    const { cacheKey } = buildCurrentSearchParams(false);
    const localHit = readTimedCache(cacheKey, CACHE_TTL_MS);
    if (localHit) {
        state.pendingSearch = false;
        updateApplyComboButton();
        applyTrackResults(localHit, true);
        return;
    }

    if (!state.comboMode && !isInitial) {
        fetchTracks(refresh);
        return;
    }

    state.pendingSearch = true;
    updateApplyComboButton();
    if (getComboSummaryText()) {
        els.resultsTitle.textContent = "조합 선택 중";
        els.resultsQuery.textContent = "원하는 음악가를 더 고른 뒤 '🔍 이 조합 검색' 버튼을 눌러 주세요.";
    }
}

function toggleSelection(key, item) {
    if (!state.comboMode) {
        // 기본 간편 모드: 클릭 즉시 1명 선택 & 바로 검색!
        if (state.selected[key] && state.selected[key].id === item.id) {
            state.selected[key] = null;
            renderSelectedChips();
            renderCatalog();
            requestTracksOrPrompt(false, false);
            return;
        }
        state.selected = { composer: null, soloist: null, orchestra: null, conductor: null };
        state.selected[key] = item;
        state.keyword = "";
        els.keywordInput.value = "";
        state.mobileCatalogExpanded = false;
        renderSelectedChips();
        renderCatalog();
        fetchTracks(false);
        if (isMobileViewport()) setMobileView("tracks");
        return;
    }

    // 조합 모드 ON: 여러 카테고리를 묶어 선택한 뒤 한 번에 검색
    if (state.selected[key] && state.selected[key].id === item.id) {
        state.selected[key] = null;
    } else {
        state.selected[key] = item;
    }
    renderSelectedChips();
    renderCatalog();
    requestTracksOrPrompt(false, false);
}

function renderSelectedChips() {
    const slotDefs = [
        ["composer", "COMPOSER", "작곡가"],
        ["soloist", "SOLOIST", "연주자"],
        ["orchestra", "ORCHESTRA", "오케스트라"],
        ["conductor", "CONDUCTOR", "지휘자"]
    ];
    const hasAnySelected = slotDefs.some(([k]) => Boolean(state.selected[k]));
    const hasKeyword = Boolean(state.keyword);
    els.clearAllBtn.hidden = !hasAnySelected && !hasKeyword;

    els.selectedChips.innerHTML = "";

    if (!state.comboMode && !hasAnySelected && !hasKeyword) {
        const hint = document.createElement("span");
        hint.className = "simple-search-hint";
        hint.textContent = "작곡가·연주자를 누르면 바로 검색됩니다";
        els.selectedChips.appendChild(hint);
        updateApplyComboButton();
        return;
    }

    slotDefs.forEach(([key, tabName, label]) => {
        const item = state.selected[key];
        if (item) {
            const chip = document.createElement("span");
            chip.className = "combo-slot filled";
            chip.innerHTML = `<span class="slot-cat">${label}</span><strong>${escapeHtml(item.nameKo)}</strong><button type="button" aria-label="${label} 해제">×</button>`;
            chip.querySelector("button").addEventListener("click", (e) => {
                e.stopPropagation();
                state.selected[key] = null;
                renderSelectedChips();
                renderCatalog();
                requestTracksOrPrompt(false, false);
            });
            chip.addEventListener("click", () => {
                document.querySelector(`.tab-btn[data-tab="${tabName}"]`)?.click();
            });
            els.selectedChips.appendChild(chip);
        } else if (state.comboMode) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "combo-slot empty";
            btn.innerHTML = `<span>+ ${label}</span>`;
            btn.addEventListener("click", () => {
                document.querySelector(`.tab-btn[data-tab="${tabName}"]`)?.click();
            });
            els.selectedChips.appendChild(btn);
        }
    });

    if (hasKeyword) {
        const chip = document.createElement("span");
        chip.className = "combo-slot filled keyword";
        chip.innerHTML = `<span class="slot-cat">곡명</span><strong>${escapeHtml(state.keyword)}</strong><button type="button" aria-label="키워드 해제">×</button>`;
        chip.querySelector("button").addEventListener("click", () => {
            state.keyword = "";
            els.keywordInput.value = "";
            renderSelectedChips();
            requestTracksOrPrompt(false, false);
        });
        els.selectedChips.appendChild(chip);
    }
    updateApplyComboButton();
}

let tracksRequestSeq = 0;

async function fetchTracks(refresh) {
    const seq = ++tracksRequestSeq;
    const { queryString, cacheKey } = buildCurrentSearchParams(refresh);

    state.pendingSearch = false;
    updateApplyComboButton();
    els.errorBanner.hidden = true;
    els.loadingList.hidden = false;
    els.trackList.innerHTML = "";
    els.cacheBadge.hidden = true;

    if (!refresh) {
        const localHit = readTimedCache(cacheKey, CACHE_TTL_MS);
        if (localHit) {
            if (seq !== tracksRequestSeq) return;
            applyTrackResults(localHit, true);
            els.loadingList.hidden = true;
            return;
        }
    }

    try {
        const res = await fetch(`/api/tracks?${queryString}`);
        const data = await res.json();
        if (seq !== tracksRequestSeq) return;
        if (!res.ok) {
            throw new Error(data.error || "연주 목록을 불러오지 못했습니다.");
        }

        writeTimedCache(cacheKey, data);
        applyTrackResults(data, Boolean(data.cached));
    } catch (err) {
        if (seq !== tracksRequestSeq) return;
        els.errorBanner.hidden = false;
        els.errorBanner.textContent = err.message;
    } finally {
        if (seq === tracksRequestSeq) {
            els.loadingList.hidden = true;
        }
    }
}

function refreshSearchResultsHeader() {
    if (!state.lastSearchMeta || state.activeSource !== "youtube") return;
    const meta = state.lastSearchMeta;
    const orderText = state.order === "viewCount" ? "인기순" : (state.order === "date" ? "최신순" : "관련도순");
    const filterSummary = [];
    if (typeof meta.verifiedCount === "number" && meta.verifiedCount > 0) {
        filterSummary.push(`공식 ${meta.verifiedCount}곡`);
    }
    if (typeof meta.filteredOutCount === "number" && meta.filteredOutCount > 0) {
        filterSummary.push(`비전문·노이즈 ${meta.filteredOutCount}개 제외`);
    }
    const hiddenCount = Math.max(0, (meta.rawCount || 0) - state.tracks.length);
    if (hiddenCount > 0) {
        filterSummary.push(`숨김 ${hiddenCount}개 제외`);
    }
    els.resultsTitle.textContent = `${orderText} 연주 목록 (${state.tracks.length}곡)`;
    els.resultsQuery.textContent = [`검색어: ${meta.query}`, ...filterSummary].join(" · ");
}

function applyTrackResults(data, fromLocalCache) {
    const rawTracks = data.tracks || [];
    const hiddenSet = getHiddenVideoIdSet();
    state.tracks = rawTracks.filter((t) => !hiddenSet.has(t.videoId));
    state.lastSearchMeta = {
        query: data.query,
        verifiedCount: data.verifiedCount,
        filteredOutCount: data.filteredOutCount,
        rawCount: rawTracks.length
    };
    updateQuotaBadge();
    updateMobileBadges();
    refreshSearchResultsHeader();
    els.cacheBadge.hidden = false;
    els.cacheBadge.className = `cache-badge ${fromLocalCache ? "hit" : "live"}`;
    els.cacheBadge.textContent = fromLocalCache ? "캐시됨 · 할당량 0" : "실시간 조회 (CDN 캐싱)";

    renderTrackList();
}

function createTrackRow(track, isSaved, onSelect) {
    const isPlaying = state.currentTrack && state.currentTrack.videoId === track.videoId;
    const row = document.createElement("div");
    row.className = `track-row${isPlaying ? " playing" : ""}`;
    const proBadgeHtml = track.isVerifiedPro
        ? `<span class="pro-badge" title="${escapeAttr(track.proBadge || "공식 채널")}">${escapeHtml(track.proBadge || "공식")}</span>`
        : "";
    const hideBtnHtml = isYouTubeTrack(track)
        ? `<button type="button" class="hide-btn" title="이 영상 숨기기 (다음부터 안 나오게)" aria-label="이 영상 숨기기">🚫</button>`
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
                <span class="track-channel">${escapeHtml(track.channelTitle)}</span>
                <span class="track-dot">·</span>
                <span class="track-views">${escapeHtml(track.viewCountFormatted)}</span>
            </div>
        </div>
        <div class="track-row-actions">
            ${hideBtnHtml}
            <button type="button" class="fav-btn${isSaved ? " saved" : ""}" title="즐겨찾기" aria-label="즐겨찾기">${isSaved ? "♥" : "♡"}</button>
        </div>
    `;

    row.addEventListener("click", (e) => {
        if (e.target.closest(".fav-btn") || e.target.closest(".hide-btn")) return;
        onSelect();
    });
    const hideBtn = row.querySelector(".hide-btn");
    if (hideBtn) {
        hideBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            hideYouTubeVideo(track);
        });
    }
    row.querySelector(".fav-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleFavorite(track);
    });
    return row;
}

function renderTrackList() {
    els.trackList.innerHTML = "";
    if (state.tracks.length === 0) {
        els.trackList.innerHTML = `<div class="empty-state" style="margin:12px;"><p>조건에 맞는 연주를 찾지 못했습니다.</p><span>조건을 조금 줄이거나 길이 필터를 '전체 길이'로 바꿔 보세요.</span></div>`;
        return;
    }

    const favSet = new Set(state.favorites.map((f) => f.videoId));
    state.tracks.forEach((track, idx) => {
        els.trackList.appendChild(createTrackRow(track, favSet.has(track.videoId), () => {
            state.playQueue = [...state.tracks];
            playTrack(track, idx);
        }));
    });
}

function playTrack(track, index) {
    if (track.streamUrl && (track.source === "radio" || track.source === "archive")) {
        playDirectAudio(track, index);
        return;
    }
    stopDirectAudio();
    stopRadioPolling();
    els.infoCard.hidden = true;
    if (els.chaptersCard) els.chaptersCard.hidden = true;
    resetWikiCard();
    state.audioMode = "youtube";
    document.body.dataset.audioMode = "youtube";
    state.activeRadioId = null;
    els.audioStage.hidden = true;

    state.currentTrack = track;
    state.currentIndex = index;
    recordHistory(track);

    els.playerPlaceholder.classList.add("hidden");
    els.embedNotice.hidden = false;
    els.npTitle.textContent = track.title;
    els.npChannel.textContent = track.channelTitle;
    els.npStats.textContent = [track.viewCountFormatted, track.durationFormatted].filter(Boolean).join(" · ");
    els.openYouTubeBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(track.videoId)}`;
    els.openYouTubeBtn.textContent = "YouTube에서 열기 ↗";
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

    if (isMobileViewport() && state.mobileView !== "player") {
        setMobileView("player");
    }

    updateNowPlayingFavButton();
    updateNowPlayingHideButton();
    updateTransportButtons();
    updatePlayPauseButtons();
    updateNowPlayingSourcePill("youtube");
    updateMediaSession(track.title, track.channelTitle, track.thumbnailUrl);

    // YouTube 연주자 / 오케스트라 / 지휘자 정보 카드 표시 (API 추가 호출 0회!)
    const ytOrch = track.orchestra || "";
    const ytCond = track.conductor || "";
    const ytSolo = track.soloist || "";
    const infoLines = [];
    if (ytSolo) infoLines.push(`<div class="info-row-sub">연주자: ${escapeHtml(ytSolo)}</div>`);
    if (ytOrch) infoLines.push(`<div class="info-row-sub">오케스트라: ${escapeHtml(ytOrch)}</div>`);
    if (ytCond) infoLines.push(`<div class="info-row-sub">지휘: ${escapeHtml(ytCond)}</div>`);
    if (infoLines.length > 0) {
        if (track.channelTitle) {
            const chLabel = track.proBadge ? `${track.channelTitle} · ${track.proBadge}` : track.channelTitle;
            infoLines.push(`<div class="info-row-sub">채널: ${escapeHtml(chLabel)}</div>`);
        }
        els.infoCard.hidden = false;
        els.infoCardLabel.textContent = "연주 정보 · YouTube";
        els.refreshInfoBtn.hidden = true;
        els.infoCardActions.hidden = true;
        els.infoCardBody.innerHTML = infoLines.join("");
    } else {
        els.infoCard.hidden = true;
    }

    loadPlayingWikiInfo({
        q: track.title,
        soloist: ytSolo,
        conductor: ytCond,
        channel: [ytOrch, track.channelTitle].filter(Boolean).join(" | ")
    });
    renderChaptersCard(els.chaptersCard, els.chaptersList, track, (sec) => seekYouTubeTo(sec));

    if (state.ytReady && state.ytPlayer) {
        state.ytPlayer.loadVideoById(track.videoId);
    } else {
        state.pendingVideoId = track.videoId;
        initYouTubePlayer();
    }

    renderTrackList();
    if (state.activeTab === "LATEST") renderLatestTrackList();
    if (state.activeTab === "RADIO") renderRadioGrid();
}

// === 무료 라디오 & Archive.org 직접 오디오 스트리밍 (백그라운드 재생 지원!) ===
function hasNativeAudio() {
    return Boolean(window.ClairNativeAudio && typeof window.ClairNativeAudio.play === "function");
}

function stopDirectAudio() {
    if (hasNativeAudio()) {
        try { window.ClairNativeAudio.stop(); } catch {}
    }
    try {
        els.directAudio.pause();
        els.directAudio.removeAttribute("src");
        els.directAudio.load();
    } catch {}
}

function playDirectAudio(track, index) {
    // YouTube가 재생 중이면 정지
    if (state.ytReady && state.ytPlayer && state.ytPlayer.pauseVideo) {
        try { state.ytPlayer.pauseVideo(); } catch {}
    }

    state.audioMode = track.source; // "radio" | "archive"
    document.body.dataset.audioMode = track.source;
    state.activeRadioId = track.source === "radio" ? track.radioId : null;
    if (els.chaptersCard) els.chaptersCard.hidden = true;
    state.currentTrack = track;
    state.currentIndex = index;
    state.isPlaying = true;
    recordHistory(track);

    els.playerPlaceholder.classList.add("hidden");
    els.audioStage.hidden = false;
    els.embedNotice.hidden = true;
    els.audioModeBadge.textContent = track.source === "radio" ? "● ON AIR · 무료" : "ARCHIVE · 전곡 MP3";
    els.audioBgHint.textContent = hasNativeAudio()
        ? "앱을 내려도 계속 재생됩니다"
        : "백그라운드 오디오 재생 지원";
    els.audioProgressWrap.hidden = track.source === "radio";
    els.audioSeekBar.value = 0;
    els.audioTimeCur.textContent = "0:00";
    els.audioTimeDur.textContent = track.durationFormatted || "0:00";

    if (track.thumbnailUrl) {
        els.audioArt.src = track.thumbnailUrl;
        els.audioArt.hidden = false;
        els.audioDisc.hidden = true;
    } else {
        els.audioArt.hidden = true;
        els.audioDisc.hidden = false;
    }

    els.npTitle.textContent = track.title;
    els.npChannel.textContent = track.channelTitle;
    els.npStats.textContent = track.source === "radio"
        ? "24시간 광고 없음"
        : [track.durationFormatted, "무료 공개 음원"].filter(Boolean).join(" · ");

    if (track.source === "archive" && track.albumId) {
        els.openYouTubeBtn.href = `https://archive.org/details/${encodeURIComponent(track.albumId)}`;
        els.openYouTubeBtn.textContent = "Archive.org 열기 ↗";
        els.openYouTubeBtn.classList.remove("disabled");
    } else {
        els.openYouTubeBtn.classList.add("disabled");
        els.openYouTubeBtn.textContent = "무료 실시간 방송";
    }
    els.npFavBtn.disabled = false;

    els.miniTitle.textContent = track.title;
    els.miniChannel.textContent = track.source === "radio" ? "● ON AIR · 클래식 라디오" : track.channelTitle;
    if (track.thumbnailUrl) {
        els.miniThumb.src = track.thumbnailUrl;
        els.miniThumb.hidden = false;
        els.miniThumbPlaceholder.hidden = true;
    } else {
        els.miniThumb.hidden = true;
        els.miniThumbPlaceholder.hidden = false;
    }

    if (isMobileViewport() && state.mobileView !== "player") {
        setMobileView("player");
    }

    updateNowPlayingFavButton();
    updateNowPlayingHideButton();
    updateTransportButtons();
    updatePlayPauseButtons();
    updateNowPlayingSourcePill(track.source);
    updateMediaSession(track.title, track.channelTitle, track.thumbnailUrl);

    if (hasNativeAudio()) {
        // Android APK 네이티브 ForegroundService 백그라운드 재생!
        window.ClairNativeAudio.play(
            track.streamUrl,
            track.title,
            track.channelTitle,
            track.source === "radio"
        );
    } else {
        els.directAudio.src = track.streamUrl;
        els.directAudio.play().catch(() => {
            state.isPlaying = false;
            updatePlayPauseButtons();
        });
    }

    if (state.activeTab === "RADIO") renderRadioGrid();
    if (state.activeTab === "ARCHIVE" && state.archiveView === "tracks") renderArchiveTrackList();

    stopRadioPolling();
    if (track.source === "radio") {
        const station = RADIO_STATIONS.find((s) => s.id === track.radioId);
        if (station && station.hasLiveMeta) {
            showRadioInfoLoading(track.title);
            fetchRadioNowPlaying(track.radioId);
            state.radioPollTimer = setInterval(() => {
                if (state.audioMode === "radio" && state.activeRadioId === track.radioId) {
                    fetchRadioNowPlaying(track.radioId);
                }
            }, 25000);
        } else {
            state.currentLiveQuery = "";
            lastRadioWikiKey = "";
            resetWikiCard();
            els.infoCard.hidden = true;
            els.refreshInfoBtn.hidden = true;
            els.infoCardActions.hidden = true;
        }
    } else if (track.source === "archive") {
        renderArchiveProgramNote(track);
    } else {
        els.infoCard.hidden = true;
    }
}

function stopRadioPolling() {
    if (state.radioPollTimer) {
        clearInterval(state.radioPollTimer);
        state.radioPollTimer = null;
    }
}

function showRadioInfoLoading(stationName) {
    state.currentLiveQuery = "";
    lastRadioWikiKey = "";
    resetWikiCard();
    els.infoCard.hidden = false;
    els.infoCardLabel.textContent = "현재 방송 곡 정보 · LIVE";
    els.refreshInfoBtn.hidden = false;
    els.infoCardActions.hidden = true;
    els.infoCardBody.innerHTML = `<div class="info-row-sub">${escapeHtml(stationName)}에서 현재 곡 정보를 불러오는 중…</div>`;
}

async function fetchRadioNowPlaying(stationId) {
    if (!stationId) return;
    try {
        const res = await fetch(`/api/nowplaying?station=${encodeURIComponent(stationId)}`);
        if (!res.ok) {
            if (state.audioMode === "radio" && state.activeRadioId === stationId) {
                els.infoCard.hidden = true;
                resetWikiCard();
            }
            return;
        }
        const data = await res.json();
        if (state.audioMode !== "radio" || state.activeRadioId !== stationId) return;

        els.infoCard.hidden = false;
        els.infoCardLabel.textContent = "현재 방송 곡 정보 · LIVE";
        els.refreshInfoBtn.hidden = false;

        if (data.liveAvailable) {
            const parts = [];
            if (data.composer) parts.push(`<div class="info-row-composer">${escapeHtml(data.composer)}</div>`);
            if (data.work) parts.push(`<div class="info-row-work">${escapeHtml(data.work)}</div>`);
            if (data.soloists || data.orchestra || data.conductor) {
                if (data.soloists) parts.push(`<div class="info-row-sub">연주자: ${escapeHtml(data.soloists)}</div>`);
                if (data.orchestra) parts.push(`<div class="info-row-sub">오케스트라: ${escapeHtml(data.orchestra)}</div>`);
                if (data.conductor) parts.push(`<div class="info-row-sub">지휘: ${escapeHtml(data.conductor)}</div>`);
            } else if (data.performer) {
                parts.push(`<div class="info-row-sub">연주자: ${escapeHtml(data.performer)}</div>`);
            }
            if (data.showTitle) parts.push(`<div class="info-row-sub">프로그램: ${escapeHtml(data.showTitle)}</div>`);
            els.infoCardBody.innerHTML = parts.join("");

            const searchParts = [data.composer, data.work].filter(Boolean).join(" ").trim() || data.raw;
            state.currentLiveQuery = searchParts.slice(0, 60);
            els.infoCardActions.hidden = !state.currentLiveQuery;

            const miniLabel = [data.composer, data.work].filter(Boolean).join(" - ") || data.raw;
            if (miniLabel) {
                els.miniChannel.textContent = miniLabel;
                updateMediaSession(miniLabel, data.stationName || "Clair 라디오", "");
            }
            const radioWikiKey = `${data.composer || ""}|${data.work || ""}|${data.soloists || ""}|${data.conductor || ""}|${data.orchestra || ""}|${data.raw || ""}`;
            if (radioWikiKey !== lastRadioWikiKey) {
                lastRadioWikiKey = radioWikiKey;
                loadPlayingWikiInfo({
                    composer: data.composer || "",
                    work: data.work || "",
                    soloist: data.soloists || "",
                    conductor: data.conductor || "",
                    performer: (!data.soloists && !data.conductor) ? (data.performer || "") : "",
                    channel: data.orchestra || "",
                    q: data.raw || ""
                });
            }
        } else {
            state.currentLiveQuery = "";
            lastRadioWikiKey = "";
            resetWikiCard();
            els.infoCardActions.hidden = true;
            const showLine = data.showTitle
                ? `<div class="info-row-work">${escapeHtml(data.showTitle)}</div>`
                : "";
            els.infoCardBody.innerHTML = `${showLine}<div class="info-row-sub">이 방송사는 현재 실시간 곡명 데이터를 제공하지 않습니다.</div>`;
        }
    } catch {
        // Ignore transient polling errors
    }
}

function renderArchiveProgramNote(track) {
    const meta = track.albumMeta || state.archiveAlbumMeta;
    els.infoCard.hidden = false;
    els.infoCardLabel.textContent = "음반 정보 · 프로그램 노트";
    els.refreshInfoBtn.hidden = true;

    const lines = [];
    if (meta?.title) lines.push(`<div class="info-row-work">${escapeHtml(meta.title)}</div>`);
    const subParts = [meta?.creator || track.channelTitle, meta?.year, meta?.publisher].filter(Boolean);
    if (subParts.length > 0) lines.push(`<div class="info-row-sub">${escapeHtml(subParts.join(" · "))}</div>`);
    if (meta?.description) lines.push(`<div class="info-desc">${escapeHtml(meta.description)}</div>`);
    if (Array.isArray(meta?.subjects) && meta.subjects.length > 0) {
        lines.push(`<div class="info-tags">${meta.subjects.map((s) => `<span class="info-tag">${escapeHtml(s)}</span>`).join("")}</div>`);
    }
    els.infoCardBody.innerHTML = lines.join("") || `<div class="info-row-sub">${escapeHtml(track.channelTitle || "Internet Archive 공개 명반")}</div>`;

    const q = [meta?.creator || track.channelTitle, track.title].filter(Boolean).join(" ").trim();
    state.currentLiveQuery = q.slice(0, 60);
    els.infoCardActions.hidden = !state.currentLiveQuery;

    const featured = FEATURED_ARCHIVE_ALBUMS.find((a) => a.identifier === track.albumId);
    const trackTitle = String(track.title || "").trim();
    const albumTitle = String(meta?.title || featured?.title || "").trim();
    const isBareMovementTrack = /^(?:(?:track|side|part|cd|disc)\s*\d+|\d{1,2}[.)]?|[ivx]{1,4}[.)]|\s)*(?:allegro|adagio|andante|presto|largo|larghetto|moderato|vivace|lento|scherzo|finale|rondo|menuet|minuet|intermezzo|variation|aria|act\s+[ivx\d]+|scene\s+[ivx\d]+)\b/i.test(trackTitle) && trackTitle.length < 48;
    const isMultiComposerAlbum = !featured || featured.group === "명곡 모음" || /[·&/]|명곡\s*\d+|모음|명반\s*\(/.test(`${featured.title || ""} ${featured.creator || ""}`);
    const isMultiWorkAlbum = isMultiComposerAlbum || Boolean(featured && /[·&~]|전집|명곡선|명곡집|음악집|대모음/.test(featured.title || ""));

    const composerHint = (!isMultiComposerAlbum && featured?.group) ? featured.group : "";
    const workHint = (!isBareMovementTrack && (isMultiWorkAlbum || trackTitle.length >= 12))
        ? trackTitle
        : (featured?.title || albumTitle || trackTitle);
    const creditText = [featured?.creator, meta?.creator, track.channelTitle].filter(Boolean).join(" | ");
    const queryHint = isMultiWorkAlbum && !isBareMovementTrack
        ? `${trackTitle} ${composerHint}`.trim()
        : `${featured?.title || ""} ${albumTitle} ${trackTitle}`.trim();

    loadPlayingWikiInfo({
        composer: composerHint,
        work: workHint,
        performer: creditText,
        channel: creditText,
        q: queryHint
    });
}

// === 재생 곡 한국어 위키백과 해설 카드 (작품 · 작곡가 · 연주자 · 지휘자 · 오케스트라 탭) ===
const WIKI_CACHE_PREFIX = "clair_wiki_cache_v15:";
const WIKI_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
let wikiRequestSeq = 0;
let lastRadioWikiKey = "";
let wikiExpanded = false;
let currentWikiSections = [];

function resetWikiCard() {
    wikiRequestSeq++;
    wikiExpanded = false;
    currentWikiSections = [];
    if (els.wikiCard) els.wikiCard.hidden = true;
    if (els.wikiCardTabs) {
        els.wikiCardTabs.hidden = true;
        els.wikiCardTabs.innerHTML = "";
    }
}

function getWikiBadgeMeta(section) {
    if (section.kind === "conductor" || section.role === "지휘자") {
        return { badge: "🪄 지휘자 정보", tab: "🪄 지휘자", kindAttr: "conductor" };
    }
    if (section.kind === "soloist" || section.kind === "performer") {
        return { badge: "🎻 연주자 정보", tab: "🎻 연주자", kindAttr: "soloist" };
    }
    if (section.kind === "orchestra") {
        return { badge: "🎼 오케스트라", tab: "🎼 오케스트라", kindAttr: "orchestra" };
    }
    if (section.kind === "composer") {
        return { badge: "👤 작곡가 소개", tab: "👤 작곡가", kindAttr: "composer" };
    }
    return { badge: "📖 작품 해설", tab: "📖 작품", kindAttr: "work" };
}

// === 8번: 명곡 정복 체크리스트 (별명 계정에 서버 동기화) ===
function toggleChecklistItem(itemId) {
    ensureSyncAuthOrPrompt("명곡 정복 체크", () => {
        const snap = createSyncPatchSnapshot(state);
        const has = state.checklist.includes(itemId);
        if (has) {
            state.checklist = state.checklist.filter((id) => id !== itemId);
            pushSyncPatch({ removedChecklistIds: [itemId] }, snap);
        } else {
            state.checklist = [...state.checklist, itemId];
            pushSyncPatch({ checklist: [itemId] }, snap);
        }
        updateLibraryCounts();
        if (state.activeTab === "LEARN") {
            renderCatalog();
        }
    });
}

function playChecklistItem(item) {
    if (state.activeTab === "LEARN") {
        rememberReturnToLearn();
    }
    if (item.archiveId) {
        const album = FEATURED_ARCHIVE_ALBUMS.find((a) => a.identifier === item.archiveId);
        if (album) {
            setSource("archive");
            updateLearnBackBar();
            fetchArchiveTracks(album);
            return;
        }
    }
    const composerItem = item.composer ? findCatalogItem("COMPOSER", item.composer) : null;
    state.selected = {
        composer: composerItem,
        soloist: null,
        orchestra: null,
        conductor: null
    };
    state.keyword = item.q || item.title;
    els.keywordInput.value = state.keyword;
    state.mobileCatalogExpanded = false;
    if (composerItem) {
        state.lastBrowseTab = "COMPOSER";
    }
    setSource("youtube");
    renderSelectedChips();
    renderCatalog();
    fetchTracks(false);
    if (isMobileViewport()) setMobileView("tracks");
    updateLearnBackBar();
}

function renderStudyChecklist(targetEl = els.catalogGrid) {
    if (!targetEl) return;
    targetEl.innerHTML = "";
    const checkedSet = new Set(state.checklist);
    const totalDone = STUDY_COURSES.reduce(
        (sum, c) => sum + c.items.filter((i) => checkedSet.has(i.id)).length,
        0
    );
    const totalPct = TOTAL_CHECKLIST_ITEMS > 0 ? Math.round((totalDone / TOTAL_CHECKLIST_ITEMS) * 100) : 0;

    const summary = document.createElement("div");
    summary.className = "checklist-summary-card";
    summary.innerHTML = `
        <div class="checklist-summary-top">
            <strong>🏆 클래식 필수 명곡 정복 현황</strong>
            <span>${totalDone} / ${TOTAL_CHECKLIST_ITEMS}곡 (${totalPct}%)</span>
        </div>
        <div class="checklist-progress-track">
            <div class="checklist-progress-fill" style="width:${totalPct}%"></div>
        </div>
    `;
    targetEl.appendChild(summary);

    STUDY_COURSES.forEach((course) => {
        const doneCount = course.items.filter((i) => checkedSet.has(i.id)).length;
        const pct = Math.round((doneCount / course.items.length) * 100);
        const isOpen = state.openCourseId === course.id;
        const card = document.createElement("div");
        card.className = "course-card";
        card.innerHTML = `
            <button type="button" class="course-head" aria-expanded="${String(isOpen)}">
                <div>
                    <div class="course-title">${escapeHtml(course.title)}</div>
                    <div class="course-desc">${escapeHtml(course.desc)}</div>
                </div>
                <div class="course-meta">
                    <span class="course-count">${doneCount}/${course.items.length} · ${pct}% ${isOpen ? "▴" : "▾"}</span>
                </div>
            </button>
            <div class="course-items"${isOpen ? "" : " hidden"}></div>
        `;
        card.querySelector(".course-head").addEventListener("click", () => {
            state.openCourseId = isOpen ? "" : course.id;
            renderStudyChecklist(targetEl);
        });

        const itemsWrap = card.querySelector(".course-items");
        course.items.forEach((item) => {
            const done = checkedSet.has(item.id);
            const row = document.createElement("div");
            row.className = `course-item-row${done ? " done" : ""}`;
            const hasArchive = Boolean(item.archiveId && FEATURED_ARCHIVE_ALBUMS.some((a) => a.identifier === item.archiveId));
            row.innerHTML = `
                <input type="checkbox" class="course-check" aria-label="${escapeAttr(item.title)} 감상 완료"${done ? " checked" : ""}>
                <div class="course-item-text">
                    <div class="course-item-title">${escapeHtml(item.title)}</div>
                    <div class="course-item-tip">${escapeHtml(item.tip)}</div>
                </div>
                <button type="button" class="course-play-btn${hasArchive ? " is-archive" : ""}">${hasArchive ? "🏛 명반" : "▶ 듣기"}</button>
            `;
            row.querySelector(".course-check").addEventListener("change", (e) => {
                e.preventDefault();
                toggleChecklistItem(item.id);
            });
            row.querySelector(".course-play-btn").addEventListener("click", () => playChecklistItem(item));
            itemsWrap.appendChild(row);
        });
        targetEl.appendChild(card);
    });
}

// === 6번: 클래식 용어 미니 사전 (모듈: ./modules/glossary.js + 위키백과 하이브리드 조회) ===
function showGlossaryPopover(term) {
    const entry = GLOSSARY_MAP.get(term);
    if (!entry || !els.glossaryPopover) return;
    els.glossaryPopoverCat.textContent = entry.category;
    els.glossaryPopoverTerm.textContent = entry.term;
    els.glossaryPopoverDesc.textContent = entry.short;
    els.glossaryPopover.hidden = false;
}

function openGlossaryModal() {
    if (!els.glossaryModal) return;
    if (els.glossaryWikiResult) els.glossaryWikiResult.hidden = true;
    renderGlossaryCategoryChips();
    renderGlossaryModalList();
    els.glossaryModal.hidden = false;
}

function renderGlossaryCategoryChips() {
    if (!els.glossaryCatChips) return;
    const cats = ["전체", "형식", "템포", "표현", "성악", "기초"];
    els.glossaryCatChips.innerHTML = "";
    cats.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `latest-chip${state.glossaryCategory === cat ? " active" : ""}`;
        btn.textContent = cat;
        btn.addEventListener("click", () => {
            state.glossaryCategory = cat;
            renderGlossaryCategoryChips();
            renderGlossaryModalList();
        });
        els.glossaryCatChips.appendChild(btn);
    });
}

let glossaryRequestSeq = 0;

async function searchGlossaryWikiTerm(term) {
    if (!els.glossaryWikiResult || !term) return;
    const seq = ++glossaryRequestSeq;
    els.glossaryWikiResult.hidden = false;
    els.glossaryWikiResult.innerHTML = `<div class="glossary-item-head"><span class="glossary-cat-badge">위키백과</span><strong>${escapeHtml(term)}</strong></div><p>한국어 위키백과에서 찾는 중…</p>`;
    try {
        const data = await lookupGlossaryFromWiki(term);
        if (seq !== glossaryRequestSeq) return;
        if (data && data.found && data.summary) {
            const linkHtml = data.sourceUrl
                ? `<a class="wiki-card-link" href="${escapeAttr(data.sourceUrl)}" target="_blank" rel="noopener noreferrer">위키백과 전체 보기 ↗</a>`
                : "";
            els.glossaryWikiResult.innerHTML = `
                <div class="glossary-item-head">
                    <span class="glossary-cat-badge">위키백과</span>
                    <strong>${escapeHtml(data.title || term)}</strong>
                    ${linkHtml}
                </div>
                <p>${escapeHtml(data.summary)}</p>
            `;
        } else {
            els.glossaryWikiResult.innerHTML = `<p>'${escapeHtml(term)}'에 대한 위키백과 설명을 찾지 못했습니다.</p>`;
        }
    } catch {
        els.glossaryWikiResult.innerHTML = `<p>위키백과 조회 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.</p>`;
    }
}

function renderGlossaryModalList() {
    if (!els.glossaryList) return;
    const rawQ = (els.glossarySearchInput?.value || "").trim();
    const q = rawQ.toLowerCase();
    const list = CLASSICAL_GLOSSARY
        .filter((g) => state.glossaryCategory === "전체" || g.category === state.glossaryCategory)
        .filter((g) => !q || g.term.toLowerCase().includes(q) || g.short.toLowerCase().includes(q))
        .sort((a, b) => a.term.localeCompare(b.term, "ko"));

    if (els.glossaryWikiResult && !rawQ) {
        els.glossaryWikiResult.hidden = true;
    }

    els.glossaryList.innerHTML = "";
    if (list.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = rawQ
            ? `<p>내장 사전에 '${escapeHtml(rawQ)}' 용어가 없습니다.</p><button type="button" id="glossaryWikiLookupBtn" class="btn-primary btn-xs" style="margin-top:8px;">📖 한국어 위키백과에서 찾기</button>`
            : `<p>일치하는 용어가 없습니다.</p>`;
        els.glossaryList.appendChild(empty);
        empty.querySelector("#glossaryWikiLookupBtn")?.addEventListener("click", () => searchGlossaryWikiTerm(rawQ));
        return;
    }
    list.forEach((entry) => {
        const div = document.createElement("div");
        div.className = "glossary-item";
        div.innerHTML = `
            <div class="glossary-item-head">
                <span class="glossary-cat-badge">${escapeHtml(entry.category)}</span>
                <strong>${escapeHtml(entry.term)}</strong>
            </div>
            <p>${escapeHtml(entry.short)}</p>
        `;
        els.glossaryList.appendChild(div);
    });
    if (rawQ.length >= 2 && !GLOSSARY_MAP.has(rawQ)) {
        const extraBtn = document.createElement("button");
        extraBtn.type = "button";
        extraBtn.className = "btn-ghost btn-xs";
        extraBtn.style.alignSelf = "flex-start";
        extraBtn.textContent = `📖 위키백과에서 '${rawQ}' 더 찾아보기`;
        extraBtn.addEventListener("click", () => searchGlossaryWikiTerm(rawQ));
        els.glossaryList.appendChild(extraBtn);
    }
}

function showWikiSection(section) {
    if (!section || !els.wikiCard) return;
    wikiExpanded = false;
    if (els.glossaryPopover) els.glossaryPopover.hidden = true;
    const meta = getWikiBadgeMeta(section);
    const srcName = section.sourceName || "";
    const langTag = srcName.includes("자동번역")
        ? ` · ${srcName.replace(" 위키백과", "")}`
        : (srcName && srcName !== "한국어 위키백과" ? ` · ${srcName}` : "");
    els.wikiCardBadge.textContent = `${meta.badge}${langTag}`;
    els.wikiCardBadge.dataset.kind = meta.kindAttr;
    els.wikiCardTitle.textContent = section.title || "";
    els.wikiCardSummary.innerHTML = renderGlossaryHighlightedHtml(section.summary || "");
    if (els.wikiCardToggle) {
        if (section.fullText && section.fullText.length > (section.summary || "").length + 25) {
            els.wikiCardToggle.hidden = false;
            els.wikiCardToggle.textContent = "설명 더 보기 ▾";
            els.wikiCardToggle.onclick = () => {
                wikiExpanded = !wikiExpanded;
                els.wikiCardSummary.innerHTML = renderGlossaryHighlightedHtml(wikiExpanded ? section.fullText : section.summary);
                els.wikiCardToggle.textContent = wikiExpanded ? "간략히 접기 ▴" : "설명 더 보기 ▾";
            };
        } else {
            els.wikiCardToggle.hidden = true;
        }
    }
    if (section.sourceUrl) {
        els.wikiCardLink.href = section.sourceUrl;
        els.wikiCardLink.textContent = srcName && srcName !== "한국어 위키백과"
            ? `${srcName.split(" · ")[0]} 원문 보기 ↗`
            : "위키백과 전체 보기 ↗";
        els.wikiCardLink.hidden = false;
    } else {
        els.wikiCardLink.hidden = true;
    }
    if (section.thumbnailUrl) {
        els.wikiCardThumb.src = section.thumbnailUrl;
        els.wikiCardThumb.hidden = false;
    } else {
        els.wikiCardThumb.hidden = true;
        els.wikiCardThumb.removeAttribute("src");
    }
}

function renderWikiCardData(data) {
    if (!els.wikiCard || !data || (!data.found && !data.musicbrainz)) {
        if (els.wikiCard) els.wikiCard.hidden = true;
        return;
    }
    const sections = [];
    const seenTitles = new Set();
    const pushUnique = (sec) => {
        if (!sec || !sec.summary) return;
        const key = (sec.title || "").trim();
        if (key && seenTitles.has(key)) return;
        if (key) seenTitles.add(key);
        sections.push(sec);
    };

    if (data.primary && data.primary.summary) {
        pushUnique(data.primary);
    } else if (data.summary) {
        pushUnique({
            kind: data.kind || "work",
            title: data.title,
            summary: data.summary,
            fullText: data.fullText || "",
            thumbnailUrl: data.thumbnailUrl || "",
            sourceName: data.sourceName || "한국어 위키백과",
            sourceUrl: data.sourceUrl || ""
        });
    } else if (data.musicbrainz) {
        const mb = data.musicbrainz;
        const metaParts = [mb.type, mb.key, mb.disambiguation].filter(Boolean);
        pushUnique({
            kind: "work",
            title: mb.title,
            summary: metaParts.length > 0 ? `MusicBrainz 작품 정보: ${metaParts.join(" · ")}` : "MusicBrainz에서 확인된 공식 클래식 작품입니다.",
            fullText: "",
            thumbnailUrl: "",
            sourceName: "MusicBrainz",
            sourceUrl: mb.sourceUrl || ""
        });
    }
    pushUnique(data.composer);
    pushUnique(data.soloist);
    pushUnique(data.conductor);
    if (!data.soloist && !data.conductor) {
        pushUnique(data.performer);
    }
    pushUnique(data.orchestra);

    if (sections.length === 0) {
        els.wikiCard.hidden = true;
        return;
    }

    currentWikiSections = sections;
    if (els.wikiCardTabs) {
        if (sections.length >= 2) {
            els.wikiCardTabs.hidden = false;
            els.wikiCardTabs.innerHTML = "";
            sections.forEach((sec, idx) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.role = "tab";
                btn.className = `wiki-tab${idx === 0 ? " active" : ""}`;
                btn.dataset.kind = getWikiBadgeMeta(sec).kindAttr;
                btn.textContent = getWikiBadgeMeta(sec).tab;
                btn.addEventListener("click", () => {
                    els.wikiCardTabs.querySelectorAll(".wiki-tab").forEach((b) => b.classList.remove("active"));
                    btn.classList.add("active");
                    showWikiSection(sec);
                });
                els.wikiCardTabs.appendChild(btn);
            });
        } else {
            els.wikiCardTabs.hidden = true;
            els.wikiCardTabs.innerHTML = "";
        }
    }

    showWikiSection(sections[0]);
    els.wikiCard.hidden = false;
}

async function loadPlayingWikiInfo({ q = "", composer = "", work = "", soloist = "", conductor = "", performer = "", channel = "" } = {}) {
    if (!els.wikiCard) return;
    const rawKey = `${composer}|${work}|${soloist}|${conductor}|${performer}|${channel}|${q}`.trim().toLowerCase();
    if (!rawKey || rawKey === "||||||") {
        resetWikiCard();
        return;
    }
    const seq = ++wikiRequestSeq;
    const cacheKey = `${WIKI_CACHE_PREFIX}${rawKey.slice(0, 180)}`;
    try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && Date.now() - (parsed.savedAt || 0) < WIKI_CACHE_TTL_MS) {
                if (seq === wikiRequestSeq) renderWikiCardData(parsed.data);
                return;
            }
        }
    } catch { /* ignore storage errors */ }

    const params = new URLSearchParams();
    if (q) params.set("q", q.slice(0, 140));
    if (composer) params.set("composer", composer.slice(0, 80));
    if (work) params.set("work", work.slice(0, 100));
    if (soloist) params.set("soloist", soloist.slice(0, 80));
    if (conductor) params.set("conductor", conductor.slice(0, 80));
    if (performer) params.set("performer", performer.slice(0, 80));
    if (channel) params.set("channel", channel.slice(0, 100));

    try {
        const res = await fetch(`/api/wiki?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (seq !== wikiRequestSeq) return;
        renderWikiCardData(data);
        try {
            localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), data }));
        } catch { /* ignore quota errors */ }
    } catch {
        if (seq === wikiRequestSeq) els.wikiCard.hidden = true;
    }
}

function bindAudioEvents() {
    els.directAudio.addEventListener("play", () => {
        if (state.audioMode === "radio" || state.audioMode === "archive") {
            state.isPlaying = true;
            updatePlayPauseButtons();
        }
    });
    els.directAudio.addEventListener("pause", () => {
        if (state.audioMode === "radio" || state.audioMode === "archive") {
            state.isPlaying = false;
            updatePlayPauseButtons();
        }
    });
    els.directAudio.addEventListener("timeupdate", () => {
        if (state.audioMode !== "archive") return;
        const cur = els.directAudio.currentTime || 0;
        const dur = els.directAudio.duration || 0;
        els.audioTimeCur.textContent = formatSec(cur);
        if (dur > 0 && Number.isFinite(dur)) {
            els.audioTimeDur.textContent = formatSec(dur);
            els.audioSeekBar.value = Math.min(100, Math.round((cur / dur) * 100));
        }
    });
    els.directAudio.addEventListener("ended", () => {
        if (handleSleepOnTrackEnd()) return;
        if (state.audioMode === "archive" && els.autoNextToggle.checked) {
            playRelative(1);
        }
    });
    els.audioSeekBar.addEventListener("input", () => {
        const pct = Number(els.audioSeekBar.value || 0) / 100;
        if (hasNativeAudio()) {
            const durSec = state.currentTrack?.durationSeconds || 0;
            if (durSec > 0) window.ClairNativeAudio.seekTo(Math.round(durSec * pct * 1000));
            return;
        }
        const dur = els.directAudio.duration || 0;
        if (dur > 0 && Number.isFinite(dur)) {
            els.directAudio.currentTime = dur * pct;
        }
    });

    // Native Android callback hooks
    window.__clairNativeAudioState = (playing, posMs, durMs) => {
        if (state.audioMode !== "radio" && state.audioMode !== "archive") return;
        state.isPlaying = Boolean(playing);
        updatePlayPauseButtons();
        if (state.audioMode === "archive" && durMs > 0) {
            els.audioTimeCur.textContent = formatSec(posMs / 1000);
            els.audioTimeDur.textContent = formatSec(durMs / 1000);
            els.audioSeekBar.value = Math.min(100, Math.round((posMs / durMs) * 100));
        }
    };
    window.__clairNativeAudioEnded = () => {
        if (handleSleepOnTrackEnd()) return;
        if (state.audioMode === "archive" && els.autoNextToggle.checked) {
            playRelative(1);
        }
    };
}

function updateMediaSession(title, artist, artUrl) {
    if (!("mediaSession" in navigator)) return;
    try {
        navigator.mediaSession.metadata = new MediaMetadata({
            title: title || "Clair 클래식",
            artist: artist || "Clair",
            artwork: artUrl ? [{ src: artUrl, sizes: "512x512", type: "image/jpeg" }] : []
        });
        navigator.mediaSession.setActionHandler("play", () => togglePlayPause());
        navigator.mediaSession.setActionHandler("pause", () => togglePlayPause());
        navigator.mediaSession.setActionHandler("previoustrack", () => playRelative(-1));
        navigator.mediaSession.setActionHandler("nexttrack", () => playRelative(1));
    } catch {}
}

function formatSec(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// === 라디오 탭 렌더링 ===
function renderRadioGrid() {
    els.radioGrid.innerHTML = "";
    RADIO_STATIONS.forEach((st, idx) => {
        const isCurrent = state.audioMode === "radio" && state.activeRadioId === st.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `artist-card${isCurrent ? " playing" : ""}`;
        const metaTag = st.hasLiveMeta
            ? `<span class="radio-live-tag yes">곡명 실시간</span>`
            : `<span class="radio-live-tag no">라이브 방송</span>`;
        card.innerHTML = `
            <div class="card-head">
                <div class="monogram" style="background: linear-gradient(135deg, ${escapeAttr(st.accent)}, #221d18);">
                    ${escapeHtml(st.initials)}
                </div>
                <div style="min-width:0; flex:1;">
                    <div class="artist-name-ko">${escapeHtml(st.name)}${metaTag}</div>
                    <div class="artist-name-en">${escapeHtml(st.country)}</div>
                </div>
            </div>
            <div class="artist-sig">${escapeHtml(st.desc)}</div>
        `;
        card.addEventListener("click", () => {
            const radioTracks = RADIO_STATIONS.map((r) => ({
                videoId: `radio:${r.id}`,
                radioId: r.id,
                source: "radio",
                title: r.name,
                channelTitle: r.country,
                thumbnailUrl: "",
                durationFormatted: "LIVE",
                viewCountFormatted: "무료·광고 없음",
                streamUrl: r.streamUrl
            }));
            state.tracks = radioTracks;
            playTrack(radioTracks[idx], idx);
        });
        els.radioGrid.appendChild(card);
    });
}

// === Archive.org 명반 아카이브 (상위: 엄선 / 실시간 인기순, 하위: 작곡가 필터) ===
function updateArchiveModeBar() {
    if (!els.archiveModeFeatured || !els.archiveModePopular) return;
    const isFeatured = !state.archiveIsSearchResult && !state.archiveIsPopular;
    const isPopular = !state.archiveIsSearchResult && state.archiveIsPopular;
    els.archiveModeFeatured.classList.toggle("active", isFeatured);
    els.archiveModeFeatured.setAttribute("aria-selected", String(isFeatured));
    els.archiveModePopular.classList.toggle("active", isPopular);
    els.archiveModePopular.setAttribute("aria-selected", String(isPopular));
    els.archiveModeFeatured.textContent = `★ 엄선 명반 (${FEATURED_ARCHIVE_ALBUMS.length})`;
    els.archiveModeFeatured.onclick = () => {
        els.archiveSearchInput.value = "";
        showFeaturedArchiveAlbums(state.archiveGroup || "ALL");
    };
    els.archiveModePopular.onclick = () => {
        els.archiveSearchInput.value = "";
        const targetGroup = (!state.archiveGroup || state.archiveGroup === "명곡 모음") ? "ALL" : state.archiveGroup;
        fetchPopularArchiveAlbums(targetGroup);
    };
}

function renderArchivePresets() {
    updateArchiveModeBar();
    els.archivePresetRow.innerHTML = "";

    const allChip = document.createElement("button");
    allChip.type = "button";
    allChip.className = `latest-chip${!state.archiveIsSearchResult && state.archiveGroup === "ALL" ? " active" : ""}`;
    allChip.textContent = state.archiveIsPopular ? "전체 인기" : `전체 (${FEATURED_ARCHIVE_ALBUMS.length})`;
    allChip.addEventListener("click", () => {
        els.archiveSearchInput.value = "";
        if (state.archiveIsPopular) {
            fetchPopularArchiveAlbums("ALL");
        } else {
            showFeaturedArchiveAlbums("ALL");
        }
    });
    els.archivePresetRow.appendChild(allChip);

    ARCHIVE_COMPOSER_GROUPS.forEach((group) => {
        if (state.archiveIsPopular && group === "명곡 모음") return;
        const count = FEATURED_ARCHIVE_ALBUMS.filter((a) => a.group === group).length;
        if (count === 0) return;
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = !state.archiveIsSearchResult && state.archiveGroup === group;
        btn.className = `latest-chip${isSelected ? " active" : ""}`;
        btn.textContent = state.archiveIsPopular ? group : `${group} (${count})`;
        btn.addEventListener("click", () => {
            els.archiveSearchInput.value = "";
            if (state.archiveIsPopular) {
                fetchPopularArchiveAlbums(group);
            } else {
                showFeaturedArchiveAlbums(group);
            }
        });
        els.archivePresetRow.appendChild(btn);
    });
}

let archiveRequestSeq = 0;

async function fetchPopularArchiveAlbums(group = "ALL") {
    const seq = ++archiveRequestSeq;
    state.archiveSearchLoaded = true;
    state.archiveIsSearchResult = false;
    state.archiveIsPopular = true;
    state.archiveGroup = group;
    state.archiveView = "albums";
    renderArchivePresets();
    els.archiveError.hidden = true;
    els.archiveTransNotice.hidden = true;
    els.archiveLoading.hidden = false;
    els.archiveAlbumHeader.hidden = true;
    els.archiveTrackList.hidden = true;
    els.archiveAlbumGrid.hidden = false;
    els.archiveAlbumGrid.innerHTML = "";

    try {
        const res = await fetch(`/api/archive?mode=popular&group=${encodeURIComponent(group)}`);
        const data = await res.json();
        if (seq !== archiveRequestSeq) return;
        if (!res.ok) throw new Error(data.error || "실시간 인기 명반을 불러오지 못했습니다.");
        state.archiveAlbums = data.albums || [];
        els.archiveTransNotice.hidden = false;
        els.archiveTransNotice.textContent = group === "ALL"
            ? `Archive.org 실시간 다운로드 인기순 ${state.archiveAlbums.length}선 (하드코딩 없음 · 자동 갱신)`
            : `${group} · Archive.org 실시간 다운로드 인기순 ${state.archiveAlbums.length}장 (다른 작곡가 칩을 누르면 실시간 조회됩니다)`;
        renderArchiveAlbums();
    } catch (err) {
        if (seq !== archiveRequestSeq) return;
        els.archiveError.hidden = false;
        els.archiveError.textContent = err.message;
    } finally {
        if (seq === archiveRequestSeq) {
            els.archiveLoading.hidden = true;
        }
    }
}

async function fetchArchiveAlbums(q) {
    const seq = ++archiveRequestSeq;
    state.archiveSearchLoaded = true;
    state.archiveIsSearchResult = true;
    state.archiveIsPopular = false;
    state.archiveView = "albums";
    renderArchivePresets();
    els.archiveError.hidden = true;
    els.archiveTransNotice.hidden = true;
    els.archiveLoading.hidden = false;
    els.archiveAlbumHeader.hidden = true;
    els.archiveTrackList.hidden = true;
    els.archiveAlbumGrid.hidden = false;
    els.archiveAlbumGrid.innerHTML = "";

    try {
        const res = await fetch(`/api/archive?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (seq !== archiveRequestSeq) return;
        if (!res.ok) throw new Error(data.error || "명반 검색에 실패했습니다.");
        if (data.translated && data.searchQueryEn) {
            els.archiveTransNotice.hidden = false;
            els.archiveTransNotice.textContent = `자동 번역 검색: "${q}" → "${data.searchQueryEn}"`;
        }
        state.archiveAlbums = data.albums || [];
        renderArchiveAlbums();
    } catch (err) {
        if (seq !== archiveRequestSeq) return;
        els.archiveError.hidden = false;
        els.archiveError.textContent = err.message;
    } finally {
        if (seq === archiveRequestSeq) {
            els.archiveLoading.hidden = true;
        }
    }
}

function showFeaturedArchiveAlbums(group = "ALL") {
    archiveRequestSeq++;
    state.archiveSearchLoaded = true;
    state.archiveIsSearchResult = false;
    state.archiveIsPopular = false;
    state.archiveGroup = group;
    state.archiveView = "albums";
    renderArchivePresets();
    els.archiveError.hidden = true;
    els.archiveTransNotice.hidden = false;
    els.archiveTransNotice.textContent = group === "ALL"
        ? `작곡가별 검증된 역사적 명반 ${FEATURED_ARCHIVE_ALBUMS.length}선입니다. 상단 칩으로 작곡가를 고르거나 한글·영문으로 검색해 보세요.`
        : `${group} 추천 명반 (${FEATURED_ARCHIVE_ALBUMS.filter((a) => a.group === group).length}장) · 더 많은 음반은 검색창에서 '${group}'으로 찾아보세요.`;
    els.archiveLoading.hidden = true;
    els.archiveAlbumHeader.hidden = true;
    els.archiveTrackList.hidden = true;
    els.archiveAlbumGrid.hidden = false;
    state.archiveAlbums = group === "ALL"
        ? [...FEATURED_ARCHIVE_ALBUMS]
        : FEATURED_ARCHIVE_ALBUMS.filter((a) => a.group === group);
    renderArchiveAlbums();
}

function createArchiveAlbumCard(album) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "artist-card";
    const tagHtml = album.tag
        ? `<span class="source-pill src-archive" style="margin-left:5px; vertical-align:middle;">${escapeHtml(album.tag)}</span>`
        : "";
    card.innerHTML = `
        <div class="card-head">
            <div class="thumb-wrap" style="width:48px; height:48px; aspect-ratio:1/1;">
                <img src="${escapeAttr(album.thumbnailUrl)}" alt="" loading="lazy">
            </div>
            <div style="min-width:0; flex:1;">
                <div class="artist-name-ko" style="font-size:13.5px;"><span class="album-title-text">${escapeHtml(album.title)}</span>${tagHtml}</div>
                <div class="artist-name-en">${escapeHtml(album.creator)}</div>
            </div>
        </div>
        <div class="artist-sig">${[album.year, `다운로드 ${album.downloadsFormatted}`].filter(Boolean).join(" · ")} · 전곡 MP3</div>
    `;
    card.addEventListener("click", () => fetchArchiveTracks(album));
    return card;
}

function renderArchiveAlbums() {
    els.archiveAlbumGrid.innerHTML = "";
    if (state.archiveAlbums.length === 0) {
        els.archiveAlbumGrid.innerHTML = `<div class="empty-state"><p>검색 결과가 없습니다.</p><span>한글·영문으로 작곡가·지휘자·곡명을 다시 검색해 보세요.</span></div>`;
        return;
    }

    // 전체 보기에서는 작곡가별 섹션 헤더와 함께 시원하게 정렬!
    if (!state.archiveIsSearchResult && !state.archiveIsPopular && state.archiveGroup === "ALL") {
        els.archiveAlbumGrid.classList.add("archive-grouped");
        ARCHIVE_COMPOSER_GROUPS.forEach((group) => {
            const list = state.archiveAlbums.filter((a) => a.group === group);
            if (list.length === 0) return;
            const heading = document.createElement("div");
            heading.className = "archive-group-heading";
            heading.innerHTML = `<span>${escapeHtml(group)}</span><small>${list.length}장</small>`;
            els.archiveAlbumGrid.appendChild(heading);

            const subGrid = document.createElement("div");
            subGrid.className = "catalog-grid archive-subgrid";
            list.forEach((album) => subGrid.appendChild(createArchiveAlbumCard(album)));
            els.archiveAlbumGrid.appendChild(subGrid);
        });
        return;
    }

    els.archiveAlbumGrid.classList.remove("archive-grouped");
    state.archiveAlbums.forEach((album) => {
        els.archiveAlbumGrid.appendChild(createArchiveAlbumCard(album));
    });
}

async function fetchArchiveTracks(album) {
    const seq = ++archiveRequestSeq;
    els.archiveError.hidden = true;
    els.archiveLoading.hidden = false;
    els.archiveAlbumGrid.hidden = true;
    els.archiveTrackList.hidden = false;
    els.archiveTrackList.innerHTML = "";
    els.archiveAlbumHeader.hidden = false;
    els.archiveAlbumTitle.textContent = album.title;
    state.archiveAlbumTitle = album.title;
    state.archiveView = "tracks";

    try {
        const res = await fetch(`/api/archive?item=${encodeURIComponent(album.identifier)}`);
        const data = await res.json();
        if (seq !== archiveRequestSeq) return;
        if (!res.ok) throw new Error(data.error || "트랙 목록을 불러오지 못했습니다.");
        state.archiveAlbumMeta = {
            title: data.title || album.title,
            creator: data.creator || album.creator,
            year: data.year || album.year,
            publisher: data.publisher || "",
            description: data.description || "",
            subjects: data.subjects || []
        };
        state.archiveTracks = (data.tracks || []).map((t) => ({
            videoId: `archive:${t.trackId}`,
            source: "archive",
            albumId: t.albumId,
            albumMeta: state.archiveAlbumMeta,
            title: t.title,
            channelTitle: t.artist || album.creator,
            thumbnailUrl: t.thumbnailUrl || album.thumbnailUrl,
            durationFormatted: t.durationFormatted,
            durationSeconds: t.durationSeconds,
            viewCountFormatted: "Archive.org 무료",
            streamUrl: t.streamUrl
        }));
        renderArchiveTrackList();
    } catch (err) {
        if (seq !== archiveRequestSeq) return;
        els.archiveError.hidden = false;
        els.archiveError.textContent = err.message;
    } finally {
        if (seq === archiveRequestSeq) {
            els.archiveLoading.hidden = true;
        }
    }
}

function renderArchiveTrackList() {
    els.archiveTrackList.innerHTML = "";
    if (state.archiveTracks.length === 0) {
        els.archiveTrackList.innerHTML = `<div class="empty-state" style="margin:12px;"><p>재생 가능한 MP3 파일이 없습니다.</p><span>다른 음반을 선택해 주세요.</span></div>`;
        return;
    }
    const favSet = new Set(state.favorites.map((f) => f.videoId));
    state.archiveTracks.forEach((track, idx) => {
        els.archiveTrackList.appendChild(
            createTrackRow(track, favSet.has(track.videoId), () => {
                state.playQueue = [...state.archiveTracks];
                playTrack(track, idx);
            })
        );
    });
}

function playRelative(delta) {
    const queue = state.playQueue.length > 0 ? state.playQueue : state.tracks;
    if (queue.length === 0) return;
    const base = state.currentIndex >= 0 ? state.currentIndex : 0;
    const nextIndex = (base + delta + queue.length) % queue.length;
    playTrack(queue[nextIndex], nextIndex);
}

function updateTransportButtons() {
    const queue = state.playQueue.length > 0 ? state.playQueue : state.tracks;
    const enabled = queue.length > 1;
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

function toggleFavorite(track) {
    ensureSyncAuthOrPrompt("보관함 저장", () => {
        const snap = createSyncPatchSnapshot(state);
        const exists = state.favorites.some((f) => f.videoId === track.videoId);
        if (exists) {
            state.favorites = state.favorites.filter((f) => f.videoId !== track.videoId);
            pushSyncPatch({ removedFavoriteIds: [track.videoId] }, snap);
        } else {
            const entry = {
                videoId: track.videoId,
                source: track.source || "youtube",
                streamUrl: track.streamUrl || "",
                albumId: track.albumId || "",
                radioId: track.radioId || "",
                title: track.title,
                channelTitle: track.channelTitle || "",
                thumbnailUrl: track.thumbnailUrl || "",
                durationFormatted: track.durationFormatted || "",
                durationSeconds: track.durationSeconds || 0,
                viewCount: track.viewCount || 0,
                viewCountFormatted: track.viewCountFormatted || "",
                savedAt: new Date().toISOString()
            };
            state.favorites.unshift(entry);
            pushSyncPatch({ favorites: [entry] }, snap);
        }
        updateLibraryCounts();
        updateNowPlayingFavButton();
        renderTrackList();
        if (state.activeTab === "LATEST") renderLatestTrackList();
        if (state.activeTab === "FAVORITES") renderCatalog();
    });
}

init();
