const STREAM_MAP = {
  rsc: {
    name: "Radio Swiss Classic",
    url: "https://stream.srg-ssr.ch/srgssr/rsc_de/mp3/128",
    encoding: "utf-8"
  },
  wqxr: {
    name: "WQXR New York",
    url: "https://stream.wqxr.org/wqxr-web",
    jsonKind: "wqxr",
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
    jsonKind: "npo",
    jsonApi: "https://www.npoklassiek.nl/api/tracks",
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
    jsonKind: "radiofrance",
    jsonApi: "https://api.radiofrance.fr/livemeta/pull/403",
    encoding: "utf-8"
  },
  "fm-easy": {
    name: "France Musique Classic Easy",
    url: "https://icecast.radiofrance.fr/francemusiqueeasyclassique-midfi.mp3",
    jsonKind: "radiofrance",
    jsonApi: "https://api.radiofrance.fr/livemeta/pull/401",
    encoding: "utf-8"
  },
  "fm-classiqueplus": {
    name: "France Musique Classique Plus",
    url: "https://icecast.radiofrance.fr/francemusiqueclassiqueplus-midfi.mp3",
    jsonKind: "radiofrance",
    jsonApi: "https://api.radiofrance.fr/livemeta/pull/402",
    encoding: "utf-8"
  },
  "fm-baroque": {
    name: "France Musique Baroque",
    url: "https://icecast.radiofrance.fr/francemusiquebaroque-midfi.mp3",
    jsonKind: "radiofrance",
    jsonApi: "https://api.radiofrance.fr/livemeta/pull/408",
    encoding: "utf-8"
  },
  "fm-opera": {
    name: "France Musique Opéra",
    url: "https://icecast.radiofrance.fr/francemusiqueopera-midfi.mp3",
    jsonKind: "radiofrance",
    jsonApi: "https://api.radiofrance.fr/livemeta/pull/409",
    encoding: "utf-8"
  },
  "all-classical": {
    name: "All Classical Radio",
    url: "https://allclassical-ice.streamguys.com/ac128kmp3",
    encoding: "utf-8"
  }
};

function repairUtf8Mojibake(str) {
  if (!str || !/[ÃÂ][\x80-\xbf]/.test(str)) return str;
  try {
    const fixed = Buffer.from(str, "latin1").toString("utf8");
    if (fixed && !fixed.includes("\ufffd")) return fixed;
  } catch { /* ignore */ }
  return str;
}

function decodeIcyBuffer(buf, preferredEncoding) {
  const utf8 = buf.toString("utf8").replace(/\0+$/, "");
  if (utf8.includes("\ufffd")) {
    return buf.toString(preferredEncoding === "latin1" ? "latin1" : "latin1").replace(/\0+$/, "");
  }
  return repairUtf8Mojibake(utf8);
}

function cleanRawTitle(raw) {
  return repairUtf8Mojibake(String(raw || ""))
    .replace(/\s*\{\+info:[^}]*\}\s*/gi, "")
    .replace(/\s+/g, " ")
    .replace(/^[-–—\s]+|[-–—\s]+$/g, "")
    .trim();
}

function cleanComposerDisplay(rawComposer) {
  let c = String(rawComposer || "")
    .replace(/\(\s*\d{3,4}\s*[-–—]\s*(?:\d{2,4})?\s*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Flip "Lastname, Firstname" (e.g. "Locke, Joe", "Beethoven, Ludwig van") -> "Firstname Lastname"
  const commaFlip = c.match(/^([A-ZÀ-Ý][\p{L}'’-]{1,28}),\s+([A-ZÀ-Ý][\p{L}'’.\s-]{1,36})$/u);
  if (commaFlip) {
    c = `${commaFlip[2].trim()} ${commaFlip[1].trim()}`;
  }
  return c;
}

const ORCHESTRA_RE = /(?:Philharmonic|Philharmoniker|Symphony|Symphoniker|Orchestra|Orchester|Orchestre|Orquesta|Orkiestra|Filarmonica|Filharmonia|Filharmonie|Quartet|Quartetto|Kwartet|Quintet|Kwintet|Sextet|Septet|Octet|Trio|Ensemble|Chamber|Kammerorchester|Kammerphilharmonie|Rundfunk-?Sinfonieorchester|Rundfunkorchester|Barockorchester|Tonhalle|Consort|Sinfonieorchester|Symphonieorchester|Sinfonietta|Sinfonia|Staatskapelle|Hofkapelle|Kapelle|Concertgebouw|Choir|Chorus|Coro|Chor\b|Academy of (?:St\.?\s*Martin|Ancient Music)|Accademia|Orchestra of the Age of Enlightenment|Philharmonia|Collegium|Capella|Cappella|Camerata|Tafelmusik|Concentus Musicus|Musica Antiqua|Giardino Armonico|Arts Florissants|Talens Lyriques|Concert Spirituel|Concert des Nations|Europa Galante|English Baroque Soloists|Monteverdi Choir|Gabrieli|Virtuosi|I Musici|Solisti|Soloists|Solisten|Kremerata)/i;

const LEADING_CONDUCTOR_RE = /^(?:dir\.|dir\b|direttore\b|cond\.|cond\b|conducted\s+by\b|conductor\b|leitung\b|ltg\.|ltg\b|dirigent\b|direction\b|chef\s+d['’]orchestre\b|maestro\b|o\.l\.v\.?|onder\s+leiding\s+van\b)\s*[:.]?\s*(.+)$/i;
const WORK_NOT_ORCH_RE = /\b(?:konzert|concerto|symphon(?:y|ie)\s+(?:no\.?|nr\.?|n°|#|\d|in\b)|sinfon(?:ie|ia)\s+(?:no\.?|nr\.?|n°|#|\d|in\b|concertante)|sonat(?:a|e)|ouvert[uü]re|overture|pr[eé]lude|nocturne|serenad|suite|f[üu]r\s+.*\bund\s+orchester|for\s+.*\band\s+orchestra|pour\s+.*\bet\s+orchestre|per\s+.*\be\s+orchestra|op\.?\s*\d+|kv?\.?\s*\d+|bwv\s*\d+|hob\.?\s*[ivx]+)\b/i;
const TRAILING_CONDUCTOR_ROLE_RE = /^(?:conductor|direttore|dirigent|direction|leitung|chef\s+d['’]orchestre|maestro)$/i;
const INLINE_CONDUCTOR_SPLIT_RE = /^(.*?)\s+(?:cond\.|cond\b|conducted\s+by\b|conductor\b|dir\.|dir\b|direttore\b|dirigent\b|direction\b|leitung\b|ltg\.|ltg\b|o\.l\.v\.?|onder\s+leiding\s+van\b)\s*[:.]?\s*(.+)$/i;

const INSTRUMENT_HINT_RE = /^(?:pianoforte|fortepiano|piano|violino|violin|violoncello|cello|viola|contrabbasso|double\s+bass|flauto|flute|ottavino|piccolo|clarinetto|clarinet|oboe|corno\s+inglese|english\s+horn|fagotto|bassoon|corno|horn|tromba|trumpet|trombone|tuba|arpa|harp|chitarra|guitar|liuto|lute|mandolino|mandolin|organo|organ|harpsichord|clavicembalo|cembalo|celesta|percussion|timpani|vibraphone|marimba|saxophone|recorder|blockfl[oö]te|viola\s+da\s+gamba|soprano|mezzo-?soprano|alto|contralto|countertenor|controtenore|tenore|tenor|baritono|baritone|basso|bass|voice|voce|vocal)$/i;

function classifyCredits(rawCredits) {
  const cleaned = String(rawCredits || "")
    .replace(/^\(+|\)+$/g, "")
    .trim();
  if (!cleaned) return { performer: "", soloists: "", orchestra: "", conductor: "" };

  // Split credit string on ";", "/", " · ", spaced hyphens " - ", or commas outside parentheses
  const tokens = cleaned
    .split(/\s*[;/·]\s*|\s+[-–]\s+|,\s+(?![^()]*\))/)
    .map((s) => s.replace(/^\(+|\)+$/g, "").trim())
    .filter(Boolean);

  const soloList = [];
  const orchList = [];
  const condList = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok) continue;

    // Trailing standalone conductor label after comma: "Christopher Hogwood, direttore" / "Claudio Abbado, conductor"
    if (TRAILING_CONDUCTOR_ROLE_RE.test(tok) && soloList.length > 0) {
      const prev = soloList.pop().replace(/\s*\([^)]*\)\s*$/, "").trim();
      if (prev) condList.push(prev);
      continue;
    }

    // Trailing standalone instrument label after comma: "Rudolf Buchbinder, pianoforte"
    if (INSTRUMENT_HINT_RE.test(tok) && soloList.length > 0) {
      soloList[soloList.length - 1] = `${soloList[soloList.length - 1]} (${tok})`;
      continue;
    }

    // Parenthetical conductor role on a single token: "Claudio Abbado (conductor)"
    const parenCond = tok.match(/^(.+?)\s*\(\s*(?:conductor|direttore|dirigent|direction|leitung|maestro)\s*\)$/i);
    if (parenCond) {
      condList.push(parenCond[1].trim());
      continue;
    }

    const condMatch = tok.match(LEADING_CONDUCTOR_RE);
    if (condMatch) {
      const name = condMatch[1].trim();
      if (name) condList.push(name);
      continue;
    }

    if (ORCHESTRA_RE.test(tok) && !WORK_NOT_ORCH_RE.test(tok)) {
      // Handle "Berlin Philharmonic cond. Karajan" or "Hollywood Studio Orchestra o.l.v. Hans Zimmer"
      const inlineCond = tok.match(INLINE_CONDUCTOR_SPLIT_RE);
      if (inlineCond) {
        if (inlineCond[1].trim()) orchList.push(inlineCond[1].trim());
        if (inlineCond[2].trim()) condList.push(inlineCond[2].trim());
      } else {
        orchList.push(tok);
      }
      continue;
    }

    const inlineCondSolo = tok.match(INLINE_CONDUCTOR_SPLIT_RE);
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

const MOVEMENT_SEGMENT_RE = /^(?:deel\s+[ivxlcdm\d]+|mvt\.?\s*\d+|mov\.?\s*\d+|movt\.?\s*\d+|\d+\.?\s*satz\b|satz\s*\d+|act\s+[ivx\d]+|acte\s+[ivx\d]+|atto\s+[ivx\d]+|(?:[ivx]{1,4}|\d{1,2})[.:]\s+\S+|["“']?(?:intermezzo|trio|allegro|adagio|andante|presto|largo|larghetto|moderato|vivace|lento|scherzo|finale|rondo|menuetto|minuetto|menuet|allegretto|animato|grave|maestoso|molto|cantabile|recitativo|aria|overture|ouverture|prelude|pr[eé]lude|fuga|fugue|coda|romanza|romance|gavotte|sarabande|gigue|allemande|courante|bourr[eé]e|cavatina|furiant|dumka)\b)/i;

function looksLikeMovementSegment(seg) {
  const s = String(seg || "").trim();
  if (!s) return false;
  // Fully quoted segment after work title (e.g. `"Maestro"`, `"Adagio"`) is a movement/cue title, never a performer
  if (/^(?:["“”][^"“”]{1,90}["“”]|['‘’][^'‘’]{1,90}['‘’])$/.test(s)) return true;
  if (/^trio[.:]\s*[a-z]/i.test(s)) return true;
  if (MOVEMENT_SEGMENT_RE.test(s)) return true;
  if (ORCHESTRA_RE.test(s)) return false;
  const quoteCount = (s.match(/["“”]/g) || []).length;
  if (quoteCount === 1 && /["“”]/.test(s)) return true;
  return false;
}

function splitTopLevelDashes(str) {
  const out = [];
  let depthParen = 0;
  let inQuote = false;
  let start = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '"' || ch === "“" || ch === "”") {
      inQuote = !inQuote;
    } else if (!inQuote && ch === "(") {
      depthParen++;
    } else if (!inQuote && ch === ")" && depthParen > 0) {
      depthParen--;
    } else if (
      depthParen === 0 &&
      !inQuote &&
      (ch === "-" || ch === "–") &&
      i > 0 &&
      i + 1 < str.length &&
      /\s/.test(str[i - 1]) &&
      /\s/.test(str[i + 1])
    ) {
      const seg = str.slice(start, i).trim();
      if (seg) out.push(seg);
      start = i + 1;
    }
  }
  const tail = str.slice(start).trim();
  if (tail) out.push(tail);
  return out;
}

const PAREN_CREDITS_HINT_RE = /\b(?:pianoforte|fortepiano|piano|violino|violin|violoncello|cello|viola|flauto|flute|clarinetto|clarinet|oboe|fagotto|bassoon|corno|horn|tromba|trumpet|trombone|arpa|harp|chitarra|guitar|liuto|lute|organo|organ|harpsichord|clavicembalo|cembalo|soprano|mezzo|contralto|countertenor|tenore|tenor|baritono|baritone|basso|bass|direttore|dir\.|dirigent|cond\.|conducted|conductor|leitung|ltg\.|o\.l\.v\.|orchestra|orchester|orchestre|philharmonic|philharmoniker|symphony|symphoniker|quartet|quartetto|quintet|trio|ensemble|consort|choir|chorus|coro|academy|accademia|camerata|capella|cappella|collegium|sinfonietta|virtuosi|solisti|soloists|solisten|staatskapelle|concertgebouw)\b/i;

function extractTrailingParenCredits(text) {
  const s = String(text || "").trim();
  if (!s.endsWith(")")) return { main: s, credits: "" };
  let depth = 0;
  let openIdx = -1;
  for (let i = s.length - 1; i >= 0; i--) {
    if (s[i] === ")") depth++;
    else if (s[i] === "(") {
      depth--;
      if (depth === 0) {
        openIdx = i;
        break;
      }
    }
  }
  if (openIdx <= 0) return { main: s, credits: "" };
  const inside = s.slice(openIdx + 1, -1).trim();
  if (!PAREN_CREDITS_HINT_RE.test(inside)) return { main: s, credits: "" };
  // Avoid stripping instrumentation part of a work title like "(for piano and orchestra)"
  if (/^(?:for|per|pour|f[uü]r|mit|with|con|arr\.?|transcr?\.?|orch\.?)\b/i.test(inside)) {
    return { main: s, credits: "" };
  }
  return {
    main: s.slice(0, openIdx).trim(),
    credits: inside
  };
}

const WORK_MARKER_RE = /\b(?:symphony|symphonie|sinfonie|concerto|konzert|sonata|sonate|quartet|quintet|trio|suite|overture|ouverture|prelude|pr[eé]lude|nocturne|etude|étude|waltz|valse|polonaise|mazurka|rhapsody|variations|serenade|divertimento|requiem|mass|missa|cantata|oratorio|opera|ballet|planets|seasons|op\.?\s*\d|no\.?\s*\d|nr\.?\s*\d|bwv\s*\d|kv?\.?\s*\d|rv\s*\d|hwv\s*\d|hob\.|d\.?\s*\d{2,4})\b/i;

function looksLikeCreditBlock(text) {
  const s = String(text || "").trim();
  if (!s) return false;
  if (ORCHESTRA_RE.test(s) || PAREN_CREDITS_HINT_RE.test(s)) return true;
  if (/[;/·]/.test(s)) return true;
  return false;
}

export function splitClassicalTitle(raw) {
  const cleaned = cleanRawTitle(raw);
  if (!cleaned || /^(?:yourclassical mpr-?|radio swiss classic|venice classic radio|all classical(?: radio)?|br-klassik|npo klassiek|classic fm|bart[oó]k r[aá]di[oó])$/i.test(cleaned)) {
    return { raw: "", composer: "", work: "", performer: "", soloists: "", orchestra: "", conductor: "" };
  }

  // 1) Extract trailing "(Performer, instrument - Orchestra - Conductor, direttore)" BEFORE dash-splitting
  const extractedParen = extractTrailingParenCredits(cleaned);
  const mainBody = extractedParen.main;
  let rawCredits = extractedParen.credits;

  // 2) Split top-level " - " / " – " outside parentheses and quotes
  const parts = splitTopLevelDashes(mainBody);
  let composer = "";
  let work = mainBody;

  if (parts.length >= 3) {
    // Check if parts[0] itself is "Composer: Work" followed by movements/credits
    const leadingColon = parts[0].match(/^([^:]{3,42}):\s+(.+)$/);
    if (leadingColon && !WORK_MARKER_RE.test(leadingColon[1]) && looksLikeCreditBlock(parts.slice(1).join(" · "))) {
      composer = leadingColon[1].trim();
      work = leadingColon[2].trim();
      rawCredits = [parts.slice(1).join(" · "), rawCredits].filter(Boolean).join(" · ");
    } else {
      composer = parts[0];
      const workParts = [parts[1]];
      let creditStart = 2;
      while (creditStart < parts.length && looksLikeMovementSegment(parts[creditStart])) {
        workParts.push(parts[creditStart]);
        creditStart++;
      }
      work = workParts.join(" - ");
      const extraCredits = parts.slice(creditStart).join(" · ");
      rawCredits = [extraCredits, rawCredits].filter(Boolean).join(" · ");
    }
  } else if (parts.length === 2) {
    // Mixed "Composer: Work - Performer; Orchestra" format
    const leadingColon = parts[0].match(/^([^:]{3,45}):\s+(.+)$/);
    if (leadingColon && !WORK_MARKER_RE.test(leadingColon[1]) && (looksLikeCreditBlock(parts[1]) || !WORK_MARKER_RE.test(parts[1]))) {
      composer = leadingColon[1].trim();
      work = leadingColon[2].trim();
      rawCredits = [parts[1], rawCredits].filter(Boolean).join(" · ");
    } else if (WORK_MARKER_RE.test(parts[0]) && !WORK_MARKER_RE.test(parts[1]) && /^[A-ZÀ-Ý][\p{L}'’.-]+(?:\s+[\p{L}'’.-]+){1,3}$/u.test(parts[1])) {
      // Reversed "Work - Composer" format
      work = parts[0];
      composer = parts[1];
    } else {
      composer = parts[0];
      work = parts[1];
    }
  } else {
    // Check MPR-style unspaced hyphen "Work: Movement-Firstname Lastname" (e.g. "The Planets: Jupiter-Gustav Holst")
    const mprHyphen = mainBody.match(/^(.{4,90}?)-([A-ZÀ-Ý][\p{L}'’]+(?:\s+(?:van|von|de|del|da|di|la|le|saint|st\.?|[A-ZÀ-Ý][\p{L}'’.-]+)){1,3})$/u);
    if (mprHyphen && !/\b(?:Saint|Rimsky|Villa|Mendelssohn| Rachmaninoff)$/i.test(mprHyphen[1])) {
      work = mprHyphen[1].trim();
      composer = mprHyphen[2].trim();
    } else {
      // Handle "Ludwig van Beethoven: Symphony No. 5 in C Minor" colon format
      const colonMatch = mainBody.match(/^([^:]{3,45}):\s+(.+)$/);
      if (colonMatch && !/^(?:live|now playing|on air|encore)$/i.test(colonMatch[1].trim()) && !WORK_MARKER_RE.test(colonMatch[1])) {
        composer = colonMatch[1].trim();
        work = colonMatch[2].trim();
      }
    }
  }

  // Secondary check if work still has a trailing performer parenthetical
  if (!rawCredits && work.endsWith(")")) {
    const inner = extractTrailingParenCredits(work);
    if (inner.credits) {
      work = inner.main;
      rawCredits = inner.credits;
    }
  }

  composer = cleanComposerDisplay(composer);

  const classified = classifyCredits(rawCredits);
  const orchestra = classified.orchestra;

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
    const composer = cleanComposerDisplay(entry?.composer?.name || "");
    const work = entry?.title || "";
    const soloistList = Array.isArray(entry?.soloists)
      ? entry.soloists
          .map((s) => {
            const name = String(s?.musician?.name || s?.name || "").trim();
            const inst = Array.isArray(s?.instruments) ? s.instruments.filter(Boolean).join("/") : (s?.instrument || "");
            return name && inst ? `${name} (${inst})` : name;
          })
          .filter(Boolean)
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

async function fetchNpoKlassiekJson(apiUrl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const resp = await fetch(apiUrl, {
      signal: ctrl.signal,
      headers: { "User-Agent": "ClairClassical/1.0", Accept: "application/json" }
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    const item = Array.isArray(json?.data) ? json.data[0] : null;
    if (!item) return null;

    const composer = cleanComposerDisplay(item.composer_name || item.composer || item.artist || "");
    const rawWork = String(item.title || "").replace(/\s*-\s*compleet$/i, "").trim();
    const orchestra = String(item.orchestra || "").trim();
    const conductor = String(item.director || "").trim();
    const rawSol = String(item.soloistsEnsemble || "").trim();
    const classified = rawSol ? classifyCredits(rawSol) : { soloists: "", orchestra: "", conductor: "" };
    const soloists = classified.soloists || (rawSol && !ORCHESTRA_RE.test(rawSol) ? rawSol : "");
    const finalOrch = orchestra || classified.orchestra || "";
    const finalCond = conductor || classified.conductor || "";
    const performer = [soloists, finalOrch, finalCond].filter(Boolean).join(" · ");
    const raw = [composer, rawWork].filter(Boolean).join(" - ");

    return {
      liveAvailable: Boolean(raw),
      raw,
      composer,
      work: rawWork,
      performer,
      soloists,
      orchestra: finalOrch,
      conductor: finalCond,
      showTitle: ""
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRadioFranceJson(apiUrl) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  try {
    const resp = await fetch(apiUrl, {
      signal: ctrl.signal,
      headers: { "User-Agent": "ClairClassical/1.0", Accept: "application/json" }
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    const lv = Array.isArray(json?.levels) ? json.levels[0] : null;
    const stepId = lv?.items?.[lv.position];
    const step = (stepId && json?.steps?.[stepId]) || Object.values(json?.steps || {})[0];
    if (!step || !step.title) return null;

    const rawComposer = String(step.composers || "").trim();
    const rawAuthors = String(step.authors || "").trim();
    const rawPerformers = String(step.performers || "").trim();
    const work = String(step.title || "").trim();

    // Radio France puts composer in `composers`; when empty, `authors` may hold composer or soloist/ensemble
    let composer = cleanComposerDisplay(rawComposer);
    let creditText = [rawPerformers, rawComposer ? rawAuthors : ""].filter(Boolean).join("; ");
    if (!composer && rawAuthors) {
      if (ORCHESTRA_RE.test(rawAuthors)) {
        creditText = [rawAuthors, rawPerformers].filter(Boolean).join("; ");
      } else {
        composer = cleanComposerDisplay(rawAuthors);
      }
    }

    const classified = classifyCredits(creditText);
    const safeSoloists = classified.soloists && composer && classified.soloists.toLowerCase() === composer.toLowerCase()
      ? ""
      : classified.soloists;
    const safePerformer = [safeSoloists, classified.orchestra, classified.conductor].filter(Boolean).join(" · ");
    const raw = [composer, work].filter(Boolean).join(" - ");

    return {
      liveAvailable: Boolean(raw),
      raw,
      composer,
      work,
      performer: safePerformer,
      soloists: safeSoloists,
      orchestra: classified.orchestra,
      conductor: classified.conductor,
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
    if (cfg.jsonKind === "npo") info = await fetchNpoKlassiekJson(cfg.jsonApi);
    else if (cfg.jsonKind === "radiofrance") info = await fetchRadioFranceJson(cfg.jsonApi);
    else info = await fetchWqxrJson(cfg.jsonApi);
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
