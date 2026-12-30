// Free EN -> KO translation helper for English Wikipedia fallback summaries.
// Primary: Google Translate gtx endpoint, Fallback: MyMemory API.

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE = 200;
const translateCache = new Map();

function getCached(key) {
    const entry = translateCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) {
        translateCache.delete(key);
        return null;
    }
    return entry.value;
}

function setCached(key, value) {
    if (translateCache.size >= MAX_CACHE) {
        const oldest = translateCache.keys().next().value;
        if (oldest) translateCache.delete(oldest);
    }
    translateCache.set(key, { savedAt: Date.now(), value });
}

async function fetchJsonWithTimeout(url, timeoutMs = 3000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

async function tryGoogleGtx(text, sourceLang, fetchJson) {
    const sl = sourceLang || "auto";
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=ko&dt=t&q=${encodeURIComponent(text)}`;
    const json = await fetchJson(url);
    if (!Array.isArray(json?.[0])) return "";
    const out = json[0].map((part) => (Array.isArray(part) ? (part[0] || "") : "")).join("").trim();
    return out;
}

async function tryMyMemory(text, sourceLang, fetchJson) {
    const sl = !sourceLang || sourceLang === "auto" ? "en" : sourceLang;
    const clipped = text.slice(0, 480);
    const url = `https://api.mymemory.translated.net/get?langpair=${encodeURIComponent(sl)}|ko&q=${encodeURIComponent(clipped)}`;
    const json = await fetchJson(url);
    const out = String(json?.responseData?.translatedText || "").trim();
    if (!out || out.length < 8 || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID LANGUAGE|PLEASE SELECT TWO DISTINCT/i.test(out)) return "";
    return out;
}

/**
 * Translates foreign-language (EN/DE/FR/IT) Wikipedia text into Korean.
 * @returns {Promise<{ text: string, translated: boolean }>}
 */
export async function translateToKo(rawText, sourceLang = "auto", fetchJson = fetchJsonWithTimeout) {
    const text = String(rawText || "").trim();
    if (!text) return { text: "", translated: false };
    // Already mostly Korean
    if (/[가-힣]{3,}/.test(text)) return { text, translated: false };

    const clipped = text.slice(0, 900);
    const cacheKey = `${sourceLang}:${clipped.slice(0, 200)}:${clipped.length}`;
    const hit = getCached(cacheKey);
    if (hit) return hit;

    let out = await tryGoogleGtx(clipped, sourceLang, fetchJson);
    if (!out || !/[가-힣]/.test(out)) {
        out = await tryMyMemory(clipped, sourceLang, fetchJson);
    }

    if (out && /[가-힣]/.test(out)) {
        const result = { text: out, translated: true };
        setCached(cacheKey, result);
        return result;
    }
    return { text, translated: false };
}

export async function translateEnToKo(rawText, fetchJson = fetchJsonWithTimeout) {
    return translateToKo(rawText, "en", fetchJson);
}
