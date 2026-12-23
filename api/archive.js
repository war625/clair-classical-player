import { findById } from "./_catalogData.js";

const ARCHIVE_SEARCH = "https://archive.org/advancedsearch.php";
const ARCHIVE_META = "https://archive.org/metadata";

function sanitizeSearchTerm(str) {
  return String(str || "")
    .replace(/[^\p{L}\p{N}\s.'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildArchiveQuery({ composer, soloist, orchestra, conductor, q }) {
  const parts = [];
  for (const id of [composer, soloist, orchestra, conductor]) {
    const item = findById(id);
    if (item) parts.push(sanitizeSearchTerm(item.queryTerm));
  }
  if (q && q.trim()) {
    parts.push(sanitizeSearchTerm(q));
  }
  const keyword = parts.join(" ").trim() || "beethoven symphony";
  // 오디오북(librivox) 제외, 순수 클래식 음반/연주 위주 검색
  return `mediatype:audio AND (${keyword}) AND NOT collection:librivoxaudio AND NOT title:audiobook AND NOT title:"little journeys" AND (subject:classical OR subject:symphony OR subject:concerto OR subject:piano OR subject:violin OR subject:orchestra OR subject:opera OR subject:baroque OR collection:audio_music)`;
}

function formatSeconds(sec) {
  const num = Math.max(0, Math.round(Number(sec) || 0));
  if (!num) return "";
  const h = Math.floor(num / 3600);
  const m = Math.floor((num % 3600) / 60);
  const s = num % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function parseLengthToSeconds(lengthVal) {
  if (!lengthVal) return 0;
  const str = String(lengthVal).trim();
  if (/^\d+(\.\d+)?$/.test(str)) return Math.round(Number(str));
  const parts = str.split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function cleanTrackTitle(file, fallbackIndex) {
  const raw = file.title || file.name || `Track ${fallbackIndex + 1}`;
  return String(raw)
    .replace(/\.(mp3|ogg|flac|m4a|wav)$/i, "")
    .replace(/^\d+[\s._-]+/, "")
    .replace(/_/g, " ")
    .trim();
}

function formatDownloadsKo(count) {
  const n = Number(count || 0);
  if (n >= 10_000) return `${(n / 10_000).toFixed(1)}만회`;
  if (n >= 1_000) return `${n.toLocaleString("ko-KR")}회`;
  return `${n}회`;
}

export default async function handler(req, res) {
  const { item = "", composer = "", soloist = "", orchestra = "", conductor = "", q = "" } = req.query || {};

  try {
    // 모드 1: 특정 음반(identifier)의 재생 가능한 MP3 트랙 목록 조회
    if (item && String(item).trim()) {
      const id = String(item).trim();
      if (!/^[A-Za-z0-9._-]+$/.test(id)) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(400).json({ error: "유효하지 않은 아카이브 ID입니다." });
      }

      const metaResp = await fetch(`${ARCHIVE_META}/${encodeURIComponent(id)}`);
      if (!metaResp.ok) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(metaResp.status).json({ error: "아카이브 음반 정보를 불러오지 못했습니다." });
      }

      const meta = await metaResp.json();
      const rawDesc = Array.isArray(meta.metadata?.description)
        ? meta.metadata.description.join(" ")
        : (meta.metadata?.description || "");
      const description = String(rawDesc)
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 420);
      const publisher = Array.isArray(meta.metadata?.publisher)
        ? meta.metadata.publisher.join(", ")
        : (meta.metadata?.publisher || "");
      const subjects = (Array.isArray(meta.metadata?.subject)
        ? meta.metadata.subject
        : (meta.metadata?.subject ? [meta.metadata.subject] : []))
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 6);
      const files = Array.isArray(meta.files) ? meta.files : [];
      const tracks = files
        .filter((f) => f && typeof f.name === "string" && /\.mp3$/i.test(f.name) && f.private !== "true")
        .filter((f) => !/(_64kb|_vbr)/i.test(f.name) || files.filter((x) => /\.mp3$/i.test(x.name)).length < 4)
        .map((f, idx) => {
          const durationSeconds = parseLengthToSeconds(f.length);
          const streamUrl = `https://archive.org/download/${encodeURIComponent(id)}/${f.name.split("/").map(encodeURIComponent).join("/")}`;
          return {
            trackId: `${id}::${idx}`,
            albumId: id,
            title: cleanTrackTitle(f, idx),
            artist: Array.isArray(meta.metadata?.creator)
              ? meta.metadata.creator.join(", ")
              : (meta.metadata?.creator || f.artist || "Internet Archive"),
            albumTitle: meta.metadata?.title || id,
            streamUrl,
            thumbnailUrl: `https://archive.org/services/img/${encodeURIComponent(id)}`,
            durationSeconds,
            durationFormatted: formatSeconds(durationSeconds)
          };
        })
        .slice(0, 60);

      res.setHeader("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=86400");
      return res.status(200).json({
        identifier: id,
        title: meta.metadata?.title || id,
        creator: Array.isArray(meta.metadata?.creator)
          ? meta.metadata.creator.join(", ")
          : (meta.metadata?.creator || ""),
        year: meta.metadata?.year || meta.metadata?.date || "",
        publisher,
        description,
        subjects,
        tracks
      });
    }

    // 모드 2: 작곡가/지휘자/오케스트라/키워드로 공개 클래식 명반 검색 (할당량 제한 없음!)
    const archiveQuery = buildArchiveQuery({ composer, soloist, orchestra, conductor, q });
    const url = new URL(ARCHIVE_SEARCH);
    url.searchParams.set("q", archiveQuery);
    url.searchParams.append("fl[]", "identifier");
    url.searchParams.append("fl[]", "title");
    url.searchParams.append("fl[]", "creator");
    url.searchParams.append("fl[]", "year");
    url.searchParams.append("fl[]", "downloads");
    url.searchParams.append("sort[]", "downloads desc");
    url.searchParams.set("rows", "24");
    url.searchParams.set("output", "json");

    const resp = await fetch(url);
    if (!resp.ok) {
      res.setHeader("Cache-Control", "no-store");
      return res.status(resp.status).json({ error: "Archive.org 검색 요청에 실패했습니다." });
    }

    const json = await resp.json();
    const docs = json?.response?.docs || [];
    const albums = docs.map((d) => ({
      identifier: d.identifier,
      title: Array.isArray(d.title) ? d.title[0] : (d.title || d.identifier),
      creator: Array.isArray(d.creator) ? d.creator.join(", ") : (d.creator || "Classic Archive"),
      year: d.year || "",
      downloads: Number(d.downloads || 0),
      downloadsFormatted: formatDownloadsKo(d.downloads || 0),
      thumbnailUrl: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`
    }));

    res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=86400");
    return res.status(200).json({
      query: q || [composer, soloist, orchestra, conductor].filter(Boolean).join(" ") || "beethoven symphony",
      albums
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      error: `Archive.org 통신 오류: ${err.message}`
    });
  }
}
