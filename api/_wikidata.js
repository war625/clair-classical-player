// Free Wikidata QID-pinned classical work resolution + sitelinks direct jump + structured fact card (no API key required).
import {
    cleanComposerYears,
    cleanForeignWorkTitle,
    foldAccents,
    normalizeForeignWorkForEnSearch,
    stripMovementFromWorkTitle
} from "./_enWiki.js";

const WD_API = "https://www.wikidata.org/w/api.php";
const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app; https://github.com/war625/clair-classical-player)";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_CACHE = 300;

const wdCache = new Map();
const composerQidCache = new Map();

// Fast 0ms QID lookup for core classical composers (guarantees P86 exact entity match)
export const COMPOSER_QID_MAP = {
    "johann sebastian bach": "Q1339",
    "j. s. bach": "Q1339",
    "bach": "Q1339",
    "carl philipp emanuel bach": "Q107243",
    "c.p.e. bach": "Q107243",
    "johann christian bach": "Q106641",
    "j.c. bach": "Q106641",
    "ludwig van beethoven": "Q255",
    "beethoven": "Q255",
    "wolfgang amadeus mozart": "Q254",
    "mozart": "Q254",
    "joseph haydn": "Q7349",
    "franz joseph haydn": "Q7349",
    "haydn": "Q7349",
    "franz schubert": "Q7312",
    "schubert": "Q7312",
    "frederic chopin": "Q1268",
    "chopin": "Q1268",
    "johannes brahms": "Q7294",
    "brahms": "Q7294",
    "pyotr ilyich tchaikovsky": "Q7315",
    "piotr ilyitch tchaikovski": "Q7315",
    "tchaikovsky": "Q7315",
    "antonin dvorak": "Q172505",
    "dvorak": "Q172505",
    "antonio vivaldi": "Q1340",
    "vivaldi": "Q1340",
    "george frideric handel": "Q7302",
    "georg friedrich handel": "Q7302",
    "handel": "Q7302",
    "claude debussy": "Q4700",
    "debussy": "Q4700",
    "maurice ravel": "Q1178",
    "ravel": "Q1178",
    "gustav mahler": "Q7304",
    "mahler": "Q7304",
    "sergei rachmaninoff": "Q131861",
    "sergei rachmaninov": "Q131861",
    "rachmaninoff": "Q131861",
    "franz liszt": "Q41309",
    "liszt": "Q41309",
    "robert schumann": "Q7351",
    "schumann": "Q7351",
    "felix mendelssohn": "Q46096",
    "mendelssohn": "Q46096",
    "camille saint-saens": "Q150445",
    "saint-saens": "Q150445",
    "giuseppe verdi": "Q7317",
    "verdi": "Q7317",
    "giacomo puccini": "Q7311",
    "puccini": "Q7311",
    "richard wagner": "Q1511",
    "wagner": "Q1511",
    "igor stravinsky": "Q7314",
    "stravinsky": "Q7314",
    "sergei prokofiev": "Q49481",
    "prokofiev": "Q49481",
    "dmitri shostakovich": "Q80135",
    "shostakovich": "Q80135",
    "jean sibelius": "Q45682",
    "sibelius": "Q45682",
    "edvard grieg": "Q80621",
    "grieg": "Q80621",
    "edward elgar": "Q179631",
    "elgar": "Q179631",
    "gabriel faure": "Q104919",
    "faure": "Q104919",
    "gioachino rossini": "Q9726",
    "rossini": "Q9726",
    "georg philipp telemann": "Q76555",
    "telemann": "Q76555",
    "domenico scarlatti": "Q168482",
    "henry purcell": "Q964256",
    "claudio monteverdi": "Q53068",
    "niccolo paganini": "Q66075",
    "hector berlioz": "Q1151",
    "georges bizet": "Q56158",
    "anton bruckner": "Q81752",
    "richard strauss": "Q7306",
    "bela bartok": "Q83326",
    "francis poulenc": "Q153008",
    "erik satie": "Q188663",
    "gustav holst": "Q200297",
    "ralph vaughan williams": "Q207947",
    "tomaso albinoni": "Q174606",
    "arcangelo corelli": "Q164475",
    "luigi boccherini": "Q189766",
    "christoph willibald gluck": "Q130759",
    "carl maria von weber": "Q150767",
    "cesar franck": "Q50186",
    "modest mussorgsky": "Q132682",
    "nikolai rimsky-korsakov": "Q93227",
    "alexander borodin": "Q164004",
    "ottorino respighi": "Q193065",
    "alexander glazunov": "Q185040",
    "alexander scriabin": "Q189281",
    "johann nepomuk hummel": "Q155482",
    "johann pachelbel": "Q133602",
    "heinrich schutz": "Q157785",
    "dag wiren": "Q713978"
};

// Non-work Wikidata P31 classes to reject immediately
const REJECT_P31 = new Set([
    "Q5",       // human
    "Q482994",  // album
    "Q208569",  // studio album
    "Q209939",  // live album
    "Q222910",  // compilation album
    "Q134556",  // single
    "Q11424",   // film
    "Q5398426", // television series
    "Q7725634", // literary work
    "Q3305213", // painting
    "Q215380",  // musical group
    "Q42998",   // orchestra
    "Q4167410"  // Wikimedia disambiguation page
]);

const REJECT_DESC_RE = /\b(album|studio album|live album|compilation|single|film|movie|television|tv series|video game|novel|book|painting|painter|actor|politician|footballer|athlete|disambiguation|wikimedia|surname|family name|record label|concert tour|performing arts production)\b/i;

const KEY_ACCIDENTAL_MAP = {
    "sharp": "♯",
    "flat": "♭"
};

function getCache(key) {
    const entry = wdCache.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) {
        wdCache.delete(key);
        return undefined;
    }
    return entry.value;
}

function setCache(key, value) {
    if (wdCache.size >= MAX_CACHE) {
        const oldestKey = wdCache.keys().next().value;
        if (oldestKey) wdCache.delete(oldestKey);
    }
    wdCache.set(key, { savedAt: Date.now(), value });
}

async function defaultFetchJson(url, timeoutMs = 2400) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: ctrl.signal,
            headers: { "User-Agent": UA, Accept: "application/json" }
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export function formatWikidataKey(rawKey) {
    const s = String(rawKey || "").trim();
    if (!s) return "";
    if (/[가-힣]/.test(s)) return s;
    const m = s.match(/^([A-G])(?:-|\s)?(sharp|flat)?\s+(major|minor)$/i);
    if (!m) return s;
    const note = m[1].toUpperCase();
    const acc = m[2] ? (KEY_ACCIDENTAL_MAP[m[2].toLowerCase()] || "") : "";
    const mode = m[3].toLowerCase() === "major" ? "장조" : "단조";
    return `${note}${acc}${mode}`;
}

function extractYearFromClaims(claims, prop) {
    const list = claims?.[prop];
    if (!Array.isArray(list)) return "";
    for (const st of list) {
        const time = st?.mainsnak?.datavalue?.value?.time;
        const m = String(time || "").match(/^[+-]?(\d{4})-/);
        if (m && Number(m[1]) >= 1000 && Number(m[1]) <= 2030) {
            return `${m[1]}년`;
        }
    }
    return "";
}

function extractQids(claims, prop, limit = 4) {
    const list = claims?.[prop];
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const st of list) {
        const id = st?.mainsnak?.datavalue?.value?.id;
        if (id && !out.includes(id)) {
            out.push(id);
            if (out.length >= limit) break;
        }
    }
    return out;
}

function extractStrings(claims, prop, limit = 2) {
    const list = claims?.[prop];
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const st of list) {
        const v = st?.mainsnak?.datavalue?.value;
        if (typeof v === "string" && v.trim() && !out.includes(v.trim())) {
            out.push(v.trim());
            if (out.length >= limit) break;
        }
    }
    return out;
}

function extractWorkIds(text) {
    const s = String(text || "");
    const ids = { cat: null, opus: null, num: null };
    const hob = s.match(/\bHob\.?\s*([IVX]+)\s*[:/]\s*(\d+[a-z]?)\b/i);
    if (hob) {
        ids.cat = `HOB:${hob[1].toUpperCase()}:${hob[2].toLowerCase()}`;
    } else {
        const cat = s.match(/\b(BWV|HWV|RV|KV?|D|Wq|TWV|SWV|Sz|S|L|W\.?\s*[A-Z])\.?\s*:?\s*(\d{1,4})\b/i);
        if (cat) ids.cat = `${cat[1].toUpperCase().replace(/[^A-Z]/g, "").replace(/^KV$/, "K")}:${cat[2]}`;
    }
    const op = s.match(/\bop\.?\s*(\d{1,3})\b/i);
    if (op) ids.opus = op[1];
    const num = s.match(/\b(?:no\.?|nr\.?|n°|#)\s*(\d{1,3})\b/i);
    if (num) ids.num = num[1];
    return ids;
}

function extractKeySignature(text) {
    const s = String(text || "");
    const m = s.match(/\b([A-G])(?:-|\s)?(sharp|flat)?\s+(major|minor)\b/i);
    if (m) {
        const acc = m[2] ? m[2].toLowerCase() : "";
        return `${m[1].toUpperCase()}${acc}:${m[3].toLowerCase()}`;
    }
    const de = s.match(/(?:^|[\s,(])(Cis|Dis|Fis|Gis|Ais|Des|Es|Ges|As|B|H|[A-G])-(Dur|Moll)\b/i);
    if (de) {
        const raw = de[1].toLowerCase();
        const mode = de[2].toLowerCase() === "dur" ? "major" : "minor";
        const map = {
            cis: "Csharp", dis: "Dsharp", fis: "Fsharp", gis: "Gsharp", ais: "Asharp",
            des: "Dflat", es: "Eflat", ges: "Gflat", as: "Aflat", b: "Bflat", h: "B",
            c: "C", d: "D", e: "E", f: "F", g: "G", a: "A"
        };
        if (map[raw]) return `${map[raw]}:${mode}`;
    }
    return null;
}

function hasIdConflict(candidateText, queryText) {
    const q = extractWorkIds(queryText);
    const c = extractWorkIds(candidateText);
    if (q.cat && c.cat && q.cat.split(":")[0] === c.cat.split(":")[0] && q.cat !== c.cat) return true;
    if (q.opus && c.opus && q.opus !== c.opus) return true;
    if (q.num && c.num && q.num !== c.num) return true;
    const qKey = extractKeySignature(queryText);
    const cKey = extractKeySignature(candidateText);
    if (qKey && cKey && qKey !== cKey) return true;
    return false;
}

/**
 * Resolves a classical composer's Wikidata QID (0ms static map for major composers, cached API lookup for others).
 */
export async function resolveComposerQid(composerName = "", fetchJson = defaultFetchJson) {
    const clean = cleanComposerYears(composerName);
    if (!clean || clean.length < 3) return null;
    const key = foldAccents(clean).toLowerCase().replace(/\s+/g, " ").trim();
    if (COMPOSER_QID_MAP[key]) return COMPOSER_QID_MAP[key];
    // Try last name only if it's unambiguous in COMPOSER_QID_MAP (skip "bach" when full name was another Bach)
    if (!key.includes(" ")) {
        if (COMPOSER_QID_MAP[key]) return COMPOSER_QID_MAP[key];
    }
    if (composerQidCache.has(key)) return composerQidCache.get(key);

    const searchUrl = `${WD_API}?action=query&list=search&srnamespace=0&srlimit=3&format=json&srsearch=${encodeURIComponent(`haswbstatement:P31=Q5 ${clean} composer`)}`;
    const data = await fetchJson(searchUrl);
    const hits = Array.isArray(data?.query?.search) ? data.query.search : [];
    const lastFold = key.split(/\s+/).slice(-1)[0];
    let found = null;
    for (const h of hits) {
        const qid = String(h?.title || "").trim();
        if (!/^Q\d+$/.test(qid)) continue;
        const snip = foldAccents(String(h.snippet || "").replace(/<[^>]+>/g, " ")).toLowerCase();
        if (/\bcomposer\b/.test(snip) && (!lastFold || lastFold.length < 3 || snip.includes(lastFold) || hits.length === 1)) {
            found = qid;
            break;
        }
    }
    composerQidCache.set(key, found);
    return found;
}

export function buildWikidataQueries({ composer = "", work = "", catalogue = "", composerQid = "" }) {
    const comp = cleanComposerYears(composer);
    const compLast = comp ? comp.split(/\s+/).slice(-1)[0] : "";
    const baseWork = stripMovementFromWorkTitle(String(work || ""));
    const enWork = normalizeForeignWorkForEnSearch(baseWork).replace(/\s+/g, " ").trim();
    const cleanedWork = cleanForeignWorkTitle(baseWork);
    const cat = String(catalogue || "").trim();

    const queries = [];
    if (composerQid) {
        const pin = `haswbstatement:P86=${composerQid}`;
        if (cat) queries.push(`${pin} ${cat}`);
        if (enWork && enWork.length >= 4) {
            // For "Piano Concerto in G major" also allow keyboard concerto matches by dropping "Piano" if needed
            queries.push(`${pin} ${enWork}`);
            if (/^piano concerto\b/i.test(enWork)) {
                queries.push(`${pin} ${enWork.replace(/^piano concerto\b/i, "concerto")}`);
            }
        }
        if (cleanedWork && cleanedWork.length >= 4 && cleanedWork.toLowerCase() !== enWork.toLowerCase()) {
            queries.push(`${pin} ${cleanedWork}`);
        }
    } else {
        if (cat && compLast) queries.push(`${cat} ${compLast}`);
        if (enWork && enWork.length >= 4) queries.push(compLast ? `${enWork} ${compLast}` : enWork);
        if (cleanedWork && cleanedWork.length >= 4 && cleanedWork.toLowerCase() !== enWork.toLowerCase()) {
            queries.push(compLast ? `${cleanedWork} ${compLast}` : cleanedWork);
        }
    }
    return [...new Set(queries.map((q) => q.slice(0, 120).trim()).filter(Boolean))].slice(0, 2);
}

export function buildWikidataSummary(facts) {
    const parts = [];
    if (facts.composer && facts.genre) {
        parts.push(`${facts.composer}의 ${facts.genre} 작품입니다.`);
    } else if (facts.composer) {
        parts.push(`${facts.composer}의 클래식 작품입니다.`);
    } else if (facts.genre) {
        parts.push(`${facts.genre} 작품입니다.`);
    }

    const details = [];
    if (facts.catalogue) details.push(`작품번호 ${facts.catalogue}`);
    if (facts.key) details.push(`조성 ${facts.key}`);
    if (facts.instrumentation?.length) details.push(`편성 ${facts.instrumentation.join(" · ")}`);
    if (facts.year) details.push(`${facts.year} 작곡`);
    if (facts.premiere && facts.premiere !== facts.year) details.push(`${facts.premiere} 초연`);

    if (details.length) {
        parts.push(details.join(" / ") + ".");
    }
    const summary = parts.join(" ").trim();
    const fullParts = [summary];
    if (facts.description && !summary.includes(facts.description)) {
        fullParts.push(facts.description);
    }
    return {
        summary,
        fullText: fullParts.filter(Boolean).join(" ").trim()
    };
}

/**
 * Looks up a classical work in Wikidata pinned to the composer's exact QID (P86).
 * Returns { qid, sitelinks: { ko, en, de, fr, it }, card } or null.
 */
export async function resolveWorkViaWikidataQid({ composer = "", work = "", catalogue = "" }, fetchJson = defaultFetchJson) {
    if (!composer || (!work && !catalogue)) return null;
    const composerQid = await resolveComposerQid(composer, fetchJson);
    if (!composerQid) return null;

    const queries = buildWikidataQueries({ composer, work, catalogue, composerQid });
    if (!queries.length) return null;

    const cacheKey = `qid:${composerQid}|${queries[0].toLowerCase()}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) return cached;

    const result = await executeWikidataWorkSearch({ composer, work, catalogue, composerQid, queries }, fetchJson);
    setCache(cacheKey, result);
    return result;
}

/**
 * Backward-compatible helper returning only the formatted Wikidata card section (or null).
 */
export async function lookupWikidataWork({ composer = "", work = "", catalogue = "" }, fetchJson = defaultFetchJson) {
    const composerQid = composer ? await resolveComposerQid(composer, fetchJson) : null;
    const queries = buildWikidataQueries({ composer, work, catalogue, composerQid: composerQid || "" });
    if (!queries.length) return null;

    const cacheKey = `card:${composerQid || foldAccents(composer).toLowerCase()}|${queries[0].toLowerCase()}`;
    const cached = getCache(cacheKey);
    if (cached !== undefined) return cached;

    const res = await executeWikidataWorkSearch({ composer, work, catalogue, composerQid, queries }, fetchJson);
    const card = res?.card || null;
    setCache(cacheKey, card);
    return card;
}

async function executeWikidataWorkSearch({ composer = "", work = "", catalogue = "", composerQid = null, queries = [] }, fetchJson) {
    const compClean = cleanComposerYears(composer);
    const compLastFolded = compClean ? foldAccents(compClean.split(/\s+/).slice(-1)[0]).toLowerCase() : "";
    const normalizedWork = normalizeForeignWorkForEnSearch(stripMovementFromWorkTitle(String(work || "")));
    const workTokens = foldAccents(`${normalizedWork} ${work} ${catalogue}`)
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length >= 3 && !/^(the|and|for|from|aus|der|dem|des|mit|und|per|con|pour|avec|major|minor|dur|moll|no|nr|op|piano|klavier)$/.test(t));

    // 1. Full-text search candidate QIDs via MediaWiki CirrusSearch on Wikidata
    const candidateIds = [];
    for (const q of queries) {
        const searchUrl = `${WD_API}?action=query&list=search&srnamespace=0&srlimit=6&format=json&srsearch=${encodeURIComponent(q)}`;
        const data = await fetchJson(searchUrl);
        const hits = Array.isArray(data?.query?.search) ? data.query.search : [];
        for (const h of hits) {
            const qid = String(h?.title || "").trim();
            if (!/^Q\d+$/.test(qid)) continue;
            const snip = String(h.snippet || "").replace(/<[^>]+>/g, " ");
            if (REJECT_DESC_RE.test(snip)) continue;
            if (!candidateIds.includes(qid)) candidateIds.push(qid);
            if (candidateIds.length >= 6) break;
        }
        if (candidateIds.length >= 4) break;
    }

    if (!candidateIds.length) return null;

    // 2. Fetch claims, labels, AND sitelinks (ko/en/de/fr/it Wikipedia direct links!)
    const entitiesUrl = `${WD_API}?action=wbgetentities&format=json&ids=${candidateIds.slice(0, 5).join("|")}&props=labels|descriptions|claims|sitelinks&languages=ko|en&sitefilter=kowiki|enwiki|dewiki|frwiki|itwiki`;
    const entData = await fetchJson(entitiesUrl);
    const entities = entData?.entities || {};

    const validCandidates = [];
    const refQids = new Set();

    for (const qid of candidateIds.slice(0, 5)) {
        const ent = entities[qid];
        if (!ent || ent.missing !== undefined) continue;
        const claims = ent.claims || {};
        const p31 = extractQids(claims, "P31", 5);
        if (p31.some((id) => REJECT_P31.has(id))) continue;

        const descEn = ent.descriptions?.en?.value || "";
        if (REJECT_DESC_RE.test(descEn)) continue;

        const p86 = extractQids(claims, "P86", 2); // composer
        // If composerQid is pinned, REQUIRE P86 to contain composerQid!
        if (composerQid && !p86.includes(composerQid)) continue;

        const p136 = extractQids(claims, "P136", 2); // genre
        const p826 = extractQids(claims, "P826", 1); // tonality/key
        const p870 = extractQids(claims, "P870", 4); // instrumentation

        const hasMusicSignal = p86.length > 0 || p826.length > 0 || p870.length > 0 || /\b(symphony|concerto|sonata|quartet|quintet|trio|nocturne|prelude|etude|suite|overture|opera|cantata|mass|oratorio|composition|musical work|piece|sinfonia)\b/i.test(descEn);
        if (!hasMusicSignal) continue;

        for (const id of [...p86, ...p136, ...p826, ...p870, ...p31.slice(0, 1)]) {
            refQids.add(id);
        }
        validCandidates.push({ qid, ent, p31, p86, p136, p826, p870 });
    }

    if (!validCandidates.length) return null;

    // 3. Batch-resolve Korean & English labels for all referenced QIDs
    const labelMap = {};
    const refList = [...refQids].slice(0, 40);
    if (refList.length) {
        const lblUrl = `${WD_API}?action=wbgetentities&format=json&ids=${refList.join("|")}&props=labels&languages=ko|en`;
        const lblData = await fetchJson(lblUrl);
        for (const [id, item] of Object.entries(lblData?.entities || {})) {
            labelMap[id] = {
                ko: item?.labels?.ko?.value || "",
                en: item?.labels?.en?.value || ""
            };
        }
    }

    const pickLabel = (id) => labelMap[id]?.ko || labelMap[id]?.en || "";
    const queryCompareText = `${normalizedWork} ${work} ${catalogue}`;
    const queryKey = extractKeySignature(queryCompareText);

    // 4. Score & strictly verify candidates
    let best = null;
    let bestScore = -1;

    for (const cand of validCandidates) {
        const { qid, ent, p31, p86, p136, p826, p870 } = cand;
        const labelKo = ent.labels?.ko?.value || "";
        const labelEn = ent.labels?.en?.value || "";
        const descKo = ent.descriptions?.ko?.value || "";
        const descEn = ent.descriptions?.en?.value || "";
        const catalogCodes = extractStrings(ent.claims, "P528", 2);
        const keyEn = p826[0] ? (labelMap[p826[0]]?.en || "") : "";

        const combinedEn = `${labelEn} ${descEn} ${catalogCodes.join(" ")} ${keyEn}`;
        if (hasIdConflict(combinedEn, queryCompareText)) continue;

        // Composer name verification (when composerQid was not pinned)
        if (!composerQid && compLastFolded.length >= 3) {
            const composerLabels = p86.map((id) => `${labelMap[id]?.en || ""} ${labelMap[id]?.ko || ""}`).join(" ");
            const foldedCompLabels = foldAccents(composerLabels).toLowerCase();
            const foldedDesc = foldAccents(`${labelEn} ${descEn}`).toLowerCase();
            if (p86.length > 0) {
                if (!foldedCompLabels.includes(compLastFolded)) continue;
            } else if (!foldedDesc.includes(compLastFolded)) {
                continue;
            }
        }

        // Work token overlap verification
        const foldedCand = foldAccents(combinedEn).toLowerCase();
        const overlap = workTokens.filter((t) => foldedCand.includes(t)).length;
        if (workTokens.length > 0 && overlap === 0) continue;

        const year = extractYearFromClaims(ent.claims, "P571") || extractYearFromClaims(ent.claims, "P577");
        const premiere = extractYearFromClaims(ent.claims, "P1191");
        const keyRaw = p826[0] ? pickLabel(p826[0]) : "";
        const key = formatWikidataKey(keyRaw);
        const composerName = p86[0] ? pickLabel(p86[0]) : "";
        const rawP31En = labelMap[p31[0]]?.en || "";
        const isGenericP31 = /musical work|musical composition|musical series|group of musical|work\/composition|opus/i.test(rawP31En);
        const genre = (p136[0] && pickLabel(p136[0])) || (p31[0] && !isGenericP31 ? pickLabel(p31[0]) : "");
        const instrumentation = p870.map(pickLabel).filter(Boolean).slice(0, 4);
        const catCode = catalogCodes[0] || "";

        const sitelinks = {
            ko: ent.sitelinks?.kowiki?.title || "",
            en: ent.sitelinks?.enwiki?.title || "",
            de: ent.sitelinks?.dewiki?.title || "",
            fr: ent.sitelinks?.frwiki?.title || "",
            it: ent.sitelinks?.itwiki?.title || ""
        };
        const hasAnySitelink = Boolean(sitelinks.ko || sitelinks.en || sitelinks.de || sitelinks.fr || sitelinks.it);
        const factCount = [composerName, key, genre, year, premiere, instrumentation.length ? "y" : "", catCode].filter(Boolean).length;
        if (factCount < 2 && !hasAnySitelink) continue;

        const keyBonus = queryKey && extractKeySignature(combinedEn) === queryKey ? 12 : 0;
        const sitelinkBonus = sitelinks.ko ? 10 : (sitelinks.en ? 7 : (hasAnySitelink ? 5 : 0));
        const score = overlap * 10 + factCount * 3 + (p86.length ? 8 : 0) + keyBonus + sitelinkBonus + (labelKo ? 2 : 0);

        if (score > bestScore) {
            bestScore = score;
            const facts = {
                qid,
                title: labelKo || labelEn,
                description: descKo || "",
                composer: composerName,
                genre,
                key,
                year,
                premiere,
                instrumentation,
                catalogue: catCode
            };
            const { summary, fullText } = buildWikidataSummary(facts);
            const card = summary ? {
                kind: "work",
                title: facts.title,
                summary,
                fullText,
                thumbnailUrl: "",
                sourceName: "위키데이터",
                sourceUrl: `https://www.wikidata.org/wiki/${encodeURIComponent(qid)}`,
                facts
            } : null;

            best = { qid, sitelinks, card };
        }
    }

    return best;
}
