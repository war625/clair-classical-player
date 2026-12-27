import crypto from "node:crypto";

const LEGACY_REDIS_KEY = "clair:user_data:v1";
const PROFILE_KEY_PREFIX = "clair:profile:v1:";
const MAX_HIDDEN = 500;
const MAX_FAVORITES = 500;
const MAX_CUSTOM = 200;
const MAX_CHECKLIST = 500;

function getRedisConfig() {
    const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "").trim().replace(/\/+$/, "");
    const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "").trim();
    return {
        configured: Boolean(url && token),
        url,
        token
    };
}

function cleanNickname(raw) {
    if (typeof raw !== "string") return "";
    const cleaned = raw.normalize("NFKC").replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();
    return cleaned.slice(0, 20);
}

function makeProfileId(nickname) {
    const norm = cleanNickname(nickname).toLowerCase();
    if (!norm) return "";
    return crypto.createHash("sha256").update(`clair:${norm}`).digest("hex").slice(0, 24);
}

function profileRedisKey(profileId) {
    return `${PROFILE_KEY_PREFIX}${profileId}`;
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

function sanitizeChecklist(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of list) {
        const id = str(raw, 64);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
        if (out.length >= MAX_CHECKLIST) break;
    }
    return out;
}

function mergeChecklist(existingList, incomingList, removedIds) {
    const removedSet = new Set(Array.isArray(removedIds) ? removedIds.map((x) => String(x || "")) : []);
    const seen = new Set();
    const out = [];
    for (const id of [...sanitizeChecklist(existingList), ...sanitizeChecklist(incomingList)]) {
        if (!id || removedSet.has(id) || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
        if (out.length >= MAX_CHECKLIST) break;
    }
    return out;
}

function normalizeDoc(raw, fallbackNickname = "") {
    const obj = raw && typeof raw === "object" ? raw : {};
    return {
        nickname: cleanNickname(obj.nickname) || cleanNickname(fallbackNickname),
        hiddenVideos: Array.isArray(obj.hiddenVideos) ? obj.hiddenVideos.map(sanitizeHidden).filter(Boolean).slice(0, MAX_HIDDEN) : [],
        favorites: Array.isArray(obj.favorites) ? obj.favorites.map(sanitizeFavorite).filter(Boolean).slice(0, MAX_FAVORITES) : [],
        customArtists: Array.isArray(obj.customArtists) ? obj.customArtists.map(sanitizeCustomArtist).filter(Boolean).slice(0, MAX_CUSTOM) : [],
        checklist: sanitizeChecklist(obj.checklist),
        createdAt: str(obj.createdAt, 40) || new Date().toISOString(),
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

async function readJsonKey(cfg, key) {
    const raw = await redisCommand(cfg, ["GET", key]);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

async function checkLegacyHasData(cfg) {
    const legacy = await readJsonKey(cfg, LEGACY_REDIS_KEY);
    if (!legacy || typeof legacy !== "object") return { hasLegacyData: false, counts: { hidden: 0, favorites: 0, custom: 0 } };
    const doc = normalizeDoc(legacy, "");
    const counts = {
        hidden: doc.hiddenVideos.length,
        favorites: doc.favorites.length,
        custom: doc.customArtists.length
    };
    const hasLegacyData = counts.hidden + counts.favorites + counts.custom > 0;
    return { hasLegacyData, counts, doc: hasLegacyData ? doc : null };
}

export default async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const cfg = getRedisConfig();

    if (!cfg.configured) {
        if (req.method === "GET") {
            return res.status(200).json({
                configured: false,
                profile: null,
                data: null,
                message: "Upstash Redis가 아직 연결되지 않았습니다."
            });
        }
        return res.status(503).json({
            configured: false,
            error: "Upstash Redis가 아직 연결되지 않았습니다."
        });
    }

    try {
        if (req.method === "GET") {
            const rawName = typeof req.query?.profile === "string" ? req.query.profile : "";
            const nickname = cleanNickname(rawName);
            if (!nickname) {
                const legacyInfo = await checkLegacyHasData(cfg);
                return res.status(200).json({
                    configured: true,
                    exists: false,
                    profile: null,
                    data: null,
                    hasLegacyData: legacyInfo.hasLegacyData,
                    legacyCounts: legacyInfo.counts
                });
            }

            const profileId = makeProfileId(nickname);
            const rawDoc = await readJsonKey(cfg, profileRedisKey(profileId));
            const exists = Boolean(rawDoc);
            const doc = exists
                ? normalizeDoc(rawDoc, nickname)
                : { nickname, hiddenVideos: [], favorites: [], customArtists: [], checklist: [], createdAt: null, updatedAt: null };

            const isEmpty = doc.hiddenVideos.length + doc.favorites.length + doc.customArtists.length === 0;
            const legacyInfo = isEmpty ? await checkLegacyHasData(cfg) : { hasLegacyData: false, counts: { hidden: 0, favorites: 0, custom: 0 } };

            return res.status(200).json({
                configured: true,
                exists,
                profile: { id: profileId, nickname: doc.nickname || nickname },
                data: doc,
                hasLegacyData: legacyInfo.hasLegacyData,
                legacyCounts: legacyInfo.counts
            });
        }

        if (req.method === "POST" || req.method === "PUT") {
            const body = typeof req.body === "string"
                ? JSON.parse(req.body || "{}")
                : (req.body && typeof req.body === "object" ? req.body : {});

            const nickname = cleanNickname(body.nickname);
            if (!nickname) {
                return res.status(400).json({
                    configured: true,
                    error: "별명을 1~20자로 입력해 주세요."
                });
            }

            const profileId = makeProfileId(nickname);
            const key = profileRedisKey(profileId);
            const action = typeof body.action === "string" ? body.action : "patch";

            if (action === "deleteProfile") {
                await redisCommand(cfg, ["DEL", key]);
                return res.status(200).json({
                    configured: true,
                    deleted: true,
                    profile: { id: profileId, nickname }
                });
            }

            const rawExisting = await readJsonKey(cfg, key);
            const exists = Boolean(rawExisting);
            const existing = exists
                ? normalizeDoc(rawExisting, nickname)
                : { nickname, hiddenVideos: [], favorites: [], customArtists: [], checklist: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };

            if (action === "createOrLoad") {
                if (!exists) {
                    await redisCommand(cfg, ["SET", key, JSON.stringify(existing)]);
                }
                const isEmpty = existing.hiddenVideos.length + existing.favorites.length + existing.customArtists.length === 0;
                const legacyInfo = isEmpty ? await checkLegacyHasData(cfg) : { hasLegacyData: false, counts: { hidden: 0, favorites: 0, custom: 0 } };
                return res.status(200).json({
                    configured: true,
                    created: !exists,
                    profile: { id: profileId, nickname: existing.nickname || nickname },
                    data: existing,
                    hasLegacyData: legacyInfo.hasLegacyData,
                    legacyCounts: legacyInfo.counts
                });
            }

            if (action === "migrateLegacy") {
                const legacyInfo = await checkLegacyHasData(cfg);
                if (!legacyInfo.hasLegacyData || !legacyInfo.doc) {
                    return res.status(200).json({
                        configured: true,
                        migrated: false,
                        profile: { id: profileId, nickname: existing.nickname || nickname },
                        data: existing
                    });
                }
                const updated = {
                    nickname: existing.nickname || nickname,
                    hiddenVideos: mergeById(existing.hiddenVideos, legacyInfo.doc.hiddenVideos, [], "videoId", "hiddenAt", MAX_HIDDEN),
                    favorites: mergeById(existing.favorites, legacyInfo.doc.favorites, [], "videoId", "savedAt", MAX_FAVORITES),
                    customArtists: mergeById(existing.customArtists, legacyInfo.doc.customArtists, [], "id", "", MAX_CUSTOM),
                    createdAt: existing.createdAt,
                    updatedAt: new Date().toISOString()
                };
                await redisCommand(cfg, ["SET", key, JSON.stringify(updated)]);
                return res.status(200).json({
                    configured: true,
                    migrated: true,
                    profile: { id: profileId, nickname: updated.nickname },
                    data: updated,
                    hasLegacyData: false
                });
            }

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
            const nextChecklist = mergeChecklist(existing.checklist, body.checklist, body.removedChecklistIds);

            const updated = {
                nickname: existing.nickname || nickname,
                hiddenVideos: nextHidden,
                favorites: nextFavs,
                customArtists: nextCustom,
                checklist: nextChecklist,
                createdAt: existing.createdAt,
                updatedAt: new Date().toISOString()
            };

            await redisCommand(cfg, ["SET", key, JSON.stringify(updated)]);
            return res.status(200).json({
                configured: true,
                profile: { id: profileId, nickname: updated.nickname },
                data: updated
            });
        }

        res.setHeader("Allow", "GET, POST, PUT");
        return res.status(405).json({ error: "허용되지 않는 요청 방식입니다." });
    } catch (err) {
        return res.status(500).json({
            configured: true,
            error: err?.message || "계정 동기화 중 오류가 발생했습니다."
        });
    }
}
