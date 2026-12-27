const STREAM_MAP = {
  rsc: {
    name: "Radio Swiss Classic",
    url: "https://stream.srg-ssr.ch/srgssr/rsc_de/mp3/128",
    encoding: "utf-8"
  },
  wqxr: {
    name: "WQXR New York",
    url: "https://stream.wqxr.org/wqxr-web",
    jsonApi: "https://api.wnyc.org/api/v1/whats_on/wqxr/",
    encoding: "utf-8"
  },
  venice: {
    name: "Venice Classic Radio",
    url: "https://uk2.streamingpulse.com/ssl/vcr1",
    encoding: "latin1"
  },
  "br-klassik": {
    name: "BR-KLASSIK",
    url: "https://dispatcher.rndfnk.com/br/brklassik/live/mp3/mid",
    encoding: "utf-8"
  },
  "npo-klassiek": {
    name: "NPO Klassiek",
    url: "https://icecast.omroep.nl/radio4-bb-mp3",
    encoding: "latin1"
  },
  mpr: {
    name: "YourClassical MPR",
    url: "https://cms.stream.publicradio.org/cms.mp3",
    encoding: "utf-8"
  },
  "classic-fm": {
    name: "Classic FM UK",
    url: "https://media-ice.musicradio.com/ClassicFMMP3",
    encoding: "utf-8"
  },
  "fm-concerts": {
    name: "France Musique Concerts",
    url: "https://icecast.radiofrance.fr/francemusiqueconcertsradiofrance-midfi.mp3",
    encoding: "utf-8"
  },
  "fm-easy": {
    name: "France Musique Classic Easy",
    url: "https://icecast.radiofrance.fr/francemusiqueeasyclassique-midfi.mp3",
    encoding: "utf-8"
  },
  "all-classical": {
    name: "All Classical Radio",
    url: "https://allclassical-ice.streamguys.com/ac128kmp3",
    encoding: "utf-8"
  }
};

function decodeIcyBuffer(buf, preferredEncoding) {
    // Keep utf8 only if valid; Latin-1 fallback for European accents (Albéniz, española, etc.)
    const utf8 = buf.toString("utf8").replace(/\0+$/, "");
    if (preferredEncoding === "latin1" && utf8.includes("\ufffd")) {
      return buf.toString("latin1").replace(/\0+$/, "");
    }
    return utf8;
}

function cleanRawTitle(raw) {
  return String(raw || "")
    .replace(/\s*\{\+info:[^}]*\}\s*/gi, "")
    .replace(/\s+/g, " ")
    .replace(/^[-–—\s]+|[-–—\s]+$/g, "")
    .trim();
}

function splitClassicalTitle(raw) {
  const cleaned = cleanRawTitle(raw);
  if (!cleaned || /^yourclassical mpr-?$/i.test(cleaned)) {
    return { raw: "", composer: "", work: "", performer: "", soloists: "", orchestra: "", conductor: "" };
  }

  // "Composer - Work - Performer / Orchestra" 또는 "Composer - Work" 패턴 파싱
  const parts = cleaned.split(/\s+[-–]\s+/).map((s) => s.trim()).filter(Boolean);
  let composer = "";
  let work = cleaned;
  let performer = "";
  let orchestra = "";

  if (parts.length >= 3) {
    composer = parts[0];
    performer = parts.slice(2).join(" · ");
    work = parts[1];
  } else if (parts.length === 2) {
    composer = parts[0];
    work = parts[1];
  }

  // Venice Classic 등 제목 끝 괄호 "(Rudolf Buchbinder, pianoforte)" 형태 연주자 추출
  if (!performer) {
    const parenMatch = work.match(/\(([^()]*(?:pianoforte|piano|violino|violin|violoncello|cello|flauto|flute|clarinetto|clarinet|chitarra|guitar|organo|organ|harpsichord|clavicembalo|soprano|tenore|tenor|baritono|baritone|basso|bass|direttore|cond\.?|conducted|orchestra|philharmonic|symphony|quartet|ensemble|choir)[^()]*)\)\s*$/i);
    if (parenMatch) {
      performer = parenMatch[1].trim();
      work = work.slice(0, parenMatch.index).trim();
    }
  }

  // 괄호나 슬래시/세미콜론에 포함된 오케스트라/앙상블 키워드 추출
  const orchMatch = (performer || cleaned).match(/([^,;|()]+(?:Philharmonic|Philharmoniker|Symphony|Orchestra|Orchester|Quartet|Ensemble|Chamber|Consort|Sinfonieorchester|Staatskapelle|Concertgebouw|Choir|Chorus|Academy of St Martin)[^,;|()]*)/i);
  if (orchMatch) {
    orchestra = orchMatch[1].trim();
  }

  return { raw: cleaned, composer, work, performer, soloists: performer, orchestra, conductor: "" };
}

async function fetchWqxrJson(apiUrl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const resp = await fetch(apiUrl, {
      signal: ctrl.signal,
      headers: { "User-Agent": "ClairClassical/1.0" }
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const showTitle = data?.current_show?.title || "";
    const entry = data?.current_playlist_item?.catalog_entry;
    if (!entry) {
      return showTitle
        ? { liveAvailable: false, raw: "", composer: "", work: "", performer: "", showTitle }
        : null;
    }
    const composer = entry?.composer?.name || "";
    const work = entry?.title || "";
    const soloistList = Array.isArray(entry?.soloists)
      ? entry.soloists.map((s) => s?.musician?.name || s?.name).map((p) => String(p || "").trim()).filter(Boolean)
      : [];
    const orchestra = String(entry?.ensemble?.name || "").trim();
    const conductor = String(entry?.conductor?.name || "").trim();
    const soloists = soloistList.join(", ");
    const performer = [...soloistList, orchestra, conductor].filter(Boolean).join(", ");
    const raw = [composer, work].filter(Boolean).join(" - ");
    return {
      liveAvailable: Boolean(raw),
      raw,
      composer,
      work,
      performer,
      soloists,
      orchestra,
      conductor,
      showTitle
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchIcyMetadata(url, preferredEncoding) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: { "Icy-MetaData": "1", "User-Agent": "ClairClassical/1.0" }
    });
    const metaint = Number(resp.headers.get("icy-metaint") || 0);
    if (!metaint) {
      ctrl.abort();
      return null;
    }

    const reader = resp.body.getReader();
    let total = 0;
    const chunks = [];
    const maxBytes = metaint + 512;
    while (total < maxBytes) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.length;
    }
    ctrl.abort();

    const buf = Buffer.concat(chunks);
    if (buf.length <= metaint) return null;
    const metaLen = buf[metaint] * 16;
    if (metaLen === 0 || buf.length < metaint + 1 + metaLen) return null;

    const metaStr = decodeIcyBuffer(buf.subarray(metaint + 1, metaint + 1 + metaLen), preferredEncoding);
    const match = /StreamTitle='([\s\S]*?)';/.exec(metaStr) || /StreamTitle='([\s\S]*)'$/.exec(metaStr);
    const raw = match ? match[1] : "";
    const parsed = splitClassicalTitle(raw);
    return {
      liveAvailable: Boolean(parsed.raw),
      ...parsed,
      showTitle: ""
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  const station = String(req.query?.station || "").trim();
  const cfg = STREAM_MAP[station];
  if (!cfg) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(400).json({ error: "지원하지 않는 라디오 채널입니다." });
  }

  let info = null;
  if (cfg.jsonApi) {
    info = await fetchWqxrJson(cfg.jsonApi);
  }
  if (!info || !info.liveAvailable) {
    const icy = await fetchIcyMetadata(cfg.url, cfg.encoding);
    if (icy && icy.liveAvailable) {
      info = { ...icy, showTitle: info?.showTitle || icy.showTitle || "" };
    } else if (!info) {
      info = { liveAvailable: false, raw: "", composer: "", work: "", performer: "", showTitle: "" };
    }
  }

  res.setHeader("Cache-Control", "public, s-maxage=20, stale-while-revalidate=30");
  return res.status(200).json({
    station,
    stationName: cfg.name,
    fetchedAt: new Date().toISOString(),
    ...info
  });
}
