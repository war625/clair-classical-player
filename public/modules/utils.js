// Shared pure utilities for Clair · 클래식 감상실

export function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function escapeAttr(str) {
    return escapeHtml(str);
}

export function formatRelativeTime(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const min = Math.floor(diffMs / 60000);
    if (min < 1) return "방금 전";
    if (min < 60) return `${min}분 전`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}시간 전`;
    const day = Math.floor(hr / 24);
    if (day === 1) return "어제";
    return `${day}일 전`;
}

export function isMobileViewport() {
    return window.matchMedia("(max-width: 768px)").matches;
}

export function readStorageJson(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch {
        return fallback;
    }
}

export function writeStorageJson(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // ignore quota errors
    }
}

export function readTimedCache(key, ttlMs) {
    const entry = readStorageJson(key, null);
    if (!entry || !entry.savedAt || Date.now() - entry.savedAt > ttlMs) {
        try { localStorage.removeItem(key); } catch {}
        return null;
    }
    return entry.data;
}

export function writeTimedCache(key, data) {
    writeStorageJson(key, { savedAt: Date.now(), data });
}
