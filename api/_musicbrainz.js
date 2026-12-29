// Free MusicBrainz classical work metadata enrichment (no API key required, polite rate limit + cache).
import { cleanComposerYears, cleanForeignWorkTitle } from "./_enWiki.js";

const MB_BASE = "https://musicbrainz.org/ws/2/work/";
const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app; https://github.com/war625/clair-classical-player)";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE = 300;
const MIN_INTERVAL_MS = 1100;

const mbCache = new Map();
let lastRequestAt = 0;

function escapeLucene(s) {
    return String(s || "").replace(/[+\-!(){}[\]^"~*?:\\/]/g, " ").replace(/\s+/g, " ").trim();
}

function getCache(key) {
    const entry = mbCache.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) {
        mbCache.delete(key);
        return undefined;
    }
    return entry.value;
}

function setCache(key, value) {
    if (mbCache.size >= MAX_CACHE) {
        const oldestKey = mbCache.keys().next().value;
        if (oldestKey) mbCache.delete(oldestKey);
    }
    mbCache.set(key, { savedAt: Date.now(), value });
}

export function buildMusicBrainzQuery({ composer = "", work = "", catalogue = "" }) {
    const c = escapeLucene(cleanComposerYears(composer));
    const w = escapeLucene(cleanForeignWorkTitle(work));
    const cat = escapeLucene(catalogue);
    const parts = [];
    if (w && w.length >= 4) parts.push(`work:${w.split(" ").slice(0, 5).join(" ")}`);
    else if (cat) parts.push(`alias:${cat}`);
    if (c) {
        const last = c.split(" ").slice(-1)[0];
        if (last && last.length >= 3) parts.push(`artist:${last}`);
    }
    if (parts.length === 0) return "";
    return parts.join(" AND ");
}

export function formatMusicBrainzWork(raw) {
    if (!raw || !raw.id || !raw.title) return null;
    const attrs = Array.isArray(raw.attributes) ? raw.attributes : [];
    const keyAttr = attrs.find((a) => String(a?.type || "").toLowerCase() === "key");
    const disamb = String(raw.disambiguation || "").trim();
    const type = String(raw.type || "").trim();
    return {
        mbid: raw.id,
        title: String(raw.title).trim(),
        type,
        key: keyAttr ? String(keyAttr.value || "").trim() : "",
        disambiguation: disamb.slice(0, 100),
        sourceUrl: `https://musicbrainz.org/work/${encodeURIComponent(raw.id)}`
    };
}

/**
 * Queries MusicBrainz for canonical classical work metadata (non-blocking, returns null on 503/timeout).
 */
export async function lookupMusicBrainzWork({ composer = "", work = "", catalogue = "" }, fetchImpl = fetch) {
    const query = buildMusicBrainzQuery({ composer, work, catalogue });
    if (!query) return null;

    const cached = getCache(query);
    if (cached !== undefined) return cached;

    const now = Date.now();
    if (now - lastRequestAt < MIN_INTERVAL_MS) {
        return null;
    }
    lastRequestAt = now;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2200);
    try {
        const url = `${MB_BASE}?fmt=json&limit=3&query=${encodeURIComponent(query)}`;
        const res = await fetchImpl(url, {
            signal: ctrl.signal,
            headers: {
                "User-Agent": UA,
                Accept: "application/json"
            }
        });
        if (!res.ok) {
            // Cache transient 503 briefly so we don't hammer MusicBrainz
            if (res.status === 503 || res.status === 429) {
                return null;
            }
            setCache(query, null);
            return null;
        }
        const json = await res.json();
        const works = Array.isArray(json?.works) ? json.works : [];
        const top = works.find((w) => Number(w?.score || 0) >= 80) || null;
        const formatted = formatMusicBrainzWork(top);
        setCache(query, formatted);
        return formatted;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}
