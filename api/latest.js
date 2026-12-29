import { extractYouTubeCredits } from "./_credits.js";
import { extractYouTubeChapters } from "./_chapters.js";

const YOUTUBE_BASE = "https://www.googleapis.com/youtube/v3";

// 검증된 공식 클래식 채널의 업로드 재생목록(UU...) — search.list(100 units) 없이 1 unit/채널로 조회!
const OFFICIAL_CHANNELS = [
  { id: "berlin-phil", name: "베를린 필하모닉", badge: "오케스트라·홀", playlistId: "UUtRkmSO4PrhJ4TzNOmFIwjw" },
  { id: "dg", name: "Deutsche Grammophon", badge: "공식 음반사", playlistId: "UU34DbNyD_0t8tnOc5V38Big" },
  { id: "dw-classical", name: "DW Classical Music", badge: "방송·콩쿠르", playlistId: "UU_kqgIRwOD3XCZXXr4B6bPQ" },
  { id: "hr-sinfonie", name: "hr-Sinfonieorchester", badge: "오케스트라·홀", playlistId: "UUiyuYC0D4-AO0AonCfMifPQ" },
  { id: "warner", name: "Warner Classics", badge: "공식 음반사", playlistId: "UU1pfwysp1EC5P4qE-Eo97HA" },
  { id: "decca", name: "Decca Classics", badge: "공식 음반사", playlistId: "UUwWWbo90m_RsbjmrBCccvJQ" },
  { id: "medici", name: "medici.tv", badge: "방송·콩쿠르", playlistId: "UUx8Hvu3edWIwQhQZVvMT9aQ" }
];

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
  return Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60 + Number(match[3] || 0);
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

function pickThumbnail(thumbnails) {
  if (!thumbnails) return "";
  return (
    thumbnails.high?.url ||
    thumbnails.medium?.url ||
    thumbnails.default?.url ||
    ""
  );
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

  const { channel = "all", refresh = "false" } = req.query || {};
  const skipCache = refresh === "true";

  const targets =
    channel && channel !== "all"
      ? OFFICIAL_CHANNELS.filter((c) => c.id === channel)
      : OFFICIAL_CHANNELS;

  if (targets.length === 0) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({ error: "지원하지 않는 공식 채널입니다.", status: 400 });
  }

  const perChannelLimit = targets.length === 1 ? 50 : 8;

  try {
    // 1단계: 각 공식 채널 업로드 재생목록에서 최신 영상 ID 조회 (1 unit / 채널)
    const playlistResults = await Promise.all(
      targets.map(async (ch) => {
        const url = new URL(`${YOUTUBE_BASE}/playlistItems`);
        url.searchParams.set("part", "snippet,contentDetails");
        url.searchParams.set("playlistId", ch.playlistId);
        url.searchParams.set("maxResults", String(perChannelLimit));
        url.searchParams.set("key", apiKey);

        const resp = await fetch(url);
        if (!resp.ok) return [];
        const json = await resp.json();
        return (json.items || [])
          .map((item) => ({
            videoId: item?.contentDetails?.videoId,
            badge: ch.badge,
            sourceId: ch.id
          }))
          .filter((x) => Boolean(x.videoId));
      })
    );

    const idToMeta = new Map();
    for (const list of playlistResults) {
      for (const entry of list) {
        if (!idToMeta.has(entry.videoId)) {
          idToMeta.set(entry.videoId, entry);
        }
      }
    }

    const videoIds = [...idToMeta.keys()].slice(0, 50);
    if (videoIds.length === 0) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).json({
        channel,
        channels: OFFICIAL_CHANNELS.map(({ id, name, badge }) => ({ id, name, badge })),
        fetchedAt: new Date().toISOString(),
        tracks: []
      });
    }

    // 2단계: videos.list로 정확한 재생시간·조회수·임베드 가능 여부 확인 (1 unit)
    const videosUrl = new URL(`${YOUTUBE_BASE}/videos`);
    videosUrl.searchParams.set("part", "snippet,contentDetails,statistics,status");
    videosUrl.searchParams.set("id", videoIds.join(","));
    videosUrl.searchParams.set("key", apiKey);

    const videosResp = await fetch(videosUrl);
    if (!videosResp.ok) {
      const text = await videosResp.text();
      res.setHeader("Cache-Control", "no-store");
      const status = videosResp.status === 403 && text.includes("quotaExceeded") ? 429 : videosResp.status;
      return res.status(status).json({
        error: status === 429
          ? "오늘의 YouTube API 할당량을 초과했습니다."
          : `최신 명연주 조회에 실패했습니다 (HTTP ${videosResp.status}).`,
        status
      });
    }

    const videosJson = await videosResp.json();
    const tracks = (videosJson.items || [])
      .map((item) => {
        const snippet = item.snippet || {};
        const contentDetails = item.contentDetails || {};
        const stats = item.statistics || {};
        const status = item.status || {};
        const durationIso = contentDetails.duration || "";
        const durationSeconds = parseIsoDurationSeconds(durationIso);
        const viewCount = Number(stats.viewCount || 0);
        const likeCount = Number(stats.likeCount || 0);
        const meta = idToMeta.get(item.id);
        const ytTitle = decodeHtml(snippet.title || "");
        const ytChannel = decodeHtml(snippet.channelTitle || "");
        const credits = extractYouTubeCredits(ytTitle, ytChannel, snippet.description || "");
        const chapters = extractYouTubeChapters(snippet.description || "", durationSeconds);
        return {
          videoId: item.id,
          title: ytTitle,
          channelTitle: ytChannel,
          thumbnailUrl: pickThumbnail(snippet.thumbnails),
          publishedAt: snippet.publishedAt || "",
          durationIso,
          durationFormatted: formatDuration(durationIso),
          durationSeconds,
          viewCount,
          viewCountFormatted: formatViewCountKo(viewCount),
          likeCount,
          isVerifiedPro: true,
          proBadge: meta?.badge || "공식 채널",
          orchestra: credits.orchestra,
          conductor: credits.conductor,
          soloist: credits.soloist,
          chapters,
          sourceId: meta?.sourceId || "",
          embeddable: status.embeddable !== false
        };
      })
      // 2분(120초) 미만 Shorts·맛보기, 예고편/티저/미리듣기 및 임베드 불가 제외
      .filter((t) => {
        if (!t.videoId || !t.embeddable) return false;
        if (t.durationSeconds > 0 && t.durationSeconds < 120) return false;
        if (/\b(trailer|teaser|preview|excerpt|snippet|promo|sneak\s*peek|coming\s+soon|out\s+now|pre[\s-]?order|shorts)\b|예고편?|티저|미리\s*듣기|맛보기/i.test(t.title)) {
          return false;
        }
        if (t.durationSeconds > 0 && t.durationSeconds < 180 && /\b(clip|highlight|sample)\b|하이라이트|발췌|클립/i.test(t.title)) {
          return false;
        }
        return true;
      })
      // 최신 업로드순 정렬 (최대 50곡)
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
      .slice(0, 50);

    // 6시간 Vercel Edge CDN 캐시 (검색 할당량 0 소모!)
    res.setHeader(
      "Cache-Control",
      skipCache
        ? "no-store"
        : "public, s-maxage=21600, stale-while-revalidate=3600"
    );

    return res.status(200).json({
      channel,
      channels: OFFICIAL_CHANNELS.map(({ id, name, badge }) => ({ id, name, badge })),
      fetchedAt: new Date().toISOString(),
      tracks
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      error: `최신 명연주 통신 오류가 발생했습니다: ${err.message}`,
      status: 502
    });
  }
}
