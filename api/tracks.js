import { composers as CATALOG_COMPOSERS, findById } from "./_catalogData.js";
import { extractYouTubeCredits } from "./_credits.js";
import { extractYouTubeChapters } from "./_chapters.js";

const YOUTUBE_BASE = "https://www.googleapis.com/youtube/v3";
const VALID_ORDERS = new Set(["viewCount", "relevance", "date", "rating"]);
const VALID_DURATIONS = new Set(["any", "short", "medium", "long"]);
const VALID_FILTERS = new Set(["pro", "strict", "all"]);

// 검증된 클래식 음반사 / 오케스트라 / 콘서트홀 / 콩쿠르 / 방송 / 아티스트 공식 채널
const PRO_CHANNEL_RULES = [
  {
    label: "공식 음반사",
    patterns: [
      "deutsche grammophon", "decca classics", "warner classics", "sony classical",
      "erato", "naxos", "harmonia mundi", "chandos", "pentatone", "bis records",
      "hyperion records", "euroarts", "unitel", "c major", "alpha classics",
      "naive classique", "naïve classique", "lso live", "br-klassik", "stage+",
      "berlin phil media", "dg classics", "classical archives", "idagio", "universal music classics"
    ]
  },
  {
    label: "오케스트라·홀",
    patterns: [
      "berliner philharmoniker", "berlin philharmonic", "wiener philharmoniker",
      "vienna philharmonic", "concertgebouw", "london symphony orchestra", "lso",
      "chicago symphony", "new york philharmonic", "boston symphony", "philharmonia orchestra",
      "bavarian radio", "symphonieorchester des bayerischen rundfunks", "swr classic",
      "hr-sinfonieorchester", "frankfurt radio symphony", "wdr sinfonieorchester",
      "ndr elbphilharmonie", "orchestre de paris", "santa cecilia", "seoul philharmonic",
      "nhk symphony", "mariinsky", "royal opera house", "metropolitan opera",
      "salzburger festspiele", "salzburg festival", "bbc proms", "bbc symphony",
      "carnegie hall", "wigmore hall", "elbphilharmonie", "philharmonie de paris",
      "teatro alla scala", "bayerische staatsoper", "wiener staatsoper", "staatskapelle",
      "cleveland orchestra", "los angeles philharmonic", "la phil", "philadelphia orchestra",
      "san francisco symphony", "tonhalle-orchester", "orchestre de la suisse romande",
      "czech philharmonic", "sydney symphony", "tokyo metropolitan symphony",
      "kbs symphony", "korean national symphony", "gewandhaus"
    ]
  },
  {
    label: "방송·콩쿠르",
    patterns: [
      "medici.tv", "dw classical music", "arte concert", "classic fm", "france musique",
      "avrotros klassiek", "npo klassiek", "verbier festival", "lucerne festival",
      "chopin institute", "narodowy instytut fryderyka chopina", "cliburn",
      "queen elisabeth competition", "tchaikovsky competition", "menuhin competition",
      "mezzo", "bbc radio 3", "npr music", "kultur", "the violinist", "kbs classic",
      "classic concert", "sbs", "ebs", "arte.tv", "orf", "srf kultur", "rai cultura"
    ]
  },
  {
    label: "아티스트 공식",
    patterns: [
      "seong-jin cho", "yunchan lim", "hilary hahn", "yo-yo ma", "ray chen",
      "augustin hadelich", "daniil trifonov", "yuja wang", "lang lang",
      "khatia buniatishvili", "maxim vengerov", "anne-sophie mutter",
      "itzhak perlman", "janine jansen", "gautier capuçon", "gautier capucon",
      "sheku kanneh-mason", "sol gabetta", "krystian zimerman", "martha argerich",
      "glenn gould", "daniel barenboim", "gustavo dudamel", "herbert von karajan",
      "leonard bernstein", "claudio abbado", "simon rattle", "riccardo muti",
      "andris nelsons", "kirill petrenko", "myung-whun chung", "kyung wha chung",
      "sarah chang", "bomsori", "sumi jo", "richard yongjae o'neill", "yeol eum son"
    ]
  }
];

// 일반인 커버, 강습, 리액션, 비클래식 대중음악/가수 영상 제외 패턴
const AMATEUR_OR_NOISE_REGEX =
  /\b(tutorial|lesson|how to play|synthesia|piano roll|midi|karaoke|backing track|sheet music|reaction|reacts|review|unboxing|vlog|practice|warm[\s-]?up|acoustic cover|guitar cover|drum cover|bass cover|ukulele|beatbox|remix|lo[\s-]?fi|lofi|8[\s-]?bit|8bit|minecraft|tiktok|shorts|amateur|high school|elementary|middle school|college recital|student recital|audition tape|learning|beginner|easy piano|slow version|piano cover|violin cover|cello cover|flute cover|one hand|first try|day \d+ of learning)\b|커버|튜토리얼|레슨|강좌|악보|리액션|연습|독학|취미|입문|쉬운|초보|학예회|발표회|콩쿨 연습/i;

const NON_CLASSICAL_POP_REGEX =
  /\b(feat\.?|ft\.?|official\s+music\s+video|music\s+video|m\/v|lyric\s+video|lyrics|k[\s-]?pop|hip[\s-]?hop|rapper|trap|edm|dubstep|eurodance|dance\s+mix|club\s+mix|dj\s+set|techno|house\s+music|dance\s+practice|fancam|teaser|mashup|parody|nightcore|sped\s+up|slowed|reggaeton|afrobeats|drill|phonk|metal\s+cover|punk|r&b)\b|뮤직비디오|직캠|안무|가사|노래방|티저|트로트|힙합|아이돌|예능|쇼츠/i;

// 실제 클래식 음악·연주임을 뒷받침하는 시그널 (제목 + 채널 + 설명 + 태그)
const CLASSICAL_SIGNAL_REGEX =
  /\b(classical|symphony|symphonie|sinfonie|concerto|konzert|sonata|opera|aria|philharmonic|philharmoniker|orchestra|orchester|orchestre|staatskapelle|concertgebouw|piano|pianist|violin|violinist|cello|cellist|viola|flute|clarinet|oboe|horn|trumpet|organ|harpsichord|baroque|romantic|opus|op\.?\s*\d|bwv\s*\d|kv?\.?\s*\d|rv\s*\d|hwv\s*\d|no\.?\s*\d|allegro|adagio|andante|presto|moderato|largo|nocturne|etude|étude|prelude|prélude|ballade|scherzo|waltz|valse|polonaise|mazurka|requiem|mass|missa|cantata|oratorio|suite|overture|variations|quartet|quintet|trio|choir|chorus|soprano|tenor|baritone|bass|recital|chamber|symphonic|conductor|conducted|maestro|live\s+at|carnegie|musikverein|philharmonie|salzburg|verbier|proms|chopin|beethoven|mozart|bach|brahms|mahler|tchaikovsky|rachmaninoff|debussy|ravel|vivaldi|handel|dvorak|schubert|sibelius|liszt|mendelssohn|schumann|haydn|verdi|puccini|wagner|paganini|shostakovich|grieg|smetana|faure|offenbach|satie|donizetti|bellini|schoenberg|balakirev|korngold|delibes|gershwin|piazzolla|saint-saens)\b|클래식|교향곡|협주곡|소나타|피아노|피아니스트|바이올린|바이올리니스트|첼로|첼리스트|오케스트라|관현악|지휘|오페라|아리아|성악|소프라노|테너|바리톤|야상곡|연습곡|전주곡|레퀴엠|독주회|실황|협연|실내악|합창|칸타타|변주곡|서곡|모음곡/i;

// 대중가수/밴드와 이름이 겹치기 쉬운 작곡가·연주자 (단독 검색 시 "classical" 보조 키워드 부여)
const AMBIGUOUS_NAMESAKE_IDS = new Set([
  "bellini", "satie", "grieg", "ravel", "handel", "verdi", "puccini", "haydn",
  "offenbach", "donizetti", "delibes", "faure", "smetana", "balakirev", "korngold",
  "barber", "weber", "lalo", "bruch", "gershwin", "lang-lang", "ray-chen",
  "seong-jin-cho", "yunchan-lim", "yeol-eum-son", "kyung-wha-chung"
]);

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

function classifyChannel(channelTitle, title, contextText = "") {
  const channelLower = (channelTitle || "").toLowerCase();
  const titleLower = (title || "").toLowerCase();
  const combined = `${title} ${channelTitle} ${contextText}`;

  for (const rule of PRO_CHANNEL_RULES) {
    for (const pattern of rule.patterns) {
      if (channelLower.includes(pattern)) {
        return { isVerifiedPro: true, isTrustedClassicalChannel: true, proBadge: rule.label, proScore: 100 };
      }
    }
  }

  // 공식 아티스트 음원("- Topic" 채널)은 실제 클래식 시그널이 있고 팝/댄스 패턴이 없을 때만 인정!
  if (channelLower.endsWith(" - topic")) {
    if (NON_CLASSICAL_POP_REGEX.test(combined)) {
      return { isVerifiedPro: false, isTrustedClassicalChannel: false, proBadge: "", proScore: -50 };
    }
    if (CLASSICAL_SIGNAL_REGEX.test(combined)) {
      return { isVerifiedPro: true, isTrustedClassicalChannel: false, proBadge: "공식 음원", proScore: 85 };
    }
    return { isVerifiedPro: false, isTrustedClassicalChannel: false, proBadge: "", proScore: -20 };
  }

  // 채널명에는 없더라도 공식 연주 키워드 + 높은 인지도가 있는 경우
  const hasProHint = /\b(philharmonic|symphony orchestra|sinfonieorchester|orchestre|staatskapelle|concertgebouw|festival|live at carnegie|bbc proms|live in vienna|live in berlin|full concert)\b/i.test(
    `${channelTitle} ${title}`
  );
  if (hasProHint && !titleLower.includes("cover")) {
    return { isVerifiedPro: false, isTrustedClassicalChannel: false, proBadge: "", proScore: 30 };
  }

  return { isVerifiedPro: false, isTrustedClassicalChannel: false, proBadge: "", proScore: 0 };
}

// 예고편·티저·미리듣기·짧은 홍보 클립 제외 패턴 (공식 음반사 포함)
const PREVIEW_TEASER_REGEX =
  /\b(trailer|teaser|preview|excerpt|snippet|promo|promotional|sneak\s*peek|coming\s+soon|out\s+now|pre[\s-]?order|album\s+trailer|concert\s+trailer|short\s+version|shorts)\b|예고편?|티저|미리\s*듣기|맛보기|발매\s*예고/i;
const SHORT_CLIP_REGEX =
  /\b(clip|highlight|sample|teaser|trailer|excerpt|preview)\b|하이라이트|맛보기|발췌|클립/i;

function isAmateurOrNoise(title, durationSeconds, durationFilter, pro, contextText = "") {
  // 짧은 맛보기/Shorts 기본 제외: "4분 이하"를 직접 고른 경우만 60초~4분 허용, 그 외에는 2분(120초) 미만 제외
  if (durationSeconds > 0) {
    if (durationFilter === "short" && durationSeconds < 60) return true;
    if (durationFilter !== "short" && durationSeconds < 120) return true;
  }
  // 공식 채널·일반 채널 모두 티저/예고편/맛보기 클립 제외
  if (PREVIEW_TEASER_REGEX.test(title)) return true;
  if (durationSeconds > 0 && durationSeconds < 180 && SHORT_CLIP_REGEX.test(title)) return true;

  const combined = `${title} ${contextText}`;
  if (pro?.isTrustedClassicalChannel) {
    // 검증된 클래식 공식 채널이라도 튜토리얼·리액션·숏츠는 제외
    return /\b(tutorial|lesson|how to play|synthesia|reaction|shorts)\b/i.test(title);
  }
  if (AMATEUR_OR_NOISE_REGEX.test(title)) return true;
  if (NON_CLASSICAL_POP_REGEX.test(title)) return true;
  // 비공식 채널/일반 "- Topic"은 클래식 관련 단서가 하나도 없으면 동명이인 가수·비클래식으로 간주해 제외!
  if (!CLASSICAL_SIGNAL_REGEX.test(combined)) return true;
  return false;
}

function buildQuery({ composer, soloist, orchestra, conductor, extra, q }) {
  const parts = [];
  let countSelected = 0;
  let needsClassicalHint = false;
  for (const id of [composer, soloist, orchestra, conductor]) {
    const item = findById(id);
    if (item) {
      parts.push(item.queryTerm);
      countSelected++;
      if (AMBIGUOUS_NAMESAKE_IDS.has(id)) needsClassicalHint = true;
    }
  }
  if (extra && String(extra).trim()) {
    parts.push(String(extra).trim().replace(/\s+/g, " "));
    countSelected++;
  }
  if (q && q.trim()) {
    parts.push(q.trim().replace(/\s+/g, " "));
  } else if (needsClassicalHint && countSelected === 1) {
    // 동명이인 대중가수/그룹(예: Bellini, Satie 등) 혼입을 검색 단계에서 차단
    parts.push("classical");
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

function applyProFilter(allTracks, filterMode, order) {
  const cleanTracks = allTracks.filter((t) => !t._excluded);
  let selected;

  if (filterMode === "all") {
    selected = allTracks;
  } else if (filterMode === "strict") {
    selected = cleanTracks.filter((t) => t.isVerifiedPro);
  } else {
    // "pro" (기본): 아마추어·노이즈 제거 + 공식/전문 채널 우선 노출
    const verified = cleanTracks.filter((t) => t.isVerifiedPro);
    const others = cleanTracks.filter((t) => !t.isVerifiedPro);
    selected = verified.length >= 6 ? [...verified, ...others] : cleanTracks;
  }

  // Fallback: 필터가 너무 강해서 0곡이면 비노이즈 목록으로 폴백
  let fallbackUsed = false;
  if (selected.length === 0 && cleanTracks.length > 0) {
    selected = cleanTracks;
    fallbackUsed = true;
  }

  const sorted = [...selected];
  if (order === "viewCount") {
    sorted.sort((a, b) => {
      if (Boolean(a._numMatch) !== Boolean(b._numMatch)) return b._numMatch ? 1 : -1;
      if (filterMode === "pro") {
        // 공식/전문 채널을 먼저 묶어 보여주고, 그룹 내 인기순
        if (a.isVerifiedPro !== b.isVerifiedPro) return b.isVerifiedPro ? 1 : -1;
      }
      return b.viewCount - a.viewCount;
    });
  } else if (order === "relevance" && filterMode === "pro") {
    sorted.sort((a, b) => {
      if (Boolean(a._numMatch) !== Boolean(b._numMatch)) return b._numMatch ? 1 : -1;
      if (a.isVerifiedPro !== b.isVerifiedPro) return b.isVerifiedPro ? 1 : -1;
      return 0;
    });
  }

  return {
    fallbackUsed,
    tracks: sorted.slice(0, 50).map(({ _excluded, _proScore, _numMatch, ...rest }) => rest)
  };
}

function foldAscii(str) {
  return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const EXTRA_COMPOSER_ALIASES = [
  ["shostakovich", "schostakowitsch"],
  ["tchaikovsky", "tschaikowsky"],
  ["tchaikovsky", "chaikovski"],
  ["rachmaninoff", "rachmaninow"],
  ["stravinsky", "strawinsky"],
  ["prokofiev", "prokofjew"],
  ["mussorgsky", "mussorgski"],
  ["scriabin", "skrjabin"]
];

function isWrongComposerTitle(title, selectedComposerItem) {
  if (!selectedComposerItem || !title) return false;
  const tFold = foldAscii(title);
  const selLast = foldAscii(selectedComposerItem.queryTerm || "").split(/\s+/).slice(-1)[0];
  const selKo = selectedComposerItem.nameKo || "";
  if ((selKo && title.includes(selKo)) || (selLast && tFold.includes(selLast))) return false;
  if (selectedComposerItem.id === "tchaikovsky" && /(?:chaikov|tschaik|swan lake|nutcracker|1812|flowers|백조|호두까기)/i.test(tFold)) return false;
  if (selectedComposerItem.id === "rachmaninoff" && /rachmanin/i.test(tFold)) return false;

  const head = title.split(/[:|\-–—]/)[0] || "";
  const headFold = foldAscii(head);
  for (const c of CATALOG_COMPOSERS) {
    if (c.id === selectedComposerItem.id) continue;
    const otherLast = foldAscii(c.queryTerm || "").split(/\s+/).slice(-1)[0];
    if ((c.nameKo && head.includes(c.nameKo)) || (otherLast && otherLast.length >= 4 && new RegExp(`(?<![a-z])${otherLast}(?![a-z])`).test(headFold))) {
      return true;
    }
  }
  for (const [id, alias] of EXTRA_COMPOSER_ALIASES) {
    if (id !== selectedComposerItem.id && new RegExp(`(?<![a-z])${alias}(?![a-z])`).test(headFold)) {
      return true;
    }
  }
  return false;
}

function extractRequestedWorkNumber(q = "") {
  const s = String(q || "").trim();
  if (!s) return "";
  const m =
    s.match(/\b(?:symphony|symphonie|sinfonie|concerto|konzert|sonata|sonate|quartet|quintet|ballade|nocturne|etude|prelude|waltz|rhapsody|suite)\s+(?:no\.?|nr\.?|#)?\s*(\d{1,2})\b/i) ||
    s.match(/(?:교향곡|협주곡|소나타|사중주|오중주|발라드|야상곡|연습곡|전주곡|왈츠)\s*(?:제\s*)?(\d{1,2})\s*번/) ||
    s.match(/\b(?:no\.?|nr\.?|#)\s*(\d{1,2})\b/i);
  return m ? m[1] : "";
}

function titleMatchesWorkNumber(title, num) {
  if (!num) return true;
  const s = String(title || "");
  return new RegExp(`(?:\\bno\\.?\\s*${num}\\b|\\bnr\\.?\\s*${num}\\b|#${num}\\b|\\b${num}\\.\\s*(?:sinfonie|symphonie|symphony|konzert|concerto|sonate|sonata)|\\b(?:symphony|concerto|sonata|quartet|quintet|ballade|etude|prelude|waltz)\\s+${num}\\b|${num}\\s*번)`, "i").test(s);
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
    extra = "",
    q = "",
    order: rawOrder = "viewCount",
    duration: rawDuration = "any",
    filter: rawFilter = "pro",
    refresh = "false"
  } = req.query || {};

  const order = VALID_ORDERS.has(rawOrder) ? rawOrder : "viewCount";
  const duration = VALID_DURATIONS.has(String(rawDuration).toLowerCase())
    ? String(rawDuration).toLowerCase()
    : "any";
  const filterMode = VALID_FILTERS.has(String(rawFilter).toLowerCase())
    ? String(rawFilter).toLowerCase()
    : "pro";
  const query = buildQuery({ composer, soloist, orchestra, conductor, extra, q });
  const skipCache = refresh === "true";

  try {
    // 1단계: search.list — 인기순(viewCount)일 때도 YouTube에는 관련도순(relevance)으로 정확히 50곡을 조회한 뒤
    // 우리 서버에서 조회수순으로 재정렬해야 "Symphony No. 4" 검색 시 엉뚱한 메탈곡·다른 교향곡 혼입을 원천 차단!
    const ytApiOrder = order === "date" ? "date" : "relevance";
    const searchUrl = new URL(`${YOUTUBE_BASE}/search`);
    searchUrl.searchParams.set("part", "snippet");
    searchUrl.searchParams.set("type", "video");
    searchUrl.searchParams.set("videoCategoryId", "10");
    searchUrl.searchParams.set("videoEmbeddable", "true");
    searchUrl.searchParams.set("safeSearch", "moderate");
    searchUrl.searchParams.set("order", ytApiOrder);
    searchUrl.searchParams.set("maxResults", "50");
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
        filter: filterMode,
        fallbackUsed: false,
        filteredOutCount: 0,
        verifiedCount: 0,
        cached: false,
        fetchedAt: new Date().toISOString(),
        tracks: []
      });
    }

    // 2단계: videos.list (최대 50개까지 1 unit 동일)
    const videosUrl = new URL(`${YOUTUBE_BASE}/videos`);
    videosUrl.searchParams.set("part", "snippet,contentDetails,statistics");
    videosUrl.searchParams.set("id", videoIds.slice(0, 50).join(","));
    videosUrl.searchParams.set("key", apiKey);

    const videosResp = await fetch(videosUrl);
    if (!videosResp.ok) {
      const text = await videosResp.text();
      const mapped = mapErrorMessage(videosResp.status, text);
      res.setHeader("Cache-Control", "no-store");
      return res.status(mapped.status).json({ error: mapped.message, status: mapped.status });
    }

    const videosJson = await videosResp.json();
    const selectedComposerItem = composer ? findById(composer) : null;
    const requestedWorkNum = extractRequestedWorkNumber(q);
    const enriched = (videosJson.items || [])
      .map((item) => {
        const snippet = item.snippet || {};
        const contentDetails = item.contentDetails || {};
        const stats = item.statistics || {};
        const title = decodeHtml(snippet.title || "");
        const channelTitle = decodeHtml(snippet.channelTitle || "");
        const durationIso = contentDetails.duration || "";
        const durationSeconds = parseIsoDurationSeconds(durationIso);
        const viewCount = Number(stats.viewCount || 0);
        const likeCount = Number(stats.likeCount || 0);
        const tagsText = Array.isArray(snippet.tags) ? snippet.tags.slice(0, 15).join(" ") : "";
        const contextText = `${String(snippet.description || "").slice(0, 500)} ${tagsText}`;
        const pro = classifyChannel(channelTitle, title, contextText);
        const excluded = isAmateurOrNoise(title, durationSeconds, duration, pro, contextText)
          || isWrongComposerTitle(title, selectedComposerItem);
        const credits = extractYouTubeCredits(title, channelTitle, snippet.description || "");
        const chapters = extractYouTubeChapters(snippet.description || "", durationSeconds);

        return {
          videoId: item.id,
          title,
          channelTitle,
          thumbnailUrl: pickThumbnail(snippet.thumbnails),
          publishedAt: snippet.publishedAt || "",
          durationIso,
          durationFormatted: formatDuration(durationIso),
          durationSeconds,
          viewCount,
          viewCountFormatted: formatViewCountKo(viewCount),
          likeCount,
          isVerifiedPro: pro.isVerifiedPro,
          proBadge: pro.proBadge,
          orchestra: credits.orchestra,
          conductor: credits.conductor,
          soloist: credits.soloist,
          chapters,
          _proScore: pro.proScore,
          _numMatch: requestedWorkNum ? titleMatchesWorkNumber(title, requestedWorkNum) : true,
          _excluded: excluded
        };
      })
      .filter((t) => Boolean(t.videoId));

    const filteredOutCount = enriched.filter((t) => t._excluded).length;
    const { tracks, fallbackUsed } = applyProFilter(enriched, filterMode, order);
    const verifiedCount = tracks.filter((t) => t.isVerifiedPro).length;

    // Vercel Edge CDN에 30일 캐시 (클래식 인기 연주 목록 보존 + search.list 일일 100회 할당량 보호)
    res.setHeader(
      "Cache-Control",
      skipCache
        ? "no-store"
        : "public, s-maxage=2592000, stale-while-revalidate=604800"
    );

    return res.status(200).json({
      query,
      order,
      duration,
      filter: filterMode,
      fallbackUsed,
      filteredOutCount,
      verifiedCount,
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
