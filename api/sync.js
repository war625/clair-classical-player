import crypto from "node:crypto";

const REDIS_KEY = "clair:user_data:v1";
const MAX_HIDDEN = 500;
const MAX_FAVORITES = 500;
const MAX_CUSTOM = 200;

function getRedisConfig() {
    const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").trim().replace(/\/+$/, "");
    const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "").trim();
    const syncPass = (process.env.SYNC_PASS || "").trim();
    return {
        configured: Boolean(url && token),
        url,
        token,
        syncPass
    };
}

function safeEqual(a, b) {
    const bufA = Buffer.from(String(a || ""), "utf8");
    const bufB = Buffer.from(String(b || ""), "utf8");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

async function redisCommand(cfg, commandArgs) {
    const res = await fetch(cfg.url, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${cfg.token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(commandArgs)
    });
    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Redis 요청 실패 (${res.status}): ${text.slice(0, 120)}`);
    }
    const json = await res.json();
    if (json && json.error) {
        throw new Error(`Redis 오류: ${json.error}`);
    }
    return json ? json.result : null;
}

function str(val, max = 300) {
    return typeof val === "string" ? val.trim().slice(0, max) : "";
}

function num(val) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : 0;
}

function sanitizeHidden(item) {
    if (!item || typeof item !== "object") return null;
    const videoId = str(item.videoId, 64);
    if (!videoId) return null;
    return {
        videoId,
        title: str(item.title, 240),
        channelTitle: str(item.channelTitle, 140),
        thumbnailUrl: str(item.thumbnailUrl, 500),
        durationFormatted: str(item.durationFormatted, 32),
        hiddenAt: str(item.hiddenAt, 40) || new Date().toISOString()
    };
}

function sanitizeFavorite(item) {
    if (!item || typeof item !== "object") return null;
    const videoId = str(item.videoId, 160);
    if (!videoId) return null;
    return {
        videoId,
        source: str(item.source, 20) || "youtube",
        streamUrl: str(item.streamUrl, 600),
        albumId: str(item.albumId, 180),
        radioId: str(item.radioId, 64),
        title: str(item.title, 240),
        channelTitle: str(item.channelTitle, 140),
        thumbnailUrl: str(item.thumbnailUrl, 500),
        durationFormatted: str(item.durationFormatted, 32),
        durationSeconds: num(item.durationSeconds),
        viewCount: num(item.viewCount),
        viewCountFormatted: str(item.viewCountFormatted, 64),
        savedAt: str(item.savedAt, 40) || new Date().toISOString()
    };
}

function sanitizeCustomArtist(item) {
    if (!item || typeof item !== "object") return null;
    const id = str(item.id, 80);
    const category = str(item.category, 20);
    const nameKo = str(item.nameKo, 80);
    const queryTerm = str(item.queryTerm, 120);
    if (!id || !nameKo || !queryTerm) return null;
    if (!["COMPOSER", "SOLOIST", "ORCHESTRA", "CONDUCTOR"].includes(category)) return null;
    return {
        id,
        category,
        nameKo,
        nameEn: str(item.nameEn, 120) || queryTerm,
        queryTerm,
        subtitle: str(item.subtitle, 160),
        signature: str(item.signature, 200) || `직접 추가 · 검색어 "${queryTerm}"`,
        initials: str(item.initials, 8),
        accentColor: str(item.accentColor, 20) || "#8db38a",
        suggestedWorks: [],
        isCustom: true
    };
}

function normalizeDoc(raw) {
    const obj = raw && typeof raw === "object" ? raw : {};
    return {
        hiddenVideos: Array.isArray(obj.hiddenVideos) ? obj.hiddenVideos.map(sanitizeHidden).filter(Boolean).slice(0, MAX_HIDDEN) : [],
        favorites: Array.isArray(obj.favorites) ? obj.favorites.map(sanitizeFavorite).filter(Boolean).slice(0, MAX_FAVORITES) : [],
        customArtists: Array.isArray(obj.customArtists) ? obj.customArtists.map(sanitizeCustomArtist).filter(Boolean).slice(0, MAX_CUSTOM) : [],
        updatedAt: str(obj.updatedAt, 40) || new Date().toISOString()
    };
}

function mergeById(existingList, incomingList, removedIds, idField, dateField, limit) {
    const removedSet = new Set(Array.isArray(removedIds) ? removedIds.map((x) => String(x || "")) : []);
    const map = new Map();

    const add = (item) => {
        if (!item) return;
        const id = item[idField];
        if (!id || removedSet.has(id)) return;
        const prev = map.get(id);
        if (!prev) {
            map.set(id, item);
            return;
        }
        if (dateField) {
            const prevTime = Date.parse(prev[dateField] || "") || 0;
            const nextTime = Date.parse(item[dateField] || "") || 0;
            if (nextTime >= prevTime) map.set(id, item);
        }
    };

    for (const item of incomingList) add(item);
    for (const item of existingList) add(item);

    const out = Array.from(map.values());
    if (dateField) {
        out.sort((a, b) => (Date.parse(b[dateField] || "") || 0) - (Date.parse(a[dateField] || "") || 0));
    }
    return out.slice(0, limit);
}

async function readDoc(cfg) {
    const raw = await redisCommand(cfg, ["GET", REDIS_KEY]);
    if (!raw) {
        return { hiddenVideos: [], favorites: [], customArtists: [], updatedAt: null };
    }
    try {
        return normalizeDoc(JSON.parse(raw));
    } catch {
        return { hiddenVideos: [], favorites: [], customArtists: [], updatedAt: null };
    }
}

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const cfg = getRedisConfig();

    if (!cfg.configured) {
        if (req.method === "GET") {
            return res.status(200).json({
                configured: false,
                authRequired: Boolean(cfg.syncPass),
                data: null,
                message: "Upstash Redis가 아직 연결되지 않았습니다."
            });
        }
        return res.status(503).json({
            configured: false,
            error: "Upstash Redis가 아직 연결되지 않았습니다. Vercel 대시보드 Storage에서 Upstash Redis를 연결한 뒤 재배포해 주세요."
        });
    }

    if (cfg.syncPass) {
        const provided = req.headers["x-sync-key"] || "";
        if (!safeEqual(provided, cfg.syncPass)) {
            return res.status(401).json({
                configured: true,
                authRequired: true,
                error: "동기화 암호가 일치하지 않습니다."
            });
        }
    }

    try {
        if (req.method === "GET") {
            const doc = await readDoc(cfg);
            return res.status(200).json({
                configured: true,
                authRequired: Boolean(cfg.syncPass),
                data: doc
            });
        }

        if (req.method === "POST" || req.method === "PUT") {
            const body = typeof req.body === "string"
                ? JSON.parse(req.body || "{}")
                : (req.body && typeof req.body === "object" ? req.body : {});

            const existing = await readDoc(cfg);

            const incomingHidden = Array.isArray(body.hiddenVideos)
                ? body.hiddenVideos.map(sanitizeHidden).filter(Boolean)
                : [];
            const incomingFavs = Array.isArray(body.favorites)
                ? body.favorites.map(sanitizeFavorite).filter(Boolean)
                : [];
            const incomingCustom = Array.isArray(body.customArtists)
                ? body.customArtists.map(sanitizeCustomArtist).filter(Boolean)
                : [];

            const nextHidden = body.clearHidden === true
                ? incomingHidden.slice(0, MAX_HIDDEN)
                : mergeById(existing.hiddenVideos, incomingHidden, body.removedHiddenIds, "videoId", "hiddenAt", MAX_HIDDEN);

            const nextFavs = mergeById(existing.favorites, incomingFavs, body.removedFavoriteIds, "videoId", "savedAt", MAX_FAVORITES);
            const nextCustom = mergeById(existing.customArtists, incomingCustom, body.removedCustomIds, "id", "", MAX_CUSTOM);

            const updated = {
                hiddenVideos: nextHidden,
                favorites: nextFavs,
                customArtists: nextCustom,
                updatedAt: new Date().toISOString()
            };

            await redisCommand(cfg, ["SET", REDIS_KEY, JSON.stringify(updated)]);
            return res.status(200).json({
                configured: true,
                authRequired: Boolean(cfg.syncPass),
                data: updated
            });
        }

        res.setHeader("Allow", "GET, POST, PUT");
        return res.status(405).json({ error: "허용되지 않는 요청 방식입니다." });
    } catch (err) {
        return res.status(500).json({
            configured: true,
            error: err?.message || "서버 동기화 중 오류가 발생했습니다."
        });
    }
}
