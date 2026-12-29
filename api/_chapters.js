// Extracts movement/chapter timestamps from YouTube snippet.description (0 extra quota).

const MAX_CHAPTERS = 40;

export function formatChapterTime(totalSeconds) {
    const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) {
        return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function parseTimeToken(token) {
    const parts = String(token || "").trim().split(":").map(Number);
    if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
    if (parts.length === 2) {
        const [m, s] = parts;
        if (s >= 60) return null;
        return m * 60 + s;
    }
    if (parts.length === 3) {
        const [h, m, s] = parts;
        if (m >= 60 || s >= 60) return null;
        return h * 3600 + m * 60 + s;
    }
    return null;
}

function cleanLabel(raw) {
    return String(raw || "")
        .replace(/^[\s\-–—|:·.,•*)\]]+/, "")
        .replace(/[\s\-–—|:·.,•*(\[]+$/, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 90);
}

/**
 * Extracts at least 2 valid ascending movement/chapter timestamps from a YouTube description.
 * @param {string} description
 * @param {number} [durationSeconds=0]
 * @returns {Array<{ label: string, seconds: number, timeLabel: string }>}
 */
export function extractYouTubeChapters(description = "", durationSeconds = 0) {
    const text = String(description || "");
    if (!text) return [];

    const maxSec = Number.isFinite(Number(durationSeconds)) && Number(durationSeconds) > 0
        ? Number(durationSeconds)
        : 0;

    const lines = text.split(/\r?\n/);
    const seenSeconds = new Set();
    const found = [];

    // Pattern 1: leading timestamp — "00:00 I. Allegro con brio" or "[12:34] 2악장 Adagio"
    const leadRe = /^\s*[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?\s*[-–—|:·.]?\s*(.+?)\s*$/;
    // Pattern 2: trailing timestamp — "I. Allegro con brio (00:00)" or "2악장 Adagio - 12:34"
    const trailRe = /^\s*(.+?)\s*(?:[-–—|:]\s*|[\[(])(\d{1,2}:\d{2}(?::\d{2})?)[\])]?\s*$/;

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.length > 160) continue;
        // Skip URLs or date lines
        if (/https?:\/\//i.test(line)) continue;

        let timeStr = "";
        let labelRaw = "";

        const mLead = line.match(leadRe);
        if (mLead) {
            timeStr = mLead[1];
            labelRaw = mLead[2];
        } else {
            const mTrail = line.match(trailRe);
            if (mTrail && !/^\d/.test(mTrail[1].replace(/^[IVXLCDM]+\.\s*/i, ""))) {
                labelRaw = mTrail[1];
                timeStr = mTrail[2];
            }
        }

        if (!timeStr) continue;
        const seconds = parseTimeToken(timeStr);
        if (seconds === null) continue;
        if (maxSec > 0 && seconds >= maxSec) continue;
        if (seenSeconds.has(seconds)) continue;

        const label = cleanLabel(labelRaw);
        if (!label || label.length < 2) continue;
        // Ignore pure numbers or clock times like "20:00 CET"
        if (/^(?:CET|CEST|UTC|GMT|EST|PST|KST|JST|AM|PM|LIVE|Uhr)\b/i.test(label)) continue;

        seenSeconds.add(seconds);
        found.push({
            label,
            seconds,
            timeLabel: formatChapterTime(seconds)
        });
    }

    found.sort((a, b) => a.seconds - b.seconds);
    if (found.length < 2) return [];
    return found.slice(0, MAX_CHAPTERS);
}
