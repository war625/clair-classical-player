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

const ORCHESTRA_RE = /(?:Philharmonic|Philharmoniker|Symphony|Symphoniker|Orchestra|Orchester|Orchestre|Quartet|Quintet|Trio|Ensemble|Chamber|Consort|Sinfonieorchester|Symphonieorchester|Staatskapelle|Concertgebouw|Choir|Chorus|Academy of St\.?\s*Martin|Philharmonia|Collegium|Capella|Cappella)/i;
const CONDUCTOR_RE = /^(?:dir\.?|direttore|cond\.?|conducted\s+by|conductor|leitung|dirigent|direction|maestro)\s*[:.]?\s*(.+)$/i;

function classifyCredits(rawCredits) {
  const cleaned = String(rawCredits || "").trim();
  if (!cleaned) return { performer: "", soloists: "", orchestra: "", conductor: "" };

  // Split credit string on ";", "/", " · ", or commas outside instrument tags
  const tokens = cleaned
    .split(/\s*[;/·]\s*|,\s+(?![^()]*\))/)
    .map((s) => s.trim())
    .filter(Boolean);

  const soloList = [];
  const orchList = [];
  const condList = [];
  const instrumentHintRe = /^(?:pianoforte|piano|violino|violin|violoncello|cello|viola|flauto|flute|clarinetto|clarinet|chitarra|guitar|organo|organ|harpsichord|clavicembalo|soprano|mezzo-?soprano|alto|contralto|tenore|tenor|baritono|baritone|basso|bass|horn|corno|oboe|bassoon|fagotto|trumpet|tromba|harp|arpa)$/i;

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (instrumentHintRe.test(tok) && soloList.length > 0) {
      soloList[soloList.length - 1] = `${soloList[soloList.length - 1]} (${tok})`;
      continue;
    }
    const condMatch = tok.match(CONDUCTOR_RE);
    if (condMatch) {
      condList.push(condMatch[1].trim());
      continue;
    }
    if (ORCHESTRA_RE.test(tok)) {
      // Handle "Berlin Philharmonic cond. Karajan" inline inside one token
      const inlineCond = tok.match(/^(.*?)\s+(?:cond\.?|conducted\s+by|dir\.?|direttore|leitung)\s*[:.]?\s*(.+)$/i);
      if (inlineCond) {
        if (inlineCond[1].trim()) orchList.push(inlineCond[1].trim());
        if (inlineCond[2].trim()) condList.push(inlineCond[2].trim());
      } else {
        orchList.push(tok);
      }
      continue;
    }
    const inlineCondSolo = tok.match(/^(.*?)\s+(?:cond\.?|conducted\s+by|dir\.?|direttore|leitung)\s*[:.]?\s*(.+)$/i);
    if (inlineCondSolo) {
      if (inlineCondSolo[1].trim()) soloList.push(inlineCondSolo[1].trim());
      if (inlineCondSolo[2].trim()) condList.push(inlineCondSolo[2].trim());
      continue;
    }
    soloList.push(tok);
  }

  const soloists = soloList.join(", ");
  const orchestra = orchList.join(", ");
  const conductor = condList.join(", ");
  const performer = [soloists, orchestra, conductor].filter(Boolean).join(" · ") || cleaned;
  return { performer, soloists, orchestra, conductor };
}

const MOVEMENT_SEGMENT_RE = /^(?:deel\s+[ivxlcdm\d]+|mvt\.?\s*\d+|mov\.?\s*\d+|movt\.?\s*\d+|\d+\.?\s*satz\b|satz\s*\d+|i{1,3}v?\.?\s+(?:allegro|adagio|andante|presto|largo|moderato|vivace|lento|scherzo|finale|rondo|intermezzo|minuetto|menuetto|allegretto)|["“']?(?:intermezzo|trio|allegro|adagio|andante|presto|largo|moderato|vivace|lento|scherzo|finale|rondo|menuetto|minuetto|allegretto|animato|grave|maestoso|molto|cantabile|recitativo|aria|overture|ouverture|prelude|pr[eé]lude|fuga|fugue|coda)\b)/i;

function looksLikeMovementSegment(seg) {
  const s = String(seg || "").trim();
  if (!s) return false;
  if (ORCHESTRA_RE.test(s) && !/^trio\.\s*animato/i.test(s)) {
    // Wait: "Trio. Animato" is a movement marking, NOT a Trio ensemble!
    return false;
  }
  if (/^trio\.\s*[a-z]/i.test(s)) return true;
  if (MOVEMENT_SEGMENT_RE.test(s)) return true;
  // Unmatched leading or trailing double-quote from splitting inside a quoted movement name
  const quoteCount = (s.match(/["“”]/g) || []).length;
  if (quoteCount === 1 && /["“”]/.test(s)) return true;
  return false;
}

export function splitClassicalTitle(raw) {
  const cleaned = cleanRawTitle(raw);
  if (!cleaned || /^(?:yourclassical mpr-?|radio swiss classic|venice classic radio|all classical(?: radio)?|br-klassik|npo klassiek)$/i.test(cleaned)) {
    return { raw: "", composer: "", work: "", performer: "", soloists: "", orchestra: "", conductor: "" };
  }

  // "Composer - Work - [Movement...] - Performer / Orchestra" 또는 "Composer - Work" 패턴 파싱
  const parts = cleaned.split(/\s+[-–]\s+/).map((s) => s.trim()).filter(Boolean);
  let composer = "";
  let work = cleaned;
  let rawCredits = "";

  if (parts.length >= 3) {
    composer = parts[0];
    const workParts = [parts[1]];
    let creditStart = 2;
    while (creditStart < parts.length && looksLikeMovementSegment(parts[creditStart])) {
      workParts.push(parts[creditStart]);
      creditStart++;
    }
    work = workParts.join(" - ");
    rawCredits = parts.slice(creditStart).join(" · ");
  } else if (parts.length === 2) {
    composer = parts[0];
    work = parts[1];
  } else {
    // Handle "Ludwig van Beethoven: Symphony No. 5 in C Minor" colon format
    const colonMatch = cleaned.match(/^([^:]{3,42}):\s+(.+)$/);
    if (colonMatch && !/^(?:live|now playing|on air|encore)/i.test(colonMatch[1].trim())) {
      composer = colonMatch[1].trim();
      work = colonMatch[2].trim();
    }
  }

  // Venice Classic 등 제목 끝 괄호 "(Rudolf Buchbinder, pianoforte)" 형태 연주자 추출
  if (!rawCredits) {
    const parenMatch = work.match(/\(([^()]*(?:pianoforte|piano|violino|violin|violoncello|cello|flauto|flute|clarinetto|clarinet|chitarra|guitar|organo|organ|harpsichord|clavicembalo|soprano|tenore|tenor|baritono|baritone|basso|bass|direttore|dir\.?|cond\.?|conducted|leitung|orchestra|philharmonic|philharmoniker|symphony|quartet|ensemble|choir|chorus)[^()]*)\)\s*$/i);
    if (parenMatch) {
      rawCredits = parenMatch[1].trim();
      work = work.slice(0, parenMatch.index).trim();
    }
  }

  const classified = classifyCredits(rawCredits);
  // Fallback if orchestra appears directly in cleaned title without separate credits
  let orchestra = classified.orchestra;
  if (!orchestra && !rawCredits) {
    const orchMatch = cleaned.match(/([^,;|()]+(?:Philharmonic|Philharmoniker|Symphony|Orchestra|Orchester|Quartet|Ensemble|Chamber|Consort|Sinfonieorchester|Staatskapelle|Concertgebouw|Choir|Chorus|Academy of St\.?\s*Martin)[^,;|()]*)/i);
    if (orchMatch) orchestra = orchMatch[1].trim();
  }

  return {
    raw: cleaned,
    composer,
    work,
    performer: classified.performer,
    soloists: classified.soloists,
    orchestra,
    conductor: classified.conductor
  };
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
