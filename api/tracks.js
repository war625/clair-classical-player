import { findById } from "./_catalogData.js";

const YOUTUBE_BASE = "https://www.googleapis.com/youtube/v3";
const VALID_ORDERS = new Set(["viewCount", "relevance", "date", "rating"]);
const VALID_DURATIONS = new Set(["any", "short", "medium", "long"]);

function decodeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

function parseIsoDurationSeconds(iso) {
  if (!iso) return 0;
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return 0;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function formatDuration(iso) {
  const total = parseIsoDurationSeconds(iso);
  if (!total) return "";
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function formatViewCountKo(count) {
  if (count >= 100_000_000) return `${(count / 100_000_000).toFixed(1)}억회`;
  if (count >= 10_000) {
    const man = count / 10_000;
    return man >= 100 ? `${man.toFixed(0)}만회` : `${man.toFixed(1)}만회`;
  }
  if (count >= 1_000) return `${count.toLocaleString("ko-KR")}회`;
  return `${count}회`;
}

function buildQuery({ composer, soloist, orchestra, conductor, q }) {
  const parts = [];
  for (const id of [composer, soloist, orchestra, conductor]) {
    const item = findById(id);
    if (item) parts.push(item.queryTerm);
  }
  if (q && q.trim()) {
    parts.push(q.trim().replace(/\s+/g, " "));
  }
  return parts.length > 0 ? parts.join(" ") : "classical music masterpiece orchestra";
}

function pickThumbnail(thumbnails) {
  if (!thumbnails) return "";
  return (
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    ""
  );
}

function mapErrorMessage(status, bodyText) {
  if (bodyText.includes("quotaExceeded") || bodyText.includes("dailyLimitExceeded")) {
    return {
      status: 429,
      message: "오늘의 YouTube API 할당량을 초과했습니다. 내일 다시 시도하거나 캐시된 목록을 감상해 주세요."
    };
  }
  if (bodyText.includes("keyInvalid") || bodyText.includes("API key not valid")) {
    return {
      status: 401,
      message: "YouTube API 키가 유효하지 않습니다. Vercel 환경변수(YOUTUBE_API_KEY)를 확인해 주세요."
    };
  }
  if (bodyText.includes("accessNotConfigured")) {
    return {
      status: 403,
      message: "Google Cloud 프로젝트에서 YouTube Data API v3가 아직 활성화되지 않았습니다."
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    message: `YouTube API 요청이 실패했습니다 (HTTP ${status}).`
  };
}

export default async function handler(req, res) {
  const apiKey = (process.env.YOUTUBE_API_KEY || "").trim();
  if (!apiKey) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({
      error: "YOUTUBE_API_KEY가 설정되지 않았습니다. Vercel 프로젝트 Settings > Environment Variables에 키를 등록해 주세요.",
      status: 400
    });
  }

  const {
    composer = "",
    soloist = "",
    orchestra = "",
    conductor = "",
    q = "",
    order: rawOrder = "viewCount",
    duration: rawDuration = "any",
    refresh = "false"
  } = req.query || {};

  const order = VALID_ORDERS.has(rawOrder) ? rawOrder : "viewCount";
  const duration = VALID_DURATIONS.has(String(rawDuration).toLowerCase())
    ? String(rawDuration).toLowerCase()
    : "any";
  const query = buildQuery({ composer, soloist, orchestra, conductor, q });
  const skipCache = refresh === "true";

  try {
    // 1단계: search.list (인기순 videoId 확보)
    const searchUrl = new URL(`${YOUTUBE_BASE}/search`);
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("videoCategoryId", "10");
    searchUrl.searchParams.set("videoEmbeddable", "true");
    searchUrl.searchParams.set("safeSearch", "moderate");
    searchUrl.searchParams.set("order", order);
    searchUrl.searchParams.set("maxResults", "18");
    searchUrl.searchParams.set("q", query);
    searchUrl.searchParams.set("key", apiKey);
    if (duration !== "any") {
      searchUrl.searchParams.set("videoDuration", duration);
    }

    const searchResp = await fetch(searchUrl);
    if (!searchResp.ok) {
      const text = await searchResp.text();
      const mapped = mapErrorMessage(searchResp.status, text);
      res.setHeader("Cache-Control", "no-store");
      return res.status(mapped.status).json({ error: mapped.message, status: mapped.status });
    }

    const searchJson = await searchResp.json();
    const videoIds = (searchJson.items || [])
      .map((item) => item?.id?.videoId)
      .filter(Boolean);

    if (videoIds.length === 0) {
      res.setHeader(
        "Cache-Control",
        skipCache ? "no-store" : "public, s-maxage=3600, stale-while-revalidate=3600"
      );
      return res.status(200).json({
        query,
        order,
        duration,
        cached: false,
        fetchedAt: new Date().toISOString(),
        tracks: []
      });
    }

    // 2단계: videos.list (조회수·재생시간 상세 정보 묶음 조회)
    const videosUrl = new URL(`${YOUTUBE_BASE}/videos`);
    videosUrl.searchParams.set("part", "snippet,contentDetails,statistics");
    videosUrl.searchParams.set("id", videoIds.join(","));
    videosUrl.searchParams.set("key", apiKey);

    const videosResp = await fetch(videosUrl);
    if (!videosResp.ok) {
      const text = await videosResp.text();
      const mapped = mapErrorMessage(videosResp.status, text);
      res.setHeader("Cache-Control", "no-store");
      return res.status(mapped.status).json({ error: mapped.message, status: mapped.status });
    }

    const videosJson = await videosResp.json();
    const tracks = (videosJson.items || [])
      .map((item) => {
        const snippet = item.snippet || {};
        const contentDetails = item.contentDetails || {};
        const stats = item.statistics || {};
        const durationIso = contentDetails.duration || "";
        const viewCount = Number(stats.viewCount || 0);
        const likeCount = Number(stats.likeCount || 0);
        return {
          videoId: item.id,
          title: decodeHtml(snippet.title || ""),
          channelTitle: decodeHtml(snippet.channelTitle || ""),
          thumbnailUrl: pickThumbnail(snippet.thumbnails),
          publishedAt: snippet.publishedAt || "",
          durationIso,
          durationFormatted: formatDuration(durationIso),
          durationSeconds: parseIsoDurationSeconds(durationIso),
          viewCount,
          viewCountFormatted: formatViewCountKo(viewCount),
          likeCount
        };
      })
      .filter((t) => Boolean(t.videoId));

    if (order === "viewCount") {
      tracks.sort((a, b) => b.viewCount - a.viewCount);
    }

    // Vercel Edge CDN에 7일 캐시 (YouTube search.list 일일 100회 할당량 보호)
    res.setHeader(
      "Cache-Control",
      skipCache
        ? "no-store"
        : "public, s-maxage=604800, stale-while-revalidate=86400"
    );

    return res.status(200).json({
      query,
      order,
      duration,
      cached: false,
      fetchedAt: new Date().toISOString(),
      tracks
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      error: `YouTube API 통신 중 오류가 발생했습니다: ${err.message}`,
      status: 502
    });
  }
}
