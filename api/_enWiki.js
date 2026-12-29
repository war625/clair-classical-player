// English Wikipedia cross-language bridge: EN search -> langlinks=ko -> Korean title (or EN fallback summary).

const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app; https://github.com/war625/clair-classical-player)";

async function fetchJson(url, timeoutMs = 4000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: ctrl.signal,
            headers: { "User-Agent": UA }
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export function cleanComposerYears(rawComposer = "") {
    return String(rawComposer || "")
        .replace(/\(\s*\d{3,4}\s*[-–—]\s*(?:\d{3,4})?\s*\)/g, " ")
        .replace(/\b(?:b|d|c|ca)\.\s*\d{3,4}\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function cleanForeignWorkTitle(rawWork = "") {
    return String(rawWork || "")
        .replace(/['"“”‘’]/g, " ")
        .replace(/\((?:[^()]{0,40})\)\s*$/g, " ")
        .replace(/\b(?:op|no|nr|kv|k|bwv|rv|hwv|woo|d|s|l)\.?\s*\d+[a-z]?(?:\s*(?:no|nr|#)\.?\s*\d+)?\b/gi, " ")
        .replace(/\b(?:per|for|pour|für)\s+(?:chitarra|pianoforte|piano|violino|violin|violoncello|cello|flauto|flute|clarinetto|clarinet|organo|organ|orchestra|harpsichord|voice|voce|soprano|tenor)\b/gi, " ")
        .replace(/\bin\s+(?:do|re|mi|fa|sol|la|si|[a-g](?:\s*(?:sharp|flat|diesis|bemolle))?)\s+(?:maggiore|minore|major|minor|dur|moll|majeur|mineur)\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export async function enWikiSearch(query, limit = 4) {
    const q = String(query || "").trim();
    if (!q || q.length < 3) return [];
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=${limit}&format=json&origin=*&srsearch=${encodeURIComponent(q)}`;
    const json = await fetchJson(url);
    return Array.isArray(json?.query?.search) ? json.query.search : [];
}

export async function enWikiLanglinkToKo(enTitle) {
    const title = String(enTitle || "").trim();
    if (!title) return "";
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=langlinks&lllang=ko&redirects=1&format=json&origin=*&titles=${encodeURIComponent(title)}`;
    const json = await fetchJson(url);
    const pages = Object.values(json?.query?.pages || {});
    if (!pages.length || pages[0].missing !== undefined) return "";
    return pages[0].langlinks?.[0]?.["*"] || "";
}

export async function enWikiFullIntro(title) {
    const t = String(title || "").trim();
    if (!t) return null;
    const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|pageimages&exintro=1&explaintext=1&exchars=700&piprop=thumbnail&pithumbsize=320&format=json&origin=*&titles=${encodeURIComponent(t)}`;
    const json = await fetchJson(url);
    const pages = Object.values(json?.query?.pages || {});
    if (!pages.length || pages[0].missing !== undefined) return null;
    const page = pages[0];
    const extract = String(page.extract || "").trim();
    if (!extract) return null;
    if (/may refer to:|can refer to:/i.test(extract) && extract.length < 260) return null;
    return {
        title: page.title || t,
        extract,
        thumbnailUrl: page.thumbnail?.source || "",
        sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(page.title || t).replace(/ /g, "_"))}`,
        sourceName: "영어 위키백과"
    };
}

export function isClassicalEnCandidate(hit, composerName = "", workTitle = "", kind = "work") {
    const titleStr = String(hit?.title || "");
    const titleLower = titleStr.toLowerCase();
    const text = `${titleStr} ${String(hit?.snippet || "").replace(/<[^>]+>/g, "")}`.toLowerCase();
    if (/\blist of compositions\b|\bdisambiguation\b|\balbum\b|\bfilm\b|\bvideo game\b/i.test(titleStr)) {
        return false;
    }
    if (kind === "work" && workTitle) {
        const words = cleanForeignWorkTitle(workTitle)
            .toLowerCase()
            .split(/\s+/)
            .filter((w) => w.length >= 4 && !/^(?:with|from|that|this|into|over|under|pour|avec|dans|della|degli|alla|dalla)$/.test(w));
        if (words.length > 0 && !words.some((w) => titleLower.includes(w))) {
            return false;
        }
    }
    if (kind === "composer" && composerName) {
        const last = composerName.trim().split(/\s+/).slice(-1)[0]?.toLowerCase() || "";
        if (last.length >= 4 && !titleLower.includes(last)) {
            return false;
        }
    }
    const lastComposer = composerName.trim().split(/\s+/).slice(-1)[0]?.toLowerCase() || "";
    const hasMusicWord = /(composer|symphony|concerto|sonata|opera|quartet|quintet|prelude|nocturne|etude|ballet|oratorio|cantata|mass|requiem|overture|guitarist|pianist|violinist|cellist|conductor|orchestra|classical music|work by|composition|divertiment|serenade|suite|variations|rhapsody|ballade|waltz)/i.test(text);
    const hasComposer = lastComposer.length >= 4 && text.includes(lastComposer);
    return hasMusicWord || hasComposer;
}

/**
 * Resolves a foreign-language work or composer via English Wikipedia.
 * Returns { koTitle, enFallback, kind } where koTitle takes priority when available.
 */
export async function resolveViaEnglishWiki({ rawComposer = "", rawWork = "", rawQuery = "" }) {
    const composer = cleanComposerYears(rawComposer);
    const cleanWork = cleanForeignWorkTitle(rawWork);
    const queries = [];

    if (composer && cleanWork && cleanWork.length >= 3) {
        queries.push({ q: `${cleanWork} ${composer}`, kind: "work" });
    }
    if (cleanWork && cleanWork.length >= 5) {
        queries.push({ q: cleanWork, kind: "work" });
    }
    if (composer && composer.length >= 3) {
        queries.push({ q: composer, kind: "composer" });
    }
    if (queries.length === 0 && rawQuery && rawQuery.trim().length >= 4) {
        queries.push({ q: cleanForeignWorkTitle(rawQuery) || rawQuery.trim().slice(0, 60), kind: "work" });
    }

    let firstEnFallback = null;

    for (const item of queries.slice(0, 3)) {
        const hits = await enWikiSearch(item.q, 3);
        const filtered = hits.filter((h) => isClassicalEnCandidate(h, composer, cleanWork || rawQuery, item.kind));
        if (!filtered.length) continue;

        const top = filtered[0];

        const koTitle = await enWikiLanglinkToKo(top.title);
        if (koTitle) {
            return { koTitle, enFallback: null, kind: item.kind, enTitle: top.title };
        }

        if (!firstEnFallback) {
            const intro = await enWikiFullIntro(top.title);
            if (intro) {
                firstEnFallback = { ...intro, kind: item.kind };
            }
        }
        // If a work lookup already found an EN article without KO, still try composer query for a KO bio!
        if (item.kind === "work" && composer) continue;
        break;
    }

    return { koTitle: "", enFallback: firstEnFallback, kind: firstEnFallback?.kind || "work", enTitle: firstEnFallback?.title || "" };
}

/**
 * Resolves any orchestra/ensemble or performer/conductor name via EN Wikipedia -> KO langlink (or EN fallback).
 */
export async function resolveEntityViaEnglishWiki(rawName, kind = "orchestra") {
    const clean = String(rawName || "")
        .replace(/\([^)]*\)/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 72);
    if (!clean || clean.length < 4) return { koTitle: "", enFallback: null };

    const hits = await enWikiSearch(clean, 3);
    if (!hits.length) return { koTitle: "", enFallback: null };

    const top = hits.find((h) => {
        const title = String(h?.title || "").toLowerCase();
        const snippet = String(h?.snippet || "").replace(/<[^>]+>/g, "").toLowerCase();
        if (/\bdisambiguation\b|\blist of\b|\balbum\b|\bfilm\b/.test(title)) return false;
        if (kind === "orchestra") {
            return /(orchestra|symphony|philharmonic|philharmoniker|quartet|quintet|ensemble|consort|choir|chorus|staatskapelle|concertgebouw|academy|sinfonia|orchester|orchestre)/i.test(`${title} ${snippet}`);
        }
        return /(conductor|pianist|violinist|cellist|violist|flutist|clarinetist|soprano|mezzo-soprano|tenor|baritone|bass|guitarist|organist|harpsichordist|musician|composer|orchestra|classical)/i.test(`${title} ${snippet}`);
    });
    if (!top) return { koTitle: "", enFallback: null };

    // Avoid unrelated pages: for performers require surname match in title
    if (kind === "performer") {
        const last = clean.split(/\s+/).slice(-1)[0].toLowerCase();
        if (last.length >= 4 && !String(top.title || "").toLowerCase().includes(last)) {
            return { koTitle: "", enFallback: null };
        }
    }

    const koTitle = await enWikiLanglinkToKo(top.title);
    if (koTitle) return { koTitle, enFallback: null, enTitle: top.title };

    const intro = await enWikiFullIntro(top.title);
    return { koTitle: "", enFallback: intro ? { ...intro, kind } : null, enTitle: top.title };
}
