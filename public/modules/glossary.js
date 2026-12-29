// Classical glossary highlighter (boundary-safe for 2-char Korean terms) + hybrid Wikipedia lookup.
import { CLASSICAL_GLOSSARY } from "../studyData.js?v=2";
import { escapeHtml, escapeAttr } from "./utils.js?v=1";

export const GLOSSARY_MAP = new Map(CLASSICAL_GLOSSARY.map((g) => [g.term, g]));

// Boundary rules prevent false positives like "단조로운" -> "단조", "화성시" -> "화성", "음악장" -> "악장"
const BOUNDARY_START_CHARS = `[\\s(\\[{'"“‘.,;:·\\-–—/]`;
const BOUNDARY_END_CHARS = `[\\s)\\]}'"”’.,;:·\\-–—/]`;
const KO_PARTICLES = `(?:은|는|이|가|을|를|의|에|에서|로|으로|와|과|도|만|부터|까지|처럼|보다|이며|이고|이나|이나마|이다|입니다|이었다|였다|이라는|라는|이란|란|적인|적|인)`;

function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isShortTerm(term) {
    return term.replace(/\s+/g, "").length <= 2;
}

const SHORT_TERMS = new Set(CLASSICAL_GLOSSARY.filter((g) => isShortTerm(g.term)).map((g) => g.term));
const GLOSSARY_REGEX = new RegExp(
    `(${CLASSICAL_GLOSSARY.map((g) => escapeRegex(g.term)).join("|")})`,
    "g"
);

function isValidBoundary(raw, startIdx, endIdx, term) {
    const prev = startIdx > 0 ? raw[startIdx - 1] : "";
    const after = raw.slice(endIdx);

    if (prev && new RegExp(BOUNDARY_START_CHARS).test(prev) === false) {
        // Reject when immediately glued after a Hangul syllable or ASCII letter/digit
        if (/[가-힣A-Za-z0-9]/.test(prev)) {
            return false;
        }
    }

    if (SHORT_TERMS.has(term)) {
        if (!after) return true;
        if (new RegExp(`^${BOUNDARY_END_CHARS}`).test(after)) return true;
        // Require particle to be followed by end/space/punctuation so "단조로운" ("로"+"운") doesn't match "단조로"
        const pm = after.match(new RegExp(`^${KO_PARTICLES}(?=$|${BOUNDARY_END_CHARS})`));
        return Boolean(pm);
    }

    return true;
}

export function renderGlossaryHighlightedHtml(text) {
    const raw = String(text || "");
    if (!raw) return "";
    const seen = new Set();
    let out = "";
    let lastIndex = 0;
    GLOSSARY_REGEX.lastIndex = 0;
    let m;
    while ((m = GLOSSARY_REGEX.exec(raw)) !== null) {
        const term = m[1];
        if (seen.has(term)) continue;
        if (!isValidBoundary(raw, m.index, m.index + term.length, term)) continue;
        seen.add(term);
        out += escapeHtml(raw.slice(lastIndex, m.index));
        out += `<button type="button" class="glossary-term" data-term="${escapeAttr(term)}" title="${escapeAttr(term)} 풀이 보기">${escapeHtml(term)}</button>`;
        lastIndex = m.index + term.length;
    }
    out += escapeHtml(raw.slice(lastIndex));
    return out;
}

const wikiTermCache = new Map();

export async function lookupGlossaryFromWiki(term) {
    const key = String(term || "").trim();
    if (!key) return { found: false };
    if (wikiTermCache.has(key)) return wikiTermCache.get(key);
    const res = await fetch(`/api/wiki?mode=glossary&term=${encodeURIComponent(key)}`);
    const data = await res.json().catch(() => ({ found: false }));
    if (res.ok && data) {
        wikiTermCache.set(key, data);
    }
    return data;
}
