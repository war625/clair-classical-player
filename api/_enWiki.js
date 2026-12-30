// English Wikipedia cross-language bridge: EN search -> langlinks=ko -> Korean title (or EN fallback summary).

const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app; https://github.com/war625/clair-classical-player)";

export function foldAccents(str = "") {
    return String(str || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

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
    let c = String(rawComposer || "")
        .replace(/\(\s*\d{3,4}\s*[-–—]\s*(?:\d{2,4})?\s*\)/g, " ")
        .replace(/\b(?:b|d|c|ca)\.\s*\d{3,4}\b/gi, " ")
        .replace(/\s+/g, " ")
        .trim();
    const commaFlip = c.match(/^([A-ZÀ-Ý][\p{L}'’-]{1,28}),\s+([A-ZÀ-Ý][\p{L}'’.\s-]{1,36})$/u);
    if (commaFlip) {
        c = `${commaFlip[2].trim()} ${commaFlip[1].trim()}`;
    }
    return c;
}

/**
 * Strips movement subtitles appended after ':' or ' - ' so work search targets the parent composition
 * (e.g. "Czech Suite, Op. 39: Finale (Furiant)" -> "Czech Suite, Op. 39").
 */
export function stripMovementFromWorkTitle(rawWork = "") {
    let s = String(rawWork || "")
        .replace(/\s*\{\+info:[^}]*\}\s*/gi, " ")
        .replace(/\s*\((?:Trascr?\.?|Arr\.?|Excerpt|Live|Remaster[^)]*)\)\s*/gi, " ")
        .trim();
    // German "Rondo aus der Sinfonia Concertante A-Dur" / "Arie aus 'Die Zauberflöte'" -> extract parent work
    const deFromMatch = s.match(/^(?:.{2,36}?)\s+aus\s+(?:der|dem|den)?\s*(.+)$/i);
    if (deFromMatch && deFromMatch[1].trim().length >= 5) {
        s = deFromMatch[1].trim();
    }
    // Strip " - deel II..." or " - I. Allegro..."
    s = s.replace(/\s+[-–]\s+(?:deel\s+[ivxlcdm\d]+|mvt\.?\s*\d+|mov\.?\s*\d+|\d+\.?\s*satz|(?:[ivx]{1,4}|\d{1,2})[.:]\s+|["“'].*["”']).*$/i, "");
    // Strip ": I. Allegro..." or ": Finale..." when prefix is >= 6 chars
    const colonIdx = s.indexOf(":");
    if (colonIdx >= 6) {
        const after = s.slice(colonIdx + 1).trim();
        if (/^(?:[ivx]{1,4}\b|\d{1,2}\b|act\b|acte\b|atto\b|scene\b|finale\b|allegro\b|adagio\b|andante\b|presto\b|largo\b|moderato\b|scherzo\b|rondo\b|menuet|minuet|intermezzo\b|overture\b|prelude\b|aria\b|gavotte\b|sarabande\b|gigue\b|romanza\b|romance\b)/i.test(after)) {
            s = s.slice(0, colonIdx).trim();
        }
    }
    return s.trim();
}

/**
 * Translates European classical genre/key phrasings into English while preserving Op./No./K./BWV/D. numbers
 * for high-precision first-pass English Wikipedia work search.
 */
export function normalizeForeignWorkForEnSearch(rawWork = "") {
    let s = stripMovementFromWorkTitle(rawWork)
        .replace(/['"“”‘’]/g, " ");
    const replacements = [
        [/\bconcerto\s+per\s+(?:pianoforte|fortepiano)(?:\s+e\s+orchestra)?\b/gi, "Piano Concerto"],
        [/\b(?:pianoconcert|klavierkonzert|concerto\s+pour\s+piano)\b/gi, "Piano Concerto"],
        [/\bconcerto\s+per\s+violino(?:\s+e\s+orchestra)?\b/gi, "Violin Concerto"],
        [/\b(?:vioolconcert|violinkonzert|concerto\s+pour\s+violon)\b/gi, "Violin Concerto"],
        [/\bconcerto\s+per\s+violoncello(?:\s+e\s+orchestra)?\b/gi, "Cello Concerto"],
        [/\b(?:celloconcert|cellokonzert|concerto\s+pour\s+violoncelle)\b/gi, "Cello Concerto"],
        [/\bconcerto\s+per\s+flauto(?:\s+e\s+orchestra)?\b/gi, "Flute Concerto"],
        [/\b(?:fluitconcert|fl[oö]tenkonzert)\b/gi, "Flute Concerto"],
        [/\bconcerto\s+per\s+clarinetto(?:\s+e\s+orchestra)?\b/gi, "Clarinet Concerto"],
        [/\b(?:klarinetconcert|klarinettenkonzert)\b/gi, "Clarinet Concerto"],
        [/\b(?:pianokwartet|klavierquartett|quatuor\s+avec\s+piano)\b/gi, "Piano Quartet"],
        [/\b(?:pianokwintet|klavierquintett|quintette\s+avec\s+piano)\b/gi, "Piano Quintet"],
        [/\b(?:pianotrio|klaviertrio)\b/gi, "Piano Trio"],
        [/\b(?:strijkkwartet|streichquartett|quatuor\s+[àa]\s+cordes|quartetto\s+per\s+archi)\b/gi, "String Quartet"],
        [/\b(?:strijkkwintet|streichquintett)\b/gi, "String Quintet"],
        [/\b(?:pianosonate|klaviersonate|sonata\s+per\s+pianoforte)\b/gi, "Piano Sonata"],
        [/\b(?:vioolsonate|violinsonate|sonata\s+per\s+violino)\b/gi, "Violin Sonata"],
        [/\b(?:cellosonate|sonata\s+per\s+violoncello)\b/gi, "Cello Sonata"],
        [/\b(?:sinfonie|symfonie)\b/gi, "Symphony"],
        [/\b(?:ouvert[uü]re|ouverture|obertura)\b/gi, "Overture"],
        [/\bnr\.?\s*(\d+)/gi, "No. $1"],
        [/\bkv\.?\s*(\d+)/gi, "K. $1"],
        [/\bin\s+([a-g])\s*kl\.?\s*t\.?/gi, (_, n) => `in ${n.toUpperCase()} minor`],
        [/\bin\s+([a-g])\s*gr\.?\s*t\.?/gi, (_, n) => `in ${n.toUpperCase()} major`],
        // German key notation (cis=C#, fis=F#, es=Eb, as=Ab, des=Db, ges=Gb, b=Bb, h=B)
        [/\b(cis|dis|fis|gis|ais|des|es|ges|as|b|h|[a-g])[- ]?(dur|moll)\b/gi, (_, note, mode) => {
            const keyMap = {
                cis: "C-sharp", dis: "D-sharp", fis: "F-sharp", gis: "G-sharp", ais: "A-sharp",
                des: "D-flat", es: "E-flat", ges: "G-flat", as: "A-flat",
                b: "B-flat", h: "B",
                c: "C", d: "D", e: "E", f: "F", g: "G", a: "A"
            };
            const enNote = keyMap[note.toLowerCase()] || note.toUpperCase();
            const enMode = mode.toLowerCase() === "dur" ? "major" : "minor";
            return `in ${enNote} ${enMode}`;
        }]
    ];
    for (const [re, rep] of replacements) {
        s = s.replace(re, rep);
    }
    return s.replace(/\s+/g, " ").trim();
}

export function cleanForeignWorkTitle(rawWork = "") {
    return stripMovementFromWorkTitle(rawWork)
        .replace(/['"“”‘’]/g, " ")
        .replace(/\((?:[^()]{0,40})\)\s*$/g, " ")
        .replace(/\b(?:op|no|nr|kv|k|bwv|rv|hwv|hob|sz|twv|trv|wq|woo|d|s|l|b)\.?\s*(?:[ivx]+:)?\d+[a-z]?(?:\s*(?:no|nr|#)\.?\s*\d+)?\b/gi, " ")
        .replace(/\b(?:per|for|pour|f[uü]r)\s+(?:chitarra|pianoforte|fortepiano|piano|violino|violin|violoncello|cello|flauto|flute|clarinetto|clarinet|organo|organ|orchestra|harpsichord|arpa|harp|voice|voce|soprano|tenor)(?:\s+(?:e|ed|and|et|und)\s+(?:orchestra|arpa|harp|pianoforte|piano|violino|violoncello))?\b/gi, " ")
        .replace(/\bin\s+(?:do|re|r[eé]|mi|fa|sol|la|si|[a-g](?:\s*(?:sharp|flat|diesis|bemolle))?)\s*(?:diesis|bemolle)?(?:\s+(?:maggiore|minore|major|minor|dur|moll|majeur|mineur)|(?=\s|$))/gi, " ")
        .replace(/\b(?:cis|dis|fis|gis|ais|des|es|ges|as|b|h|[a-g])[- ]?(?:dur|moll)\b/gi, " ")
        .replace(/\bin\s+[a-g]\s*(?:kl|gr)\.?\s*t\.?/gi, " ")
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

function isDisambiguationOrNameListExtract(extract = "") {
    const s = String(extract || "").trim();
    if (!s) return true;
    if (/may refer to:|can refer to:/i.test(s) && s.length < 320) return true;
    if (/\bis a (?:surname|family name|given name)\b/i.test(s.slice(0, 180))) return true;
    return false;
}

export async function enWikiFullIntro(title) {
    const t = String(title || "").trim();
    if (!t) return null;
    const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|pageimages|pageprops&ppprop=disambiguation&exintro=1&explaintext=1&exchars=700&piprop=thumbnail&pithumbsize=320&format=json&origin=*&titles=${encodeURIComponent(t)}`;
    const json = await fetchJson(url);
    const pages = Object.values(json?.query?.pages || {});
    if (!pages.length || pages[0].missing !== undefined) return null;
    const page = pages[0];
    if (page.pageprops && page.pageprops.disambiguation !== undefined) return null;
    const extract = String(page.extract || "").trim();
    if (!extract || isDisambiguationOrNameListExtract(extract)) return null;
    return {
        title: page.title || t,
        extract,
        thumbnailUrl: page.thumbnail?.source || "",
        sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(page.title || t).replace(/ /g, "_"))}`,
        sourceName: "영어 위키백과"
    };
}

function hasConflictingNumber(queryText, hitTitle) {
    const q = String(queryText || "");
    const t = String(hitTitle || "");
    // Catalogue number check: K. 454 must not match K. 331; Op. 39 must not match Op. 95
    for (const prefix of ["BWV", "HWV", "RV", "KV?", "Op\\.?", "D\\.?"]) {
        const re = new RegExp(`\\b(${prefix})\\s*(\\d{1,4})\\b`, "i");
        const qm = q.match(re);
        const tm = t.match(re);
        if (qm && tm && qm[2] !== tm[2]) return true;
    }
    // Work number check: "No. 15" must not match "No. 21"
    const qNo = q.match(/\b(?:no|nr)\.?\s*(\d{1,3})\b/i);
    const tNo = t.match(/\b(?:no|nr)\.?\s*(\d{1,3})\b/i);
    if (qNo && tNo && qNo[1] !== tNo[1]) return true;
    return false;
}

export function isClassicalEnCandidate(hit, composerName = "", workTitle = "", kind = "work", rawFullWork = "") {
    const titleStr = String(hit?.title || "");
    const snippetRaw = String(hit?.snippet || "").replace(/<[^>]+>/g, "");
    const titleFold = foldAccents(titleStr).toLowerCase();
    const textFold = foldAccents(`${titleStr} ${snippetRaw}`).toLowerCase();

    if (/\blist of compositions\b|\blist of works\b|\bdisambiguation\b|\bdiscography\b|\balbum\b|\bfilm\b|\bsoundtrack\b|\bvideo game\b|\btelevision series\b/i.test(titleStr)) {
        return false;
    }
    if (/\bis a (?:surname|family name|given name)\b/i.test(snippetRaw)) {
        return false;
    }

    const composerTokens = composerName.trim().split(/\s+/).filter(Boolean);
    const lastComposer = foldAccents(composerTokens.slice(-1)[0] || "").toLowerCase();
    const firstComposer = composerTokens.length >= 2 ? foldAccents(composerTokens[0]).toLowerCase() : "";

    if (kind === "work") {
        // Reject bare generic musical form pages like "Sonata", "Symphony", "Concerto", "Suite"
        if (/^(?:sonata|symphony|concerto|suite|overture|prelude|nocturne|etude|quartet|quintet|trio|opera|ballet|cantata|oratorio|mass|requiem|variations|rhapsody|serenade|divertimento|waltz|ballade)s?$/i.test(titleStr.trim())) {
            return false;
        }
        if (hasConflictingNumber(rawFullWork || workTitle, titleStr)) {
            return false;
        }
        // Reject composer biography page when kind === "work"
        if (composerName && titleFold === foldAccents(composerName).toLowerCase()) {
            return false;
        }
        if (workTitle) {
            const richNorm = normalizeForeignWorkForEnSearch(rawFullWork || workTitle);
            const cleaned = cleanForeignWorkTitle(richNorm) || cleanForeignWorkTitle(workTitle);
            const words = foldAccents(cleaned)
                .toLowerCase()
                .split(/\s+/)
                .filter((w) => w.length >= 4 && !/^(?:with|from|that|this|into|over|under|pour|avec|dans|della|degli|alla|dalla|minor|major)$/.test(w));
            if (words.length > 0 && !words.some((w) => titleFold.includes(w))) {
                return false;
            }
        }
        // When a composer is explicitly provided, require composer surname in either title or snippet
        if (lastComposer.length >= 4 && !textFold.includes(lastComposer)) {
            return false;
        }
    }

    if (kind === "composer" && composerName) {
        if (lastComposer.length >= 3 && !titleFold.includes(lastComposer)) {
            return false;
        }
        // Prevent homonym collisions like "Joe Locke" -> "John Locke" (philosopher/TV character)
        if (firstComposer.length >= 3) {
            const firstPrefix = firstComposer.slice(0, Math.min(4, firstComposer.length));
            if (!textFold.includes(firstPrefix)) {
                return false;
            }
        }
    }

    const hasMusicWord = /(composer|symphony|concerto|sonata|opera|quartet|quintet|trio|prelude|nocturne|etude|ballet|oratorio|cantata|mass|requiem|overture|guitarist|pianist|violinist|cellist|flutist|clarinetist|oboist|harpist|soprano|tenor|baritone|conductor|orchestra|ensemble|classical|work by|composition|divertiment|serenade|suite|variations|rhapsody|ballade|waltz|intermezzo|musician|vibraphonist)/i.test(textFold);
    const hasNonMusicBio = /\b(?:fictional character|politician|footballer|soccer player|basketball player|baseball player|chess player|philosopher|television series|tv series|novelist|manga|anime)\b/i.test(snippetRaw);
    if (hasNonMusicBio && !hasMusicWord) {
        return false;
    }
    const hasComposer = lastComposer.length >= 4 && textFold.includes(lastComposer);
    return hasMusicWord || (kind === "work" && hasComposer);
}

/**
 * Resolves a foreign-language work or composer via English Wikipedia.
 * Returns { koTitle, enFallback, kind } where koTitle takes priority when available.
 */
export async function resolveViaEnglishWiki({ rawComposer = "", rawWork = "", rawQuery = "" }) {
    const composer = cleanComposerYears(rawComposer);
    const richWork = normalizeForeignWorkForEnSearch(rawWork);
    const cleanWork = cleanForeignWorkTitle(richWork) || cleanForeignWorkTitle(rawWork);
    const queries = [];

    if (composer && richWork && richWork.length >= 3) {
        queries.push({ q: `${richWork} ${composer}`, kind: "work" });
    }
    if (composer && cleanWork && cleanWork.length >= 3 && cleanWork.toLowerCase() !== richWork.toLowerCase()) {
        queries.push({ q: `${cleanWork} ${composer}`, kind: "work" });
    }
    if (!composer && cleanWork && cleanWork.length >= 5) {
        queries.push({ q: cleanWork, kind: "work" });
    }
    if (composer && composer.length >= 3) {
        queries.push({ q: composer, kind: "composer" });
    }
    if (queries.length === 0 && rawQuery && rawQuery.trim().length >= 4) {
        const qNorm = normalizeForeignWorkForEnSearch(rawQuery);
        queries.push({ q: qNorm.slice(0, 70), kind: "work" });
    }

    let firstEnFallback = null;

    for (const item of queries.slice(0, 4)) {
        const hits = await enWikiSearch(item.q, 4);
        const filtered = hits.filter((h) =>
            isClassicalEnCandidate(h, composer, cleanWork || rawQuery, item.kind, rawWork || rawQuery)
        );
        if (!filtered.length) continue;

        for (const candidateHit of filtered.slice(0, 2)) {
            const koTitle = await enWikiLanglinkToKo(candidateHit.title);
            if (koTitle) {
                return { koTitle, enFallback: null, kind: item.kind, enTitle: candidateHit.title };
            }
            if (!firstEnFallback) {
                const intro = await enWikiFullIntro(candidateHit.title);
                if (intro) {
                    firstEnFallback = { ...intro, kind: item.kind };
                    break;
                }
            }
        }

        // If a work lookup already found an EN work article without KO, return it (don't overwrite work with composer bio!)
        if (firstEnFallback && firstEnFallback.kind === "work") {
            break;
        }
        if (item.kind === "work" && composer) continue;
        if (firstEnFallback) break;
    }

    return {
        koTitle: "",
        enFallback: firstEnFallback,
        kind: firstEnFallback?.kind || "work",
        enTitle: firstEnFallback?.title || ""
    };
}

const ORCH_GENERIC_WORDS = new Set([
    "the", "and", "for", "of", "in", "de", "la", "du", "des", "der", "die", "das",
    "orchestra", "symphony", "philharmonic", "philharmoniker", "symphoniker",
    "chamber", "radio", "national", "royal", "state", "festival", "ensemble",
    "quartet", "quintet", "trio", "choir", "chorus", "academy", "orchester",
    "orchestre", "music", "ancient", "baroque", "sinfonieorchester", "symphonieorchester",
    "piano", "string", "strings", "soloists", "solisten", "consort", "sinfonia", "sinfonietta"
]);

const BARE_EN_ENSEMBLE_TITLES = new Set([
    "orchestra", "symphony orchestra", "chamber orchestra", "string quartet",
    "piano quartet", "piano trio", "choir", "chorus", "wind ensemble", "early music",
    "baroque orchestra", "concert band"
]);

export function verifyEntityEnCandidate(hit, rawName, kind = "orchestra") {
    const clean = String(rawName || "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    const titleRaw = String(hit?.title || "");
    const snippetRaw = String(hit?.snippet || "").replace(/<[^>]+>/g, "");
    const titleFold = foldAccents(titleRaw).toLowerCase();
    const combinedFold = foldAccents(`${titleRaw} ${snippetRaw}`).toLowerCase();

    if (/\bdisambiguation\b|\blist of\b|\bdiscography\b|\balbum\b|\bfilm\b|\btelevision series\b/i.test(titleRaw)) return false;
    if (/\bis a (?:surname|family name|given name)\b/i.test(snippetRaw)) return false;

    if (kind === "orchestra") {
        if (BARE_EN_ENSEMBLE_TITLES.has(titleFold.trim())) return false;
        if (!/(orchestra|symphony|philharmonic|philharmoniker|quartet|quintet|trio|ensemble|consort|choir|chorus|staatskapelle|concertgebouw|academy|accademia|sinfonia|sinfonietta|orchester|orchestre|kammerphilharmonie|kammerorchester|barockorchester|baroque|camerata|capella|cappella|collegium|tonhalle|filarmonica|filharmonia|virtuosi|solisti|soloists|solisten|tafelmusik|concentus|giardino|florissants)/i.test(combinedFold)) {
            return false;
        }
        // Require distinctive city/name token overlap (e.g. "Detroit", "Skride", "Stuttgart")
        const distinctive = foldAccents(clean)
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((w) => w.length >= 4 && !ORCH_GENERIC_WORDS.has(w));
        if (distinctive.length > 0 && !distinctive.some((tok) => combinedFold.includes(tok))) {
            return false;
        }
        return true;
    }

    // Performer / conductor verification
    const hasMusicRole = /(conductor|pianist|fortepianist|violinist|cellist|violist|flutist|flautist|clarinetist|oboist|bassoonist|hornist|trumpeter|harpist|soprano|mezzo-soprano|contralto|countertenor|tenor|baritone|bass|guitarist|lutenist|organist|harpsichordist|musician|composer|orchestra|classical)/i.test(combinedFold);
    if (!hasMusicRole) return false;
    if (/\b(?:politician|footballer|basketball player|baseball player|chess player|philosopher|fictional character)\b/i.test(snippetRaw) && !/(conductor|pianist|violinist|cellist|soprano|tenor|baritone|classical)/i.test(snippetRaw)) {
        return false;
    }

    const parts = clean.split(/\s+/).filter(Boolean);
    const lastFold = foldAccents(parts.slice(-1)[0] || "").toLowerCase();
    const firstFold = parts.length >= 2 ? foldAccents(parts[0]).toLowerCase() : "";
    if (lastFold.length >= 3 && !titleFold.includes(lastFold)) {
        return false;
    }
    // Prevent same-surname confusion (e.g. "Julia Fischer" vs "Iván Fischer" vs "Bobby Fischer")
    if (firstFold.length >= 3) {
        const prefix = firstFold.slice(0, Math.min(4, firstFold.length));
        if (!combinedFold.includes(prefix)) {
            return false;
        }
    }
    return true;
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

    const hits = await enWikiSearch(clean, 4);
    if (!hits.length) return { koTitle: "", enFallback: null };

    for (const h of hits) {
        if (!verifyEntityEnCandidate(h, clean, kind)) continue;

        const koTitle = await enWikiLanglinkToKo(h.title);
        if (koTitle) return { koTitle, enFallback: null, enTitle: h.title };

        const intro = await enWikiFullIntro(h.title);
        if (intro) {
            return { koTitle: "", enFallback: { ...intro, kind }, enTitle: h.title };
        }
    }

    return { koTitle: "", enFallback: null };
}
