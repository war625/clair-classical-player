// Extracts structured orchestra, conductor, and soloist credits from YouTube title, channel, and description.
import { soloists, orchestras, conductors } from "./_catalogData.js";

const EXTRA_ORCH_PATTERNS = [
  { re: /berliner philharmoniker|berlin philharmonic|\bbpo\b/i, name: "베를린 필하모닉 (Berliner Philharmoniker)" },
  { re: /wiener philharmoniker|vienna philharmonic|\bvpo\b/i, name: "빈 필하모닉 (Wiener Philharmoniker)" },
  { re: /concertgebouw|\brco\b/i, name: "로열 콘세르트허바우 (RCO)" },
  { re: /london symphony orchestra|\blso\b/i, name: "런던 심포니 오케스트라 (LSO)" },
  { re: /chicago symphony orchestra|\bcso\b/i, name: "시카고 심포니 오케스트라 (CSO)" },
  { re: /bavarian radio symphony|symphonieorchester des bayerischen rundfunks|\bbrso\b/i, name: "바이에른 방송교향악단 (BRSO)" },
  { re: /hr-sinfonieorchester|frankfurt radio symphony/i, name: "프랑크푸르트 방송교향악단 (hr-Sinfonieorchester)" },
  { re: /royal philharmonic orchestra/i, name: "로열 필하모닉 오케스트라 (RPO)" },
  { re: /budapest festival orchestra/i, name: "부다페스트 페스티벌 오케스트라" },
  { re: /swr symphonieorchester/i, name: "SWR 교향악단" },
  { re: /wdr sinfonieorchester/i, name: "WDR 교향악단" },
  { re: /ndr elbphilharmonie/i, name: "NDR 엘프필하모니 오케스트라" },
  { re: /tonhalle-orchester/i, name: "취리히 톤할레 오케스트라" },
  { re: /mariinsky orchestra/i, name: "마린스키 오케스트라" },
  { re: /filarmonica della scala|la scala/i, name: "라 스칼라 필하모닉" },
  { re: /czech national symphony/i, name: "체코 국립 교향악단" }
];

function matchFromList(text, list, useLastNameFallback = false) {
  if (!text) return "";
  const lower = text.toLowerCase();
  for (const item of list) {
    if (item.nameKo && text.includes(item.nameKo)) return item.nameKo;
    if (item.nameEn && lower.includes(item.nameEn.toLowerCase())) return item.nameKo;
    if (item.queryTerm && lower.includes(item.queryTerm.toLowerCase())) return item.nameKo;
    if (useLastNameFallback && item.queryTerm) {
      const last = item.queryTerm.trim().split(/\s+/).slice(-1)[0];
      if (last && last.length >= 6 && new RegExp(`\\b${last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)) {
        return item.nameKo;
      }
    }
  }
  return "";
}

function matchOrchestra(text) {
  if (!text) return "";
  const hitCatalog = matchFromList(text, orchestras, false);
  if (hitCatalog) return hitCatalog;
  for (const rule of EXTRA_ORCH_PATTERNS) {
    if (rule.re.test(text)) return rule.name;
  }
  // Generic fallback for real named ensembles (max 52 chars)
  const generic = text.match(/\b([A-Z][A-Za-zÀ-ÿ'’.-]+(?:\s+[A-Z][A-Za-zÀ-ÿ'’.-]+){0,3}\s+(?:Philharmonic Orchestra|Symphony Orchestra|Chamber Orchestra|Philharmoniker|Sinfonieorchester|Staatskapelle|Philharmonic))\b/);
  if (generic && generic[1].length <= 54) {
    return generic[1].trim();
  }
  return "";
}

export function extractYouTubeCredits(title = "", channelTitle = "", description = "") {
  const primary = `${title} ${channelTitle}`.trim();
  const descSlice = String(description || "").replace(/\s+/g, " ").slice(0, 600);

  const orchestra = matchOrchestra(primary) || matchOrchestra(descSlice);
  const conductor = matchFromList(primary, conductors, true) || matchFromList(descSlice, conductors, false);
  const soloist = matchFromList(primary, soloists, true) || matchFromList(descSlice, soloists, false);

  return { orchestra, conductor, soloist };
}
