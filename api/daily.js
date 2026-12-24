// Vercel Serverless Function: GET /api/daily
// Returns 1 verified classical music summary per KST calendar day from Korean Wikipedia REST API.

// Round-robin interleaved by composer so consecutive days always feature a different composer
const CLASSICAL_WIKI_ITEMS = [
    { title: "교향곡 9번 (베토벤)", label: "베토벤 · 교향곡 9번 '합창'", group: "베토벤" },
    { title: "레퀴엠 (모차르트)", label: "모차르트 · 레퀴엠", group: "모차르트" },
    { title: "골트베르크 변주곡", label: "바흐 · 골드베르크 변주곡", group: "바흐" },
    { title: "피아노 협주곡 1번 (쇼팽)", label: "쇼팽 · 피아노 협주곡 1번", group: "쇼팽" },
    { title: "교향곡 6번 (차이콥스키)", label: "차이콥스키 · 교향곡 6번 '비창'", group: "차이콥스키" },
    { title: "피아노 협주곡 2번 (라흐마니노프)", label: "라흐마니노프 · 피아노 협주곡 2번", group: "라흐마니노프" },
    { title: "바다 (드뷔시)", label: "드뷔시 · 교향시 바다", group: "드뷔시" },
    { title: "사계 (비발디)", label: "비발디 · 사계", group: "비발디" },
    { title: "교향곡 2번 (말러)", label: "말러 · 교향곡 2번 '부활'", group: "말러" },
    { title: "교향곡 1번 (브람스)", label: "브람스 · 교향곡 1번", group: "브람스" },
    { title: "교향곡 9번 (드보르자크)", label: "드보르자크 · 교향곡 9번 '신세계에서'", group: "드보르자크" },
    { title: "교향곡 8번 (슈베르트)", label: "슈베르트 · 교향곡 8번 '미완성'", group: "슈베르트" },
    { title: "볼레로 (라벨)", label: "라벨 · 볼레로", group: "라벨" },
    { title: "메시아 (헨델)", label: "헨델 · 오라토리오 메시아", group: "헨델" },
    { title: "랩소디 인 블루", label: "거슈윈 · 랩소디 인 블루", group: "거슈윈" },
    { title: "핀란디아", label: "시벨리우스 · 핀란디아", group: "시벨리우스" },
    { title: "교향곡 5번 (베토벤)", label: "베토벤 · 교향곡 5번 '운명'", group: "베토벤" },
    { title: "교향곡 40번 (모차르트)", label: "모차르트 · 교향곡 40번", group: "모차르트" },
    { title: "무반주 첼로 모음곡", label: "바흐 · 무반주 첼로 모음곡", group: "바흐" },
    { title: "야상곡 (쇼팽)", label: "쇼팽 · 야상곡", group: "쇼팽" },
    { title: "백조의 호수", label: "차이콥스키 · 백조의 호수", group: "차이콥스키" },
    { title: "피아노 협주곡 3번 (라흐마니노프)", label: "라흐마니노프 · 피아노 협주곡 3번", group: "라흐마니노프" },
    { title: "베르가마스크 모음곡", label: "드뷔시 · 베르가마스크 모음곡 ('달빛')", group: "드뷔시" },
    { title: "교향곡 5번 (말러)", label: "말러 · 교향곡 5번", group: "말러" },
    { title: "교향곡 4번 (브람스)", label: "브람스 · 교향곡 4번", group: "브람스" },
    { title: "첼로 협주곡 (드보르자크)", label: "드보르자크 · 첼로 협주곡", group: "드보르자크" },
    { title: "겨울 나그네", label: "슈베르트 · 겨울 나그네", group: "슈베르트" },
    { title: "수상 음악", label: "헨델 · 수상 음악", group: "헨델" },
    { title: "교향곡 3번 (베토벤)", label: "베토벤 · 교향곡 3번 '영웅'", group: "베토벤" },
    { title: "교향곡 41번 (모차르트)", label: "모차르트 · 교향곡 41번 '주피터'", group: "모차르트" },
    { title: "브란덴부르크 협주곡", label: "바흐 · 브란덴부르크 협주곡", group: "바흐" },
    { title: "발라드 1번 (쇼팽)", label: "쇼팽 · 발라드 1번", group: "쇼팽" },
    { title: "호두까기 인형", label: "차이콥스키 · 호두까기 인형", group: "차이콥스키" },
    { title: "목신의 오후에의 전주곡", label: "드뷔시 · 목신의 오후에의 전주곡", group: "드뷔시" },
    { title: "바이올린 협주곡 (브람스)", label: "브람스 · 바이올린 협주곡", group: "브람스" },
    { title: "피아노 협주곡 5번 (베토벤)", label: "베토벤 · 피아노 협주곡 5번 '황제'", group: "베토벤" },
    { title: "피아노 협주곡 21번 (모차르트)", label: "모차르트 · 피아노 협주곡 21번", group: "모차르트" },
    { title: "마태 수난곡 (바흐)", label: "바흐 · 마태 수난곡", group: "바흐" },
    { title: "피아노 협주곡 1번 (차이콥스키)", label: "차이콥스키 · 피아노 협주곡 1번", group: "차이콥스키" },
    { title: "교향곡 6번 (베토벤)", label: "베토벤 · 교향곡 6번 '전원'", group: "베토벤" },
    { title: "아이네 클라이네 나흐트무지크", label: "모차르트 · 아이네 클라이네 나흐트무지크", group: "모차르트" },
    { title: "평균율 클라비어곡집", label: "바흐 · 평균율 클라비어곡집", group: "바흐" },
    { title: "바이올린 협주곡 (차이콥스키)", label: "차이콥스키 · 바이올린 협주곡", group: "차이콥스키" },
    { title: "피아노 소나타 14번 (베토벤)", label: "베토벤 · 피아노 소나타 '월광'", group: "베토벤" },
    { title: "마술피리", label: "모차르트 · 오페라 마술피리", group: "모차르트" }
];

function getKstDateInfo(date = new Date()) {
    const kstMs = date.getTime() + 9 * 60 * 60 * 1000;
    const kst = new Date(kstMs);
    const year = kst.getUTCFullYear();
    const month = String(kst.getUTCMonth() + 1).padStart(2, "0");
    const day = String(kst.getUTCDate()).padStart(2, "0");
    const startOfYear = Date.UTC(year, 0, 0);
    const dayOfYear = Math.floor((Date.UTC(year, kst.getUTCMonth(), kst.getUTCDate()) - startOfYear) / 86400000);
    return { dateKey: `${year}-${month}-${day}`, year, dayOfYear };
}

function summarizeExtract(rawExtract, maxLen = 135) {
    const cleaned = String(rawExtract || "")
        .replace(/\s+/g, " ")
        .trim();
    if (!cleaned) return "";
    if (cleaned.length <= maxLen) return cleaned;

    // Prefer ending cleanly at the first sentence if reasonably long
    const firstSentenceEnd = cleaned.search(/(?:다\.|니다\.|었다\.|였다\.)/);
    if (firstSentenceEnd >= 30 && firstSentenceEnd + 2 <= maxLen) {
        return cleaned.slice(0, firstSentenceEnd + 2).trim();
    }
    const dotIdx = cleaned.indexOf(".", 35);
    if (dotIdx > 0 && dotIdx + 1 <= maxLen) {
        return cleaned.slice(0, dotIdx + 1).trim();
    }
    return cleaned.slice(0, maxLen - 1).trim() + "…";
}

export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method === "OPTIONS") return res.status(204).end();

    const { dateKey, year, dayOfYear } = getKstDateInfo();
    const baseIdx = (dayOfYear + year * 7) % CLASSICAL_WIKI_ITEMS.length;

    // Try today's deterministic pick, then up to 2 neighbors if a page is unavailable
    let lastError = null;
    for (let attempt = 0; attempt < 3; attempt++) {
        const item = CLASSICAL_WIKI_ITEMS[(baseIdx + attempt) % CLASSICAL_WIKI_ITEMS.length];
        const wikiApiUrl = `https://ko.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(item.title.replace(/ /g, "_"))}`;
        try {
            const response = await fetch(wikiApiUrl, {
                headers: {
                    "User-Agent": "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app)"
                }
            });
            if (!response.ok) {
                lastError = `HTTP ${response.status} (${item.title})`;
                continue;
            }
            const data = await response.json();
            if (data.type === "disambiguation" || !data.extract) {
                lastError = `Invalid summary (${item.title})`;
                continue;
            }
            const summary = summarizeExtract(data.extract, 135);
            const sourceUrl = data?.content_urls?.desktop?.page
                || data?.content_urls?.mobile?.page
                || `https://ko.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, "_"))}`;

            // Cache at Vercel CDN for 6 hours (same pick all KST day)
            res.setHeader("Cache-Control", "s-maxage=21600, stale-while-revalidate=86400");
            return res.status(200).json({
                date: dateKey,
                title: data.title || item.title,
                label: item.label,
                group: item.group,
                summary,
                sourceName: "한국어 위키백과",
                sourceUrl
            });
        } catch (err) {
            lastError = String(err);
        }
    }

    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({
        error: "Failed to fetch daily classical summary from Korean Wikipedia",
        detail: lastError
    });
};
