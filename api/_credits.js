// Extracts structured orchestra, conductor, and soloist credits from YouTube title, channel, and description.
import { soloists, orchestras, conductors } from "./_catalogData.js";

const EXTRA_ORCH_PATTERNS = [
  { re: /berliner philharmoniker|berlin philharmonic|베를린 필|\bbpo\b/i, name: "베를린 필하모닉 (Berliner Philharmoniker)" },
  { re: /wiener philharmoniker|vienna philharmonic|빈 필|\bvpo\b/i, name: "빈 필하모닉 (Wiener Philharmoniker)" },
  { re: /wiener symphoniker|vienna symphony|빈 교향악단/i, name: "빈 교향악단 (Wiener Symphoniker)" },
  { re: /concertgebouw|콘세르트허바우|콘세르트헤바우|\brco\b/i, name: "로열 콘세르트허바우 (RCO)" },
  { re: /london symphony orchestra|런던 심포니|런던 교향악단|\blso\b/i, name: "런던 심포니 오케스트라 (LSO)" },
  { re: /chicago symphony orchestra|시카고 심포니|시카고 교향악단|\bcso\b/i, name: "시카고 심포니 오케스트라 (CSO)" },
  { re: /new york philharmonic|뉴욕 필/i, name: "뉴욕 필하모닉" },
  { re: /bavarian radio symphony|symphonieorchester des bayerischen rundfunks|바이에른 방송|\bbrso\b/i, name: "바이에른 방송교향악단 (BRSO)" },
  { re: /hr-sinfonieorchester|frankfurt radio symphony|프랑크푸르트 방송/i, name: "프랑크푸르트 방송교향악단 (hr-Sinfonieorchester)" },
  { re: /gewandhausorchester|leipzig gewandhaus|게반트하우스/i, name: "라이프치히 게반트하우스 관현악단" },
  { re: /staatskapelle dresden|드레스덴 슈타츠카펠레|드레스덴 국립/i, name: "드레스덴 슈타츠카펠레" },
  { re: /m[uü]nchner philharmoniker|munich philharmonic|뮌헨 필/i, name: "뮌헨 필하모닉" },
  { re: /royal philharmonic orchestra|로열 필/i, name: "로열 필하모닉 오케스트라 (RPO)" },
  { re: /philharmonia orchestra|필하모니아 관현악단|필하모니아 오케스트라/i, name: "필하모니아 관현악단" },
  { re: /orchestre de paris|파리 오케스트라|파리 관현악단/i, name: "파리 관현악단" },
  { re: /accademia nazionale di santa cecilia|santa cecilia|산타 체칠리아/i, name: "산타 체칠리아 국립음악원 관현악단" },
  { re: /czech philharmonic|[čc]esk[aá] filharmonie|체코 필/i, name: "체코 필하모니 관현악단" },
  { re: /israel philharmonic|이스라엘 필/i, name: "이스라엘 필하모니 관현악단" },
  { re: /boston symphony|보스턴 심포니|보스턴 교향악단/i, name: "보스턴 교향악단" },
  { re: /cleveland orchestra|클리블랜드/i, name: "클리블랜드 관현악단" },
  { re: /philadelphia orchestra|필라델피아 오케스트라|필라델피아 관현악단/i, name: "필라델피아 관현악단" },
  { re: /los angeles philharmonic|\bla phil\b|로스앤젤레스 필/i, name: "로스앤젤레스 필하모닉" },
  { re: /san francisco symphony|샌프란시스코/i, name: "샌프란시스코 교향악단" },
  { re: /bbc symphony|bbc 심포니|bbc 교향악단/i, name: "BBC 교향악단" },
  { re: /nbc symphony|nbc 교향악단/i, name: "NBC 교향악단" },
  { re: /nhk symphony|nhk 심포니|nhk 교향악단/i, name: "NHK 교향악단" },
  { re: /seoul philharmonic|서울시향|서울시립교향악단/i, name: "서울시립교향악단" },
  { re: /kbs symphony|kbs 교향악단|kbs교향악단/i, name: "KBS교향악단" },
  { re: /budapest festival orchestra/i, name: "부다페스트 페스티벌 오케스트라" },
  { re: /academy of st\.?\s*martin in the fields/i, name: "아카데미 오브 세인트 마틴 인 더 필즈" },
  { re: /swr symphonieorchester/i, name: "SWR 교향악단" },
  { re: /wdr sinfonieorchester/i, name: "WDR 교향악단" },
  { re: /ndr elbphilharmonie/i, name: "NDR 엘프필하모니 오케스트라" },
  { re: /tonhalle-orchester/i, name: "취리히 톤할레 오케스트라" },
  { re: /mariinsky orchestra/i, name: "마린스키 오케스트라" },
  { re: /filarmonica della scala|la scala/i, name: "라 스칼라 필하모닉" },
  { re: /czech national symphony/i, name: "체코 국립 교향악단" }
];

function escapeRegex(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesAsciiWord(text, term) {
  if (!text || !term) return false;
  return new RegExp(`(?<![A-Za-zÀ-ÿ])${escapeRegex(term)}(?![A-Za-zÀ-ÿ])`, "i").test(text);
}

function matchFromList(text, list, useLastNameFallback = false) {
  if (!text) return "";
  for (const item of list) {
    if (item.nameKo && text.includes(item.nameKo)) return item.nameKo;
    if (item.nameEn && includesAsciiWord(text, item.nameEn)) return item.nameKo;
    if (item.queryTerm && includesAsciiWord(text, item.queryTerm)) return item.nameKo;
    if (useLastNameFallback && item.queryTerm) {
      const last = item.queryTerm.trim().split(/\s+/).slice(-1)[0];
      if (last && last.length >= 6 && includesAsciiWord(text, last)) {
        return item.nameKo;
      }
    }
  }
  return "";
}

function extractLabeledField(description, labelPattern) {
  if (!description) return "";
  const re = new RegExp(`^(?:${labelPattern})\\s*[:\\-–]\\s*(.{2,64})$`, "im");
  const m = description.match(re);
  if (!m) return "";
  return m[1]
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\s+/g, " ")
    .replace(/[,.;|]+$/, "")
    .trim()
    .slice(0, 60);
}

function matchOrchestra(text) {
  if (!text) return "";
  const hitCatalog = matchFromList(text, orchestras, false);
  if (hitCatalog) return hitCatalog;
  for (const rule of EXTRA_ORCH_PATTERNS) {
    if (rule.re.test(text)) return rule.name;
  }
  const generic = text.match(/\b([A-Z][A-Za-zÀ-ÿ'’.-]+(?:\s+[A-Z][A-Za-zÀ-ÿ'’.-]+){0,4}\s+(?:Philharmonic Orchestra|Symphony Orchestra|Chamber Orchestra|Philharmoniker|Symphoniker|Sinfonieorchester|Symphonieorchester|Staatskapelle|Philharmonia|Philharmonic))\b/);
  if (generic && generic[1].length <= 58) {
    return generic[1].trim();
  }
  const frGeneric = text.match(/\b(Orchestre\s+(?:de|des|du|national|philharmonique)\s+[A-Z][A-Za-zÀ-ÿ'’.-]+(?:\s+[A-Z][A-Za-zÀ-ÿ'’.-]+){0,3})\b/);
  if (frGeneric && frGeneric[1].length <= 58) {
    return frGeneric[1].trim();
  }
  return "";
}

export function extractYouTubeCredits(title = "", channelTitle = "", description = "") {
  const primary = `${title} ${channelTitle}`.trim();
  const rawDesc = String(description || "").slice(0, 1600);
  const descFlat = rawDesc.replace(/\s+/g, " ");

  const labeledOrch = extractLabeledField(rawDesc, "Orchestra|Ensemble|오케스트라|관현악단|연주\\s*단체");
  const labeledCond = extractLabeledField(rawDesc, "Conductor|Conducted by|지휘|지휘자");
  const labeledSolo = extractLabeledField(rawDesc, "Soloist|Piano|Violin|Cello|Viola|Flute|Clarinet|Soprano|Tenor|Baritone|협연|연주자|독주|피아노|바이올린|첼로");

  const orchestra =
    matchOrchestra(primary) ||
    matchOrchestra(labeledOrch) ||
    labeledOrch ||
    matchOrchestra(descFlat);

  const conductor =
    matchFromList(primary, conductors, true) ||
    matchFromList(labeledCond, conductors, true) ||
    labeledCond ||
    matchFromList(descFlat, conductors, false);

  const soloist =
    matchFromList(primary, soloists, true) ||
    matchFromList(labeledSolo, soloists, true) ||
    labeledSolo ||
    matchFromList(descFlat, soloists, false);

  return { orchestra, conductor, soloist };
}
