import { composers, soloists, orchestras, conductors, findById } from "./_catalogData.js";

const ARCHIVE_SEARCH = "https://archive.org/advancedsearch.php";
const ARCHIVE_META = "https://archive.org/metadata";
const HAS_KOREAN = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;

async function fetchWithTimeout(url, timeoutMs = 6500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: ctrl.signal, headers: { "User-Agent": "ClairClassical/1.0" } });
  } finally {
    clearTimeout(timer);
  }
}

// 1단계: 클래식 명곡·장르·거장 한→영 사전 (즉시 0ms 변환)
const CLASSICAL_KO_EN = [
  // 카탈로그 54명 자동 포함 + 흔한 줄임말
  ...[...composers, ...soloists, ...orchestras, ...conductors].map((i) => [i.nameKo, i.queryTerm]),
  ["베를린필", "Berliner Philharmoniker"],
  ["베를린 필", "Berliner Philharmoniker"],
  ["빈필", "Wiener Philharmoniker"],
  ["빈 필", "Wiener Philharmoniker"],
  ["시카고심포니", "Chicago Symphony"],
  ["뉴욕필", "New York Philharmonic"],
  ["콘세르트허바우", "Concertgebouw"],
  ["서울시향", "Seoul Philharmonic"],
  ["거슈윈", "Gershwin"],
  ["거쉬인", "Gershwin"],
  ["거쉬윈", "Gershwin"],
  ["핸델", "Handel"],
  ["헨댈", "Handel"],
  ["모짜르트", "Mozart"],
  ["모찰트", "Mozart"],
  ["차이코프스키", "Tchaikovsky"],
  ["차이코브스키", "Tchaikovsky"],
  ["라흐마니노브", "Rachmaninoff"],
  ["드보르작", "Dvorak"],
  ["피아쫄라", "Piazzolla"],
  ["베토밴", "Beethoven"],
  ["베도벤", "Beethoven"],
  ["쇼팬", "Chopin"],
  ["드뷰시", "Debussy"],
  ["드뷔쉬", "Debussy"],
  ["카랴얀", "Karajan"],
  ["칼라얀", "Karajan"],
  ["아르헤리치", "Argerich"],
  ["지메르만", "Zimerman"],
  ["호로비츠", "Horowitz"],
  ["클라이버", "Kleiber"],
  ["번스타인", "Bernstein"],
  ["카라얀", "Karajan"],
  ["아바도", "Abbado"],
  ["두다멜", "Dudamel"],
  ["틸레만", "Thielemann"],
  ["페트렌코", "Petrenko"],
  ["넬손스", "Nelsons"],
  // 추가 유명 작곡가 · 지휘자 · 거장 (Archive.org 명반 풍부!)
  ["푸르트벵글러", "Furtwangler"],
  ["토스카니니", "Toscanini"],
  ["브루노 발터", "Bruno Walter"],
  ["칼 뵘", "Karl Bohm"],
  ["솔티", "Georg Solti"],
  ["오르만디", "Eugene Ormandy"],
  ["루빈스타인", "Rubinstein"],
  ["리히터", "Richter"],
  ["길렐스", "Gilels"],
  ["하이페츠", "Heifetz"],
  ["오이스트라흐", "Oistrakh"],
  ["카잘스", "Casals"],
  ["로스트로포비치", "Rostropovich"],
  ["미샤 마이스키", "Mischa Maisky"],
  ["하이든", "Haydn"],
  ["슈만", "Schumann"],
  ["엘가", "Elgar"],
  ["푸치니", "Puccini"],
  ["베르디", "Verdi"],
  ["바그너", "Wagner"],
  ["브루크너", "Bruckner"],
  ["쇼스타코비치", "Shostakovich"],
  ["프로코피예프", "Prokofiev"],
  ["스트라빈스키", "Stravinsky"],
  ["파가니니", "Paganini"],
  ["생상스", "Saint-Saens"],
  ["포레", "Faure"],
  ["그리그", "Grieg"],
  ["홀스트", "Holst"],
  ["비제", "Bizet"],
  ["로시니", "Rossini"],
  ["스메타나", "Smetana"],
  ["슈트라우스", "Strauss"],
  ["알베니스", "Albeniz"],
  ["보케리니", "Boccherini"],
  // 유명 명곡 (구문 우선 매칭)
  ["엘리제를 위하여", "Fur Elise"],
  ["랩소디 인 블루", "Rhapsody in Blue"],
  ["파리의 미국인", "An American in Paris"],
  ["골드베르크 변주곡", "Goldberg Variations"],
  ["무반주 첼로", "Cello Suite"],
  ["g선상의 아리아", "Air on the G String"],
  ["브란덴부르크 협주곡", "Brandenburg Concerto"],
  ["마태 수난곡", "St Matthew Passion"],
  ["평균율", "Well-Tempered Clavier"],
  ["죽음과 소녀", "Death and the Maiden"],
  ["겨울 나그네", "Winterreise"],
  ["백조의 호수", "Swan Lake"],
  ["호두까기 인형", "Nutcracker"],
  ["신세계 교향곡", "New World Symphony"],
  ["신세계", "New World"],
  ["아디오스 노니노", "Adios Nonino"],
  ["리베르탱고", "Libertango"],
  ["수상음악", "Water Music"],
  ["왕궁의 불꽃놀이", "Royal Fireworks"],
  ["라 캄파넬라", "La Campanella"],
  ["사랑의 꿈", "Liebestraum"],
  ["헝가리 광시곡", "Hungarian Rhapsody"],
  ["달빛 소나타", "Moonlight Sonata"],
  ["월광 소나타", "Moonlight Sonata"],
  ["비창 소나타", "Pathetique Sonata"],
  ["열정 소나타", "Appassionata"],
  ["월광", "Moonlight"],
  ["비창", "Pathetique"],
  ["합창", "Choral"],
  ["운명", "Symphony 5"],
  ["영웅", "Eroica"],
  ["전원", "Pastoral"],
  ["황제", "Emperor"],
  ["미완성", "Unfinished"],
  ["부활", "Resurrection"],
  ["사계", "Four Seasons"],
  ["볼레로", "Bolero"],
  ["달빛", "Clair de Lune"],
  ["메시아", "Messiah"],
  ["핀란디아", "Finlandia"],
  ["카르멘", "Carmen"],
  ["라 트라비아타", "La Traviata"],
  // 장르 · 악기 · 음악 용어
  ["피아노 협주곡", "Piano Concerto"],
  ["바이올린 협주곡", "Violin Concerto"],
  ["첼로 협주곡", "Cello Concerto"],
  ["피아노 소나타", "Piano Sonata"],
  ["현악 사중주", "String Quartet"],
  ["현악사중주", "String Quartet"],
  ["교향곡", "Symphony"],
  ["협주곡", "Concerto"],
  ["소나타", "Sonata"],
  ["야상곡", "Nocturne"],
  ["녹턴", "Nocturne"],
  ["발라드", "Ballade"],
  ["변주곡", "Variations"],
  ["모음곡", "Suite"],
  ["서곡", "Overture"],
  ["레퀴엠", "Requiem"],
  ["오페라", "Opera"],
  ["칸타타", "Cantata"],
  ["전주곡", "Prelude"],
  ["프렐류드", "Prelude"],
  ["연습곡", "Etude"],
  ["에튀드", "Etude"],
  ["폴로네이즈", "Polonaise"],
  ["마주르카", "Mazurka"],
  ["즉흥곡", "Impromptu"],
  ["왈츠", "Waltz"],
  ["행진곡", "March"],
  ["아다지오", "Adagio"],
  ["피아노", "Piano"],
  ["바이올린", "Violin"],
  ["첼로", "Cello"],
  ["플루트", "Flute"],
  ["오르간", "Organ"],
  ["사중주", "Quartet"],
  ["삼중주", "Trio"],
  ["오케스트라", "Orchestra"],
  ["필하모닉", "Philharmonic"],
  ["실황", "Live"],
  ["전곡", "Complete"],
  ["명연주", ""],
  ["노래", ""],
  ["음악", ""],
  ["듣기", ""]
].sort((a, b) => b[0].length - a[0].length);

const JUNGSEONG_SIMILAR = new Map([
  ["ㅐ", "ㅔ"], ["ㅔ", "ㅐ"], ["ㅒ", "ㅖ"], ["ㅖ", "ㅒ"],
  ["ㅗ", "ㅜ"], ["ㅓ", "ㅏ"], ["ㅟ", "ㅜ"], ["ㅚ", "ㅙ"], ["ㅙ", "ㅞ"]
]);

// 한글 음절을 자모 단위로 분해 (오타 유사도 비교의 핵심!)
function decomposeHangul(str) {
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  let out = "";
  for (const ch of String(str || "")) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const idx = code - 0xac00;
      out += CHO[Math.floor(idx / 588)];
      out += JUNG[Math.floor((idx % 588) / 28)];
      out += JONG[idx % 28];
    } else if (!/\s/.test(ch)) {
      out += ch.toLowerCase();
    }
  }
  return out;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      let cost = a[i - 1] === b[j - 1] ? 0 : 1;
      // ㅐ↔ㅔ 같은 흔한 모음 혼동은 가중치 0.4로 더 관대하게 매칭
      if (cost === 1 && JUNGSEONG_SIMILAR.get(a[i - 1]) === b[j - 1]) {
        cost = 0.4;
      }
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

// 사전 내 한글 키워드(자모 미리 계산) 및 영문 키워드 인덱스
const KO_FUZZY_INDEX = CLASSICAL_KO_EN
  .filter(([ko, en]) => ko.length >= 2 && en && HAS_KOREAN.test(ko))
  .map(([ko, en]) => ({ ko, en, jamo: decomposeHangul(ko) }));

const EN_COMMON_TERMS = [
  "Beethoven", "Mozart", "Bach", "Chopin", "Tchaikovsky", "Rachmaninoff", "Mahler",
  "Brahms", "Debussy", "Vivaldi", "Dvorak", "Schubert", "Ravel", "Sibelius",
  "Liszt", "Mendelssohn", "Gershwin", "Piazzolla", "Handel", "Haydn", "Schumann",
  "Verdi", "Puccini", "Wagner", "Bruckner", "Elgar", "Shostakovich", "Prokofiev",
  "Stravinsky", "Paganini", "Karajan", "Bernstein", "Kleiber", "Abbado", "Rattle",
  "Dudamel", "Thielemann", "Muti", "Nelsons", "Petrenko", "Boulez", "Furtwangler",
  "Toscanini", "Solti", "Bohm", "Horowitz", "Rubinstein", "Richter", "Gould",
  "Argerich", "Zimerman", "Heifetz", "Oistrakh", "Casals", "Rostropovich",
  "Symphony", "Concerto", "Sonata", "Nocturne", "Ballade", "Variations", "Suite",
  "Overture", "Requiem", "Opera", "Prelude", "Etude", "Waltz", "Quartet", "Piano",
  "Violin", "Cello", "Philharmonic", "Orchestra", "Moonlight", "Pathetique",
  "Libertango", "Rhapsody", "Messiah", "Goldberg", "Bolero", "Seasons"
];

function fuzzyMatchKoreanToken(token) {
  if (!token || token.length < 2) return null;
  const targetJamo = decomposeHangul(token);
  if (targetJamo.length < 4) return null;

  let best = null;
  let bestDist = Infinity;
  for (const entry of KO_FUZZY_INDEX) {
    const lenDiff = Math.abs(entry.jamo.length - targetJamo.length);
    if (lenDiff > 2) continue;
    const dist = levenshtein(targetJamo, entry.jamo);
    // 허용 오차: 짧은 단어(4~5자모)는 1.2 이하, 긴 단어는 길이의 28% 이내
    const maxDist = Math.max(1.2, Math.floor(entry.jamo.length * 0.28 * 10) / 10);
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      best = entry.en;
    }
  }
  return best;
}

function fuzzyMatchEnglishToken(token) {
  if (!token || token.length < 4) return token;
  const lower = token.toLowerCase();
  if (EN_COMMON_TERMS.some((t) => t.toLowerCase() === lower)) return token;
  if (/^\d+$/.test(token)) return token;

  // 흔한 표기 변형 (tschaikowsky -> tchaikovsky, rachmaninov -> rachmaninoff)
  if (lower.startsWith("tschaik")) return "Tchaikovsky";
  if (lower === "rachmaninov") return "Rachmaninoff";

  let best = token;
  let bestDist = Infinity;
  for (const term of EN_COMMON_TERMS) {
    const tl = term.toLowerCase();
    if (Math.abs(tl.length - lower.length) > 2) continue;
    const dist = levenshtein(lower, tl);
    const maxDist = tl.length >= 8 ? 2 : 1;
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      best = term;
    }
  }
  return best;
}

function sanitizeSearchTerm(str) {
  return String(str || "")
    .replace(/[^\p{L}\p{N}\s.'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function translateKoToEnFallback(text) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=ko|en`;
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "ClairClassical/1.0" }
    });
    if (!resp.ok) return "";
    const data = await resp.json();
    const translated = data?.responseData?.translatedText || "";
    return sanitizeSearchTerm(translated);
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}

async function translateIfKorean(rawInput) {
  const original = String(rawInput || "").trim();
  if (!original) {
    return { original, english: "", translated: false };
  }

  // 영문 전용 입력도 오타 자동 보정! (예: bethoven sympony 5 -> Beethoven Symphony 5)
  if (!HAS_KOREAN.test(original)) {
    const corrected = sanitizeSearchTerm(original)
      .split(/\s+/)
      .map((tok) => fuzzyMatchEnglishToken(tok))
      .join(" ");
    return {
      original,
      english: corrected,
      translated: corrected.toLowerCase() !== original.toLowerCase()
    };
  }

  let work = original;
  // 숫자 + "번" (예: 9번 -> 9, 제5번 -> 5)
  work = work.replace(/제?\s*(\d+)\s*번/g, " $1 ");
  // "제N악장" 제거
  work = work.replace(/제?\s*(\d+)\s*악장/g, " ");

  const lowerTokens = [];
  for (const [ko, en] of CLASSICAL_KO_EN) {
    if (!ko) continue;
    if (work.toLowerCase().includes(ko.toLowerCase())) {
      const escaped = ko.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      work = work.replace(new RegExp(escaped, "gi"), " ");
      if (en) lowerTokens.push(en);
    }
  }

  // 남은 토큰들을 한글 자모 유사도 + 영문 유사도로 오타 보정!
  const remainder = work.trim();
  const residualAscii = remainder.replace(/[가-힣ㄱ-ㅎㅏ-ㅣ]+/g, " ").replace(/\s+/g, " ").trim();
  if (residualAscii) {
    for (const tok of residualAscii.split(/\s+/)) {
      lowerTokens.push(fuzzyMatchEnglishToken(tok));
    }
  }

  const koreanTokens = remainder.match(/[가-힣]+/g) || [];
  const unresolvedKorean = [];
  for (const koTok of koreanTokens) {
    const fuzzy = fuzzyMatchKoreanToken(koTok);
    if (fuzzy) {
      lowerTokens.push(fuzzy);
    } else {
      unresolvedKorean.push(koTok);
    }
  }

  // 끝까지 사전에 안 걸린 한글만 무료 번역 API 폴백
  if (unresolvedKorean.length > 0) {
    const apiTrans = await translateKoToEnFallback(unresolvedKorean.join(" "));
    if (apiTrans && !HAS_KOREAN.test(apiTrans)) {
      lowerTokens.push(apiTrans);
    }
  }

  // 중복 단어 제거
  const seen = new Set();
  const deduped = [];
  for (const token of lowerTokens.join(" ").split(/\s+/)) {
    const key = token.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(token);
  }

  let english = sanitizeSearchTerm(deduped.join(" "));
  if (!english) {
    const fullFallback = await translateKoToEnFallback(original);
    english = fullFallback && !HAS_KOREAN.test(fullFallback) ? fullFallback : original;
  }

  return {
    original,
    english,
    translated: english.toLowerCase() !== original.toLowerCase()
  };
}

function buildArchiveQuery(keyword) {
  const safe = sanitizeSearchTerm(keyword) || "beethoven symphony";
  return `mediatype:audio AND (${safe}) AND NOT collection:librivoxaudio AND NOT title:audiobook AND NOT title:"little journeys" AND (subject:classical OR subject:symphony OR subject:concerto OR subject:piano OR subject:violin OR subject:orchestra OR subject:opera OR subject:baroque OR collection:audio_music)`;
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

async function runArchiveSearch(keyword) {
  const url = new URL(ARCHIVE_SEARCH);
  url.searchParams.set("q", buildArchiveQuery(keyword));
  url.searchParams.append("fl[]", "identifier");
  url.searchParams.append("fl[]", "title");
  url.searchParams.append("fl[]", "creator");
  url.searchParams.append("fl[]", "year");
  url.searchParams.append("fl[]", "downloads");
  url.searchParams.append("sort[]", "downloads desc");
  url.searchParams.set("rows", "24");
  url.searchParams.set("output", "json");

  const resp = await fetchWithTimeout(url);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  const json = await resp.json();
  return json?.response?.docs || [];
}

const NON_MUSIC_EXCLUSION = "-subject:(audiobook OR audiobooks OR lecture OR lectures OR podcast OR sermon OR \"spoken word\" OR \"old time radio\" OR librivox) -title:(audiobook OR lecture OR podcast OR episode OR commentary OR \"part 1 of\" OR \"read by\")";

async function runPopularArchiveSearch(group) {
  const url = new URL(ARCHIVE_SEARCH);
  const cleanGroup = String(group || "ALL").trim();
  let coreQuery = "";
  if (!cleanGroup || cleanGroup === "ALL" || cleanGroup === "명곡 모음") {
    coreQuery = "title:(beethoven OR mozart OR bach OR chopin OR tchaikovsky OR rachmaninoff OR brahms OR mahler OR dvorak OR schubert OR debussy OR vivaldi OR ravel OR handel)";
  } else {
    const trans = await translateIfKorean(cleanGroup);
    const term = (trans.english || cleanGroup).replace(/["()]/g, "").trim();
    const firstWord = term.split(/\s+/)[0] || term;
    coreQuery = `(title:${firstWord} OR creator:${firstWord})`;
  }
  const fullQ = `mediatype:audio AND format:MP3 AND subject:(classical OR symphony OR concerto OR sonata OR opera) AND ${coreQuery} ${NON_MUSIC_EXCLUSION}`;
  url.searchParams.set("q", fullQ);
  url.searchParams.append("fl[]", "identifier");
  url.searchParams.append("fl[]", "title");
  url.searchParams.append("fl[]", "creator");
  url.searchParams.append("fl[]", "year");
  url.searchParams.append("fl[]", "downloads");
  url.searchParams.append("sort[]", "downloads desc");
  url.searchParams.set("rows", cleanGroup === "ALL" ? "30" : "24");
  url.searchParams.set("output", "json");

  const resp = await fetchWithTimeout(url);
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status}`);
  }
  const json = await resp.json();
  return json?.response?.docs || [];
}

export default async function handler(req, res) {
  const { mode = "", group = "ALL", item = "", composer = "", soloist = "", orchestra = "", conductor = "", q = "" } = req.query || {};

  try {
    // 모드 0: 하드코딩 없이 Archive.org 다운로드 인기순 동적 명반 목록!
    if (mode === "popular") {
      const docs = await runPopularArchiveSearch(group);
      const albums = docs
        .filter((d) => d && d.identifier && d.title)
        .map((d) => ({
          identifier: d.identifier,
          title: Array.isArray(d.title) ? d.title[0] : (d.title || d.identifier),
          creator: Array.isArray(d.creator) ? d.creator.join(", ") : (d.creator || "Classic Archive"),
          year: d.year || "",
          downloads: Number(d.downloads || 0),
          downloadsFormatted: formatDownloadsKo(d.downloads || 0),
          tag: "인기",
          thumbnailUrl: `https://archive.org/services/img/${encodeURIComponent(d.identifier)}`
        }));
      res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=604800");
      return res.status(200).json({
        mode: "popular",
        group: String(group || "ALL"),
        albums
      });
    }

    // 모드 1: 특정 음반(identifier)의 재생 가능한 MP3 트랙 목록 + 프로그램 노트
    if (item && String(item).trim()) {
      const id = String(item).trim();
      if (!/^[A-Za-z0-9._-]+$/.test(id)) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(400).json({ error: "유효하지 않은 아카이브 ID입니다." });
      }

      const metaResp = await fetchWithTimeout(`${ARCHIVE_META}/${encodeURIComponent(id)}`);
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

    // 모드 2: 한글 자동 번역 후 Archive.org 검색!
    const parts = [];
    for (const id of [composer, soloist, orchestra, conductor]) {
      const found = findById(id);
      if (found) parts.push(found.queryTerm);
    }
    const trans = await translateIfKorean(q);
    if (trans.english) parts.push(trans.english);

    const searchKeyword = parts.join(" ").trim() || "beethoven symphony";
    let docs = await runArchiveSearch(searchKeyword);

    // 검색어가 3단어 이상인데 결과가 없으면 핵심 2단어로 자동 완화 재검색
    let usedKeyword = searchKeyword;
    const words = searchKeyword.split(/\s+/).filter(Boolean);
    if (docs.length === 0 && words.length > 2) {
      usedKeyword = words.slice(0, 2).join(" ");
      docs = await runArchiveSearch(usedKeyword);
    }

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
      query: q || searchKeyword,
      searchQueryEn: usedKeyword,
      translated: trans.translated || usedKeyword.toLowerCase() !== String(q || "").trim().toLowerCase(),
      albums
    });
  } catch (err) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
      error: `Archive.org 통신 오류: ${err.message}`
    });
  }
}
