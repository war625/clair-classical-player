// Vercel Serverless Function: GET /api/wiki?q=<title>&composer=<optional>&work=<optional>
// Looks up the currently playing classical piece (or fallback composer) on Korean Wikipedia.

const COMPOSER_KO_MAP = [
    ["beethoven", "베토벤", "루트비히 판 베토벤"],
    ["mozart", "모차르트", "볼프강 아마데우스 모차르트"],
    ["bach", "바흐", "요한 제바스티안 바흐"],
    ["chopin", "쇼팽", "프레데리크 쇼팽"],
    ["tchaikovsky", "차이콥스키", "표트르 일리치 차이콥스키"],
    ["tschaikowsky", "차이콥스키", "표트르 일리치 차이콥스키"],
    ["rachmaninoff", "라흐마니노프", "세르게이 라흐마니노프"],
    ["rachmaninov", "라흐마니노프", "세르게이 라흐마니노프"],
    ["mahler", "말러", "구스타프 말러"],
    ["brahms", "브람스", "요하네스 브람스"],
    ["debussy", "드뷔시", "클로드 드뷔시"],
    ["vivaldi", "비발디", "안토니오 비발디"],
    ["dvorak", "드보르자크", "안토닌 드보르자크"],
    ["dvořák", "드보르자크", "안토닌 드보르자크"],
    ["schubert", "슈베르트", "프란츠 슈베르트"],
    ["ravel", "라벨", "모리스 라벨"],
    ["sibelius", "시벨리우스", "장 시벨리우스"],
    ["liszt", "리스트", "프란츠 리스트"],
    ["mendelssohn", "멘델스존", "펠릭스 멘델스존"],
    ["handel", "헨델", "게오르크 프리드리히 헨델"],
    ["händel", "헨델", "게오르크 프리드리히 헨델"],
    ["gershwin", "거슈윈", "조지 거슈윈"],
    ["piazzolla", "피아졸라", "아스토르 피아졸라"],
    ["puccini", "푸치니", "자코모 푸치니"],
    ["verdi", "베르디", "주세페 베르디"],
    ["wagner", "바그너", "리하르트 바그너"],
    ["richard strauss", "리하르트 슈트라우스", "리하르트 슈트라우스"],
    ["strauss", "슈트라우스", "요한 슈트라우스 2세"],
    ["elgar", "엘가", "에드워드 엘가"],
    ["haydn", "하이든", "요제프 하이든"],
    ["schumann", "슈만", "로베르트 슈만"],
    ["prokofiev", "프로코피예프", "세르게이 프로코피예프"],
    ["shostakovich", "쇼스타코비치", "드미트리 쇼스타코비치"],
    ["stravinsky", "스트라빈스키", "이고르 스트라빈스키"],
    ["saint-saens", "생상스", "카미유 생상스"],
    ["saint-saëns", "생상스", "카미유 생상스"],
    ["faure", "포레", "가브리엘 포레"],
    ["fauré", "포레", "가브리엘 포레"],
    ["bizet", "비제", "조르주 비제"],
    ["rossini", "로시니", "조아키노 로시니"],
    ["bruckner", "브루크너", "안톤 브루크너"],
    ["paganini", "파가니니", "니콜로 파가니니"],
    ["bartok", "바르톡", "벨라 바르톡"],
    ["bartók", "바르톡", "벨라 바르톡"],
    ["satie", "사티", "에리크 사티"],
    ["albeniz", "알베니스", "이사크 알베니스"],
    ["albéniz", "알베니스", "이사크 알베니스"],
    ["pachelbel", "파헬벨", "요한 파헬벨"],
    ["mussorgsky", "무소륵스키", "모데스트 무소륵스키"],
    ["rimsky-korsakov", "림스키코르사코프", "니콜라이 림스키코르사코프"],
    ["grieg", "그리그", "에드바르 그리그"],
    ["holst", "홀스트", "구스타브 홀스트"],
    ["massenet", "마스네", "쥘 마스네"],
    ["borodin", "보로딘", "알렉산드르 보로딘"],
    ["sarasate", "사라사테", "파블로 데 사라사테"],
    ["franck", "프랑크", "세자르 프랑크"],
    ["smetana", "스메타나", "베드르지흐 스메타나"],
    ["berlin", "베를린", ""]
].filter(([, , full]) => full);

const WORK_MAP = [
    [/piano concerto/i, "피아노 협주곡"],
    [/violin concerto/i, "바이올린 협주곡"],
    [/cello concerto/i, "첼로 협주곡"],
    [/clarinet concerto/i, "클라리넷 협주곡"],
    [/horn concerto/i, "호른 협주곡"],
    [/flute concerto/i, "플루트 협주곡"],
    [/brandenburg concerto/i, "브란덴부르크 협주곡"],
    [/concerto/i, "협주곡"],
    [/symphony/i, "교향곡"],
    [/symphonie/i, "교향곡"],
    [/sinfonie/i, "교향곡"],
    [/piano sonata/i, "피아노 소나타"],
    [/violin sonata/i, "바이올린 소나타"],
    [/cello sonata/i, "첼로 소나타"],
    [/sonata/i, "소나타"],
    [/string quartet/i, "현악 사중주"],
    [/goldberg variations/i, "골드베르크 변주곡"],
    [/cello suite/i, "무반주 첼로 모음곡"],
    [/well-tempered clavier/i, "평균율 클라비어곡집"],
    [/st\.?\s*matthew passion/i, "마태 수난곡"],
    [/requiem/i, "레퀴엠"],
    [/four seasons/i, "사계"],
    [/moonlight/i, "월광"],
    [/emperor/i, "황제"],
    [/eroica/i, "영웅"],
    [/pastoral/i, "전원"],
    [/new world/i, "신세계"],
    [/pathetique|pathétique/i, "비창"],
    [/unfinished/i, "미완성"],
    [/jupiter/i, "주피터"],
    [/eine kleine nachtmusik/i, "아이네 클라이네 나흐트무지크"],
    [/magic flute|zauberflöte|zauberflote/i, "마술피리"],
    [/swan lake/i, "백조의 호수"],
    [/nutcracker/i, "호두까기 인형"],
    [/sleeping beauty/i, "잠자는 숲속의 미녀"],
    [/bolero|boléro/i, "볼레로"],
    [/la mer/i, "바다"],
    [/clair de lune/i, "달빛"],
    [/messiah/i, "메시아"],
    [/water music/i, "수상 음악"],
    [/rhapsody in blue/i, "랩소디 인 블루"],
    [/finlandia/i, "핀란디아"],
    [/pictures at an exhibition/i, "전람회의 그림"],
    [/winterreise/i, "겨울 나그네"],
    [/nocturne/i, "야상곡"],
    [/ballade/i, "발라드"],
    [/etude|étude/i, "연습곡"],
    [/prelude|prélude/i, "전주곡"],
    [/waltz|valse/i, "왈츠"],
    [/serenade/i, "세레나데"],
    [/overture/i, "서곡"],
    [/variations/i, "변주곡"],
    [/mass/i, "미사"],
    [/canon/i, "캐논"],
    [/libertango/i, "리베르탱고"],
    [/oblivion/i, "오블리비온"],
    [/la campanella/i, "라 캄파넬라"],
    [/liebestraum/i, "사랑의 꿈"],
    [/ave maria/i, "아베 마리아"],
    [/turandot/i, "투란도트"],
    [/la boh[eè]me/i, "라 보엠"],
    [/la traviata/i, "라 트라비아타"],
    [/carmen/i, "카르멘"],
    [/peer gynt/i, "페르 귄트"],
    [/the planets/i, "행성"],
    [/moldau|vltava/i, "나의 조국"],
    [/death and the maiden/i, "죽음과 소녀"]
];

const MUSIC_KEYWORDS = [
    "교향곡", "협주곡", "소나타", "작곡", "작품", "악장", "오페라", "변주곡",
    "모음곡", "서곡", "야상곡", "연습곡", "전주곡", "레퀴엠", "미사", "수난곡",
    "발레", "실내악", "현악", "피아노", "바이올린", "첼로", "지휘자", "작곡가",
    "음악", "Op.", "BWV", "K.", "RV", "D.", "Hob."
];

const NICKNAME_COMPOSER_MAP = [
    [/\beroica\b|영웅/i, "베토벤"],
    [/\bpastoral\b|전원/i, "베토벤"],
    [/\bmoonlight\b|월광/i, "베토벤"],
    [/\bemperor\b|황제/i, "베토벤"],
    [/\bappassionata\b|열정/i, "베토벤"],
    [/\bwaldstein\b|발트슈타인/i, "베토벤"],
    [/\bchoral\b|합창/i, "베토벤"],
    [/\bop\.?\s*55\b/i, "베토벤"],
    [/\bop\.?\s*67\b/i, "베토벤"],
    [/\bop\.?\s*125\b/i, "베토벤"],
    [/\bnew world\b|신세계/i, "드보르자크"],
    [/\bpathetique\b|pathétique|비창/i, "차이콥스키"],
    [/\bswan lake\b|백조의 호수/i, "차이콥스키"],
    [/\bnutcracker\b|호두까기 인형/i, "차이콥스키"],
    [/\bsleeping beauty\b|잠자는 숲속의 미녀/i, "차이콥스키"],
    [/\bunfinished\b|미완성/i, "슈베르트"],
    [/\bwinterreise\b|겨울 나그네/i, "슈베르트"],
    [/\bdeath and the maiden\b|죽음과 소녀/i, "슈베르트"],
    [/\bjupiter\b|주피터/i, "모차르트"],
    [/\beine kleine nachtmusik\b|아이네 클라이네/i, "모차르트"],
    [/\bmagic flute\b|zauberflöte|zauberflote|마술피리/i, "모차르트"],
    [/\bgoldberg\b|골드베르크/i, "바흐"],
    [/\bbrandenburg\b|브란덴부르크/i, "바흐"],
    [/\bmatthew passion\b|마태 수난곡/i, "바흐"],
    [/\bwell-tempered clavier\b|평균율/i, "바흐"],
    [/\bbolero\b|boléro|볼레로/i, "라벨"],
    [/\bla mer\b|바다/i, "드뷔시"],
    [/\bclair de lune\b|달빛/i, "드뷔시"],
    [/\bfour seasons\b|사계/i, "비발디"],
    [/\bmessiah\b|메시아/i, "헨델"],
    [/\bwater music\b|수상 음악/i, "헨델"],
    [/\brhapsody in blue\b|랩소디 인 블루/i, "거슈윈"],
    [/\bfinlandia\b|핀란디아/i, "시벨리우스"],
    [/\bpictures at an exhibition\b|전람회의 그림/i, "무소륵스키"],
    [/\blibertango\b|리베르탱고/i, "피아졸라"],
    [/\boblivion\b|오블리비온/i, "피아졸라"],
    [/\bturandot\b|투란도트/i, "푸치니"],
    [/\bla boh[eè]me\b|라 보엠/i, "푸치니"],
    [/\bla traviata\b|라 트라비아타/i, "베르디"],
    [/\bcarmen\b|카르멘/i, "비제"],
    [/\bpeer gynt\b|페르 귄트/i, "그리그"],
    [/\bthe planets\b|행성/i, "홀스트"]
];

const GENERIC_WORK_TYPES = new Set(["교향곡", "협주곡", "소나타", "피아노 협주곡", "바이올린 협주곡", "첼로 협주곡", "피아노 소나타", "현악 사중주", "야상곡", "연습곡", "전주곡", "왈츠", "미사"]);

function cleanNoise(raw) {
    return String(raw || "")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/\((?:official|live|hd|4k|audio|video|remaster|full|complete|concert|mv|hq|lp|cd|stereo|mono)[^)]*\)/gi, " ")
        .replace(/\b(official|video|audio|live|hd|4k|uhd|remastered|remaster|full|complete|concert|mv|hq|stereo|mono|berlin philharmonic|berliner philharmoniker|vienna philharmonic|wiener philharmoniker|deutsche grammophon|warner classics|decca|medici\.tv|hr-sinfonieorchester|karajan|bernstein|abbado|kleiber|dudamel|rattle|solti|b[oö]hm|argrich|argerich|cho|lim|yo-yo ma)\b/gi, " ")
        .replace(/[|·•—–_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function detectComposer(text) {
    const lower = text.toLowerCase();
    for (const [en, ko, fullKo] of COMPOSER_KO_MAP) {
        if (lower.includes(en) || text.includes(ko)) {
            return { en, ko, fullKo };
        }
    }
    for (const [re, ko] of NICKNAME_COMPOSER_MAP) {
        if (re.test(text)) {
            const match = COMPOSER_KO_MAP.find(([, cKo]) => cKo === ko);
            if (match) return { en: match[0], ko: match[1], fullKo: match[2] };
        }
    }
    return null;
}

function detectWork(text) {
    for (const [re, ko] of WORK_MAP) {
        if (re.test(text) || text.includes(ko)) {
            return ko;
        }
    }
    return null;
}

function detectNumber(text) {
    const koMatch = text.match(/(\d{1,2})\s*번/);
    if (koMatch) return koMatch[1];
    const enMatch = text.match(/\b(?:no\.?|nr\.?|#)\s*(\d{1,2})\b/i);
    if (enMatch) return enMatch[1];
    const symMatch = text.match(/(?:symphony|symphonie|sinfonie|concerto|sonata|quartet|ballade)\s+(\d{1,2})\b/i);
    if (symMatch) return symMatch[1];
    return null;
}

function summarizeExtract(rawExtract, maxLen = 220) {
    const cleaned = String(rawExtract || "").replace(/\s+/g, " ").trim();
    if (!cleaned) return "";
    if (cleaned.length <= maxLen) return cleaned;

    const sentences = cleaned.match(/[^.!?]+(?:다\.|니다\.|[.!?])/g);
    if (sentences && sentences.length > 0) {
        let out = "";
        for (const s of sentences) {
            if ((out + s).trim().length <= maxLen) {
                out = (out + " " + s).trim();
            } else {
                break;
            }
        }
        if (out.length >= 45) return out;
    }
    return cleaned.slice(0, maxLen - 1).trim() + "…";
}

function scoreResult(item, { composer, work, num }) {
    const title = String(item.title || "");
    const snippet = String(item.snippet || "").replace(/<[^>]+>/g, "");
    const combined = `${title} ${snippet}`;
    let score = 0;

    if (/동음이의|목록|분류|음반 목록/.test(title)) score -= 50;
    for (const kw of MUSIC_KEYWORDS) {
        if (combined.includes(kw)) score += 2;
    }
    if (composer) {
        if (title.includes(composer.ko)) score += 12;
        else if (snippet.includes(composer.ko)) score += 6;
    }
    if (work) {
        if (title.includes(work)) score += 18;
        else if (snippet.includes(work)) score += 8;
    }
    if (num) {
        if (title.includes(`${num}번`)) score += 16;
        else if (snippet.includes(`${num}번`)) score += 5;
        // Penalize wrong symphony/concerto number in title
        const otherNum = title.match(/(\d{1,2})번/);
        if (work && otherNum && otherNum[1] !== num) score -= 22;
    }
    return score;
}

async function wikiSearch(query) {
    const url = `https://ko.wikipedia.org/w/api.php?action=query&list=search&srlimit=5&utf8=1&format=json&srsearch=${encodeURIComponent(query)}`;
    const r = await fetch(url, {
        headers: { "User-Agent": "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app)" }
    });
    if (!r.ok) return [];
    const d = await r.json();
    return d?.query?.search || [];
}

async function wikiSummary(title) {
    const url = `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
    const r = await fetch(url, {
        headers: { "User-Agent": "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app)" }
    });
    if (!r.ok) return null;
    const d = await r.json();
    if (!d || d.type === "disambiguation" || !d.extract) return null;
    return d;
}

export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method === "OPTIONS") return res.status(204).end();

    const rawQ = String(req.query?.q || "").trim();
    const rawComposer = String(req.query?.composer || "").trim();
    const rawWork = String(req.query?.work || "").trim();
    const combinedRaw = [rawComposer, rawWork, rawQ].filter(Boolean).join(" ").trim();

    if (!combinedRaw) {
        return res.status(400).json({ found: false, error: "Missing query" });
    }

    const cleaned = cleanNoise(combinedRaw);
    const composer = detectComposer(`${rawComposer} ${combinedRaw}`);
    const work = detectWork(`${rawWork} ${cleaned}`);
    const num = detectNumber(`${rawWork} ${cleaned}`);

    // Build candidate queries ordered from most specific (work) to fallback (composer)
    const workQueries = [];
    if (work && composer) {
        if (num) workQueries.push(`${work} ${num}번 (${composer.ko})`);
        workQueries.push(`${composer.ko} ${work}${num ? ` ${num}번` : ""}`);
    } else if (work) {
        // Avoid guessing a random composer's generic Symphony No. N when no composer clue exists
        if (GENERIC_WORK_TYPES.has(work)) {
            res.setHeader("Cache-Control", "public, s-maxage=86400");
            return res.status(200).json({ found: false });
        }
        workQueries.push(`${work}${num ? ` ${num}번` : ""}`);
    } else if (cleaned.length >= 2) {
        workQueries.push(cleaned);
    }

    try {
        let best = null;
        let kind = "work";

        // 1) Try direct canonical work summary first when we have exact work + composer clues
        if (work && num && composer) {
            const direct = await wikiSummary(`${work} ${num}번 (${composer.ko})`);
            if (direct) {
                best = direct;
                kind = "work";
            }
        } else if (work && composer) {
            const directWithComp = await wikiSummary(`${work} (${composer.ko})`);
            if (directWithComp) {
                best = directWithComp;
                kind = "work";
            } else {
                const directNamed = await wikiSummary(work);
                if (directNamed && (directNamed.extract || "").includes(composer.ko)) {
                    best = directNamed;
                    kind = "work";
                }
            }
        }

        // 2) Try Korean Wikipedia search for the specific work
        if (!best) {
            for (const q of workQueries.slice(0, 2)) {
                const hits = await wikiSearch(q);
                if (!hits.length) continue;
                const ranked = hits
                    .map((h) => ({ h, s: scoreResult(h, { composer, work, num }) }))
                    .sort((a, b) => b.s - a.s);
                const minScore = work ? 14 : 10;
                if (ranked[0].s >= minScore) {
                    const summary = await wikiSummary(ranked[0].h.title);
                    if (summary) {
                        best = summary;
                        const t = summary.title || "";
                        kind = (composer && !t.includes("(") && t.includes(composer.ko)) ? "composer" : "work";
                        break;
                    }
                }
            }
        }

        // 3) Fallback to composer biography on Korean Wikipedia
        if (!best && composer) {
            const compSummary = await wikiSummary(composer.fullKo) || await wikiSummary(composer.ko);
            if (compSummary) {
                best = compSummary;
                kind = "composer";
            }
        }

        if (!best) {
            res.setHeader("Cache-Control", "public, s-maxage=86400");
            return res.status(200).json({ found: false });
        }

        const sourceUrl = best?.content_urls?.desktop?.page
            || best?.content_urls?.mobile?.page
            || `https://ko.wikipedia.org/wiki/${encodeURIComponent((best.title || "").replace(/ /g, "_"))}`;

        res.setHeader("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=2592000");
        return res.status(200).json({
            found: true,
            kind,
            title: best.title,
            summary: summarizeExtract(best.extract, 230),
            thumbnailUrl: best?.thumbnail?.source || "",
            sourceName: "한국어 위키백과",
            sourceUrl
        });
    } catch (err) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(502).json({ found: false, error: String(err) });
    }
}
