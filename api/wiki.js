// Vercel Serverless Function: GET /api/wiki?q=<title>&composer=<optional>&work=<optional>
// Work-first Korean Wikipedia lookup with catalogue-number matching and fuller program-note extracts.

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
    ["barber", "바버", "새뮤얼 바버"]
];

// Direct canonical Korean Wikipedia work titles for famous pieces & nicknames
const CANONICAL_WORK_MAP = [
    [/für elise|fur elise|엘리제를 위하여/i, "엘리제를 위하여", "베토벤"],
    [/\beroica\b|영웅.*교향곡|교향곡\s*3.*영웅/i, "교향곡 3번 (베토벤)", "베토벤"],
    [/\bpastoral\b|전원.*교향곡/i, "교향곡 6번 (베토벤)", "베토벤"],
    [/\bmoonlight\b|월광/i, "피아노 소나타 14번 (베토벤)", "베토벤"],
    [/\bemperor\b|황제/i, "피아노 협주곡 5번 (베토벤)", "베토벤"],
    [/\bappassionata\b|열정/i, "피아노 소나타 23번 (베토벤)", "베토벤"],
    [/\bwaldstein\b|발트슈타인/i, "피아노 소나타 21번 (베토벤)", "베토벤"],
    [/\bkreutzer\b|크로이처/i, "바이올린 소나타 9번 (베토벤)", "베토벤"],
    [/\bspring\s+sonata\b|봄\s*소나타/i, "바이올린 소나타 5번 (베토벤)", "베토벤"],
    [/\btriple concerto\b|삼중 협주곡/i, "삼중 협주곡 (베토벤)", "베토벤"],
    [/\barchduke\b|대공/i, "피아노 삼중주 7번 (베토벤)", "베토벤"],
    [/\bchoral\b|합창/i, "교향곡 9번 (베토벤)", "베토벤"],
    [/\bop\.?\s*55\b/i, "교향곡 3번 (베토벤)", "베토벤"],
    [/\bop\.?\s*67\b/i, "교향곡 5번 (베토벤)", "베토벤"],
    [/\bop\.?\s*68\b/i, "교향곡 6번 (베토벤)", "베토벤"],
    [/\bop\.?\s*125\b/i, "교향곡 9번 (베토벤)", "베토벤"],
    [/\bop\.?\s*73\b/i, "피아노 협주곡 5번 (베토벤)", "베토벤"],
    [/eine kleine nachtmusik|아이네 클라이네/i, "아이네 클라이네 나흐트무지크", "모차르트"],
    [/\bjupiter\b|주피터/i, "교향곡 41번 (모차르트)", "모차르트"],
    [/magic flute|zauberflöte|zauberflote|마술피리/i, "마술피리", "모차르트"],
    [/turkish march|alla turca|터키 행진곡/i, "피아노 소나타 11번 (모차르트)", "모차르트"],
    [/air on the g string|g선상의 아리아/i, "G선상의 아리아", "바흐"],
    [/goldberg variations|골드베르크/i, "골트베르크 변주곡", "바흐"],
    [/brandenburg concerto|브란덴부르크/i, "브란덴부르크 협주곡", "바흐"],
    [/toccata and fugue|토카타와 푸가/i, "토카타와 푸가 라단조, BWV 565", "바흐"],
    [/st\.?\s*matthew passion|마태 수난곡/i, "마태 수난곡", "바흐"],
    [/well-tempered clavier|평균율/i, "평균율 클라비어곡집", "바흐"],
    [/fantasie[- ]?impromptu|즉흥환상곡/i, "즉흥환상곡 (쇼팽)", "쇼팽"],
    [/\braindrop\b|빗방울/i, "전주곡 Op. 28, 15번 (쇼팽)", "쇼팽"],
    [/\brevolutionary\b|혁명/i, "연습곡 Op. 10, 12번 (쇼팽)", "쇼팽"],
    [/\bheroic polonaise\b|영웅 폴로네이즈/i, "폴로네이즈 Op. 53 (쇼팽)", "쇼팽"],
    [/\bnew world\b|신세계/i, "교향곡 9번 (드보르자크)", "드보르자크"],
    [/swan lake|백조의 호수/i, "백조의 호수", "차이콥스키"],
    [/nutcracker|호두까기 인형/i, "호두까기 인형", "차이콥스키"],
    [/sleeping beauty|잠자는 숲속의 미녀/i, "잠자는 숲속의 미녀 (발레)", "차이콥스키"],
    [/1812 overture|1812년 서곡/i, "1812년 서곡", "차이콥스키"],
    [/\bunfinished\b|미완성/i, "교향곡 8번 (슈베르트)", "슈베르트"],
    [/winterreise|겨울 나그네/i, "겨울 나그네", "슈베르트"],
    [/death and the maiden|죽음과 소녀/i, "현악 사중주 14번 (슈베르트)", "슈베르트"],
    [/\btrout\b|송어/i, "피아노 오중주 (슈베르트)", "슈베르트"],
    [/\bresurrection\b|부활/i, "교향곡 2번 (말러)", "말러"],
    [/\btitan\b|거인/i, "교향곡 1번 (말러)", "말러"],
    [/symphony of a thousand|천인/i, "교향곡 8번 (말러)", "말러"],
    [/das lied von der erde|대지의 노래/i, "대지의 노래", "말러"],
    [/rhapsody on a theme of paganini|파가니니 주제/i, "파가니니 주제에 의한 랩소디", "라흐마니노프"],
    [/\bvocalise\b|보칼리제/i, "보칼리제", "라흐마니노프"],
    [/\bbolero\b|boléro|볼레로/i, "볼레로 (라벨)", "라벨"],
    [/pavane.*dead princess|pavane pour une infante|죽은 왕녀/i, "죽은 왕녀를 위한 파반느", "라벨"],
    [/\bla mer\b|교향시\s*바다/i, "바다 (드뷔시)", "드뷔시"],
    [/clair de lune|달빛/i, "베르가마스크 모음곡", "드뷔시"],
    [/four seasons|사계/i, "사계 (비발디)", "비발디"],
    [/\bmessiah\b|메시아/i, "메시아 (헨델)", "헨델"],
    [/water music|수상 음악/i, "수상 음악", "헨델"],
    [/rhapsody in blue|랩소디 인 블루/i, "랩소디 인 블루", "거슈윈"],
    [/\bfinlandia\b|핀란디아/i, "핀란디아", "시벨리우스"],
    [/pictures at an exhibition|전람회의 그림/i, "전람회의 그림", "무소륵스키"],
    [/scheherazade|세헤라자데|셰에라자데/i, "세헤라자데", "림스키코르사코프"],
    [/flight of the bumblebee|왕벌의 비행/i, "왕벌의 비행", "림스키코르사코프"],
    [/danse macabre|죽음의 무도/i, "죽음의 무도 (생상스)", "생상스"],
    [/carnival of the animals|동물의 사육제/i, "동물의 사육제", "생상스"],
    [/blue danube|아름답고 푸른 도나우/i, "아름답고 푸른 도나우", "슈트라우스"],
    [/radetzky march|라데츠키/i, "라데츠키 행진곡", "슈트라우스"],
    [/pomp and circumstance|위풍당당/i, "위풍당당 행진곡", "엘가"],
    [/adagio for strings|현을 위한 아다지오/i, "현을 위한 아다지오", "바버"],
    [/william tell|윌리엄 텔/i, "윌리엄 텔 서곡", "로시니"],
    [/gymnop[eé]die|짐노페디/i, "짐노페디", "사티"],
    [/\bla campanella\b|라 캄파넬라/i, "파가니니에 의한 대연습곡", "리스트"],
    [/\bliebestraum\b|사랑의 꿈/i, "사랑의 꿈", "리스트"],
    [/\bturandot\b|투란도트/i, "투란도트", "푸치니"],
    [/\bla boh[eè]me\b|라 보엠/i, "라 보엠", "푸치니"],
    [/\bla traviata\b|라 트라비아타/i, "라 트라비아타", "베르디"],
    [/\bcarmen\b|카르멘/i, "카르멘", "비제"],
    [/peer gynt|페르 귄트/i, "페르 귄트 (모음곡)", "그리그"],
    [/the planets|행성/i, "행성 (홀스트)", "홀스트"],
    [/\bmoldau\b|vltava|나의 조국/i, "나의 조국 (스메타나)", "스메타나"],
    [/\blibertango\b|리베르탱고/i, "리베르탱고", "피아졸라"],
    [/\boblivion\b|오블리비온/i, "오블리비온 (피아졸라)", "피아졸라"],
    [/hungarian rhapsody|헝가리 광시곡/i, "헝가리 광시곡", "리스트"],
    [/hungarian dance|헝가리 무곡/i, "헝가리 무곡", "브람스"],
    [/slavonic dance|슬라브 무곡/i, "슬라브 무곡", "드보르자크"],
    [/\bcanon\b.*d|캐논/i, "캐논 (파헬벨)", "파헬벨"]
];

const WORK_MAP = [
    [/piano concerto/i, "피아노 협주곡"],
    [/violin concerto/i, "바이올린 협주곡"],
    [/cello concerto/i, "첼로 협주곡"],
    [/clarinet concerto/i, "클라리넷 협주곡"],
    [/horn concerto/i, "호른 협주곡"],
    [/flute concerto/i, "플루트 협주곡"],
    [/concerto/i, "협주곡"],
    [/symphony|symphonie|sinfonie/i, "교향곡"],
    [/piano sonata/i, "피아노 소나타"],
    [/violin sonata/i, "바이올린 소나타"],
    [/cello sonata/i, "첼로 소나타"],
    [/sonata/i, "소나타"],
    [/string quartet/i, "현악 사중주"],
    [/piano trio/i, "피아노 삼중주"],
    [/cello suite/i, "무반주 첼로 모음곡"],
    [/requiem/i, "레퀴엠"],
    [/nocturne/i, "야상곡"],
    [/ballade/i, "발라드"],
    [/etude|étude/i, "연습곡"],
    [/prelude|prélude/i, "전주곡"],
    [/impromptu/i, "즉흥곡"],
    [/polonaise/i, "폴로네이즈"],
    [/mazurka/i, "마주르카"],
    [/waltz|valse/i, "왈츠"],
    [/serenade/i, "세레나데"],
    [/overture/i, "서곡"],
    [/variations/i, "변주곡"],
    [/mass/i, "미사"],
    [/partita/i, "파르티타"],
    [/suite/i, "모음곡"],
    [/rhapsody/i, "광시곡"]
];

const GENERIC_WORK_TYPES = new Set([
    "교향곡", "협주곡", "소나타", "피아노 협주곡", "바이올린 협주곡", "첼로 협주곡",
    "피아노 소나타", "바이올린 소나타", "첼로 소나타", "현악 사중주", "피아노 삼중주",
    "야상곡", "연습곡", "전주곡", "즉흥곡", "폴로네이즈", "마주르카", "왈츠",
    "미사", "변주곡", "파르티타", "모음곡", "서곡"
]);

const MUSIC_KEYWORDS = [
    "교향곡", "협주곡", "소나타", "작곡", "작품", "악장", "오페라", "변주곡",
    "모음곡", "서곡", "야상곡", "연습곡", "전주곡", "레퀴엠", "미사", "수난곡",
    "발레", "실내악", "현악", "피아노", "바이올린", "첼로", "초연", "작품번호",
    "조성", "Op.", "BWV", "K.", "RV", "D.", "Hob."
];

function cleanNoise(raw) {
    return String(raw || "")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/\((?:official|live|hd|4k|audio|video|remaster|full|complete|concert|mv|hq|lp|cd|stereo|mono)[^)]*\)/gi, " ")
        .replace(/\b(official|video|audio|live|hd|4k|uhd|remastered|remaster|full|complete|concert|mv|hq|stereo|mono|berlin philharmonic|berliner philharmoniker|vienna philharmonic|wiener philharmoniker|deutsche grammophon|warner classics|decca|medici\.tv|hr-sinfonieorchester|karajan|bernstein|abbado|kleiber|dudamel|rattle|solti|b[oö]hm|argerich|cho|lim|yo-yo ma)\b/gi, " ")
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
    for (const [re, , ko] of CANONICAL_WORK_MAP) {
        if (re.test(text)) {
            const match = COMPOSER_KO_MAP.find(([, cKo]) => cKo === ko);
            if (match) return { en: match[0], ko: match[1], fullKo: match[2] };
        }
    }
    return null;
}

function detectCanonicalWork(text, composer) {
    // Disambiguate "Pathétique" carefully: Beethoven Op.13 Piano Sonata vs Tchaikovsky Symphony No.6
    if (/path[eé]tique|비창/i.test(text)) {
        if (composer?.ko === "베토벤" || /sonata|소나타|op\.?\s*13/i.test(text)) return "피아노 소나타 8번 (베토벤)";
        if (composer?.ko === "차이콥스키" || /symphon|교향곡|op\.?\s*74/i.test(text)) return "교향곡 6번 (차이콥스키)";
    }
    for (const [re, wikiTitle, hintKo] of CANONICAL_WORK_MAP) {
        if (re.test(text) && (!composer || composer.ko === hintKo)) {
            return wikiTitle;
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
    const symMatch = text.match(/(?:symphony|symphonie|sinfonie|concerto|sonata|quartet|ballade|trio)\s+(\d{1,2})\b/i);
    if (symMatch) return symMatch[1];
    return null;
}

function detectCatalogue(text) {
    const patterns = [
        /\b(BWV\s*\d+[a-z]?)\b/i,
        /\b(K\.?\s*\d+[a-z]?)\b/i,
        /\b(KV\s*\d+[a-z]?)\b/i,
        /\b(RV\s*\d+[a-z]?)\b/i,
        /\b(D\.?\s*\d+[a-z]?)\b/i,
        /\b(S\.?\s*\d+[a-z]?)\b/i,
        /\b(WoO\s*\d+)\b/i,
        /\b(Op\.?\s*\d+(?:\s*(?:No\.?|nr\.?|#)\s*\d+)?)\b/i
    ];
    for (const re of patterns) {
        const m = text.match(re);
        if (m) return m[1].replace(/\s+/g, " ").trim();
    }
    return null;
}

function splitSummaryAndFull(rawExtract, summaryMax = 185, fullMax = 720) {
    const cleaned = String(rawExtract || "")
        .replace(/={2,}\s*([^=]+?)\s*={2,}/g, "\n")
        .replace(/\.{3}\s*$/g, "")
        .replace(/\n{2,}/g, "\n")
        .replace(/[ \t]+/g, " ")
        .trim();
    if (!cleaned) return { summary: "", fullText: "" };

    const flat = cleaned.replace(/\n+/g, " ").trim();
    const sentences = flat.match(/[^.!?]+(?:다\.|니다\.|[.!?])/g) || [flat];

    let summary = "";
    for (const rawS of sentences) {
        const s = rawS.trim();
        if (!s) continue;
        const next = (summary + " " + s).trim();
        if (next.length <= summaryMax || !summary) {
            summary = next;
        } else {
            break;
        }
    }
    if (summary.length > summaryMax + 40) {
        summary = summary.slice(0, summaryMax).trim() + "…";
    }

    let fullText = "";
    for (const rawS of sentences) {
        const s = rawS.trim();
        if (!s) continue;
        const next = (fullText + " " + s).trim();
        if (next.length <= fullMax || !fullText) {
            fullText = next;
        } else {
            break;
        }
    }
    if (fullText.length > fullMax + 40) {
        fullText = fullText.slice(0, fullMax).trim() + "…";
    }

    return { summary, fullText };
}

function isComposerBioTitle(title, composer) {
    const t = String(title || "").trim();
    if (!composer) return false;
    if (t === composer.ko || t === composer.fullKo) return true;
    // Short bio titles like "표트르 차이콥스키" (without parenthetical work qualifier)
    if (!t.includes("(") && !/(교향곡|협주곡|소나타|사중주|삼중주|변주곡|모음곡|서곡|오페라|야상곡|연습곡|전주곡|레퀴엠|미사|수난곡)/.test(t)) {
        if (t.includes(composer.ko) && t.split(/\s+/).length <= 3) return true;
    }
    return false;
}

function scoreWorkResult(item, { composer, work, num, catalogue }) {
    const title = String(item.title || "");
    const snippet = String(item.snippet || "").replace(/<[^>]+>/g, "");
    const combined = `${title} ${snippet}`;
    let score = 0;

    if (/동음이의|목록|분류|음반 목록|작품 목록|디스코그래피/.test(title)) score -= 60;
    // During work search, strongly prefer actual work pages over composer biographies
    if (isComposerBioTitle(title, composer)) score -= 35;

    for (const kw of MUSIC_KEYWORDS) {
        if (combined.includes(kw)) score += 2;
    }
    if (composer) {
        if (title.includes(`(${composer.ko})`) || title.includes(composer.ko)) score += 12;
        else if (snippet.includes(composer.ko)) score += 7;
    }
    if (work) {
        if (title.includes(work)) score += 20;
        else if (snippet.includes(work)) score += 9;
    }
    if (catalogue) {
        const catNum = (catalogue.match(/\d+/) || [])[0];
        if (catNum && title.includes(catNum)) score += 14;
        if (combined.toLowerCase().includes(catalogue.toLowerCase())) score += 18;
    }
    if (num) {
        if (title.includes(`${num}번`)) score += 18;
        else if (snippet.includes(`${num}번`)) score += 5;
        const otherNum = title.match(/(\d{1,2})번/);
        if (work && otherNum && otherNum[1] !== num) score -= 24;
    }
    return score;
}

const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app)";

async function wikiSearch(query) {
    const url = `https://ko.wikipedia.org/w/api.php?action=query&list=search&srlimit=6&utf8=1&format=json&srsearch=${encodeURIComponent(query)}`;
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return [];
    const d = await r.json();
    return d?.query?.search || [];
}

async function wikiFullIntro(title) {
    // Fetch intro + opening background/composition notes (up to ~780 chars) + thumbnail + canonical URL
    const url = `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|info|pageprops&exchars=780&explaintext=1&piprop=thumbnail&pithumbsize=320&inprop=url&ppprop=disambiguation&redirects=1&format=json&titles=${encodeURIComponent(title)}`;
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return null;
    const d = await r.json();
    const pages = Object.values(d?.query?.pages || {});
    if (!pages.length) return null;
    const p = pages[0];
    if (p.missing !== undefined) return null;
    if (p.pageprops && p.pageprops.disambiguation !== undefined) return null;
    if (!p.extract || p.extract.trim().length < 25) return null;
    return {
        title: p.title,
        extract: p.extract,
        thumbnailUrl: p.thumbnail?.source || "",
        sourceUrl: p.fullurl || `https://ko.wikipedia.org/wiki/${encodeURIComponent((p.title || "").replace(/ /g, "_"))}`
    };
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
    const canonicalTitle = detectCanonicalWork(combinedRaw, composer);
    const work = detectWork(`${rawWork} ${cleaned}`);
    const num = detectNumber(`${rawWork} ${cleaned}`);
    const catalogue = detectCatalogue(`${rawWork} ${cleaned}`);

    try {
        let best = null;
        let kind = "work";

        // 1) Direct canonical work title (nicknames, famous works, unambiguous Op. codes)
        if (canonicalTitle) {
            best = await wikiFullIntro(canonicalTitle);
            if (best) kind = "work";
        }

        // 2) Direct work + number + composer (e.g., 교향곡 5번 (베토벤))
        if (!best && work && composer) {
            if (num) {
                best = await wikiFullIntro(`${work} ${num}번 (${composer.ko})`);
                if (best) kind = "work";
            } else {
                best = await wikiFullIntro(`${work} (${composer.ko})`);
                if (best) kind = "work";
            }
        }

        // 3) Smart Korean Wikipedia work search (catalogue number first, then work+composer)
        if (!best) {
            const workQueries = [];
            if (catalogue && composer) workQueries.push(`${composer.ko} ${catalogue}`);
            if (work && composer) workQueries.push(`${composer.ko} ${work}${num ? ` ${num}번` : ""}`);
            if (!work && !catalogue && composer && cleaned.length >= 3) {
                workQueries.push(`${composer.ko} ${cleaned.slice(0, 45)}`);
            }
            if (!composer && work && !GENERIC_WORK_TYPES.has(work)) {
                workQueries.push(`${work}${num ? ` ${num}번` : ""}`);
            }

            for (const q of workQueries.slice(0, 3)) {
                const hits = await wikiSearch(q);
                if (!hits.length) continue;
                const ranked = hits
                    .map((h) => ({ h, s: scoreWorkResult(h, { composer, work, num, catalogue }) }))
                    .sort((a, b) => b.s - a.s);
                if (ranked[0].s >= 14) {
                    const candidate = await wikiFullIntro(ranked[0].h.title);
                    if (candidate && !isComposerBioTitle(candidate.title, composer)) {
                        best = candidate;
                        kind = "work";
                        break;
                    }
                }
            }
        }

        // 4) Last resort only: composer biography
        if (!best && composer) {
            best = await wikiFullIntro(composer.fullKo) || await wikiFullIntro(composer.ko);
            if (best) kind = "composer";
        }

        if (!best) {
            res.setHeader("Cache-Control", "public, s-maxage=86400");
            return res.status(200).json({ found: false });
        }

        const { summary, fullText } = splitSummaryAndFull(best.extract, 185, 680);

        res.setHeader("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=2592000");
        return res.status(200).json({
            found: true,
            kind,
            title: best.title,
            summary,
            fullText: fullText.length > summary.length + 20 ? fullText : "",
            thumbnailUrl: best.thumbnailUrl,
            sourceName: "한국어 위키백과",
            sourceUrl: best.sourceUrl
        });
    } catch (err) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(502).json({ found: false, error: String(err) });
    }
}
