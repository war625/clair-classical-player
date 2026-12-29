// Extracts structured orchestra, conductor, soloist, composer, and work hints from YouTube/Archive metadata.
import { composers, soloists, orchestras, conductors } from "./_catalogData.js";

const EXTRA_ORCH_PATTERNS = [
  { re: /berliner philharmoniker|berlin philharmonic|베를린 필|\bbpo\b/i, name: "베를린 필하모닉 (Berliner Philharmoniker)" },
  { re: /wiener philharmoniker|vienna philharmonic|빈 필|\bvpo\b/i, name: "빈 필하모닉 (Wiener Philharmoniker)" },
  { re: /wiener symphoniker|vienna symphony|빈 교향악단/i, name: "빈 교향악단 (Wiener Symphoniker)" },
  { re: /concertgebouw|콘세르트허바우|콘세르트헤바우|\brco\b/i, name: "로열 콘세르트허바우 (RCO)" },
  { re: /london symphony orchestra|런던 심포니|런던 교향악단|\blso\b/i, name: "런던 심포니 오케스트라 (LSO)" },
  { re: /london philharmonic|런던 필하모닉|\blpo\b/i, name: "런던 필하모닉 오케스트라 (LPO)" },
  { re: /chicago symphony orchestra|시카고 심포니|시카고 교향악단|\bcso\b/i, name: "시카고 심포니 오케스트라 (CSO)" },
  { re: /new york philharmonic|뉴욕 필/i, name: "뉴욕 필하모닉" },
  { re: /bavarian radio symphony|symphonieorchester des bayerischen rundfunks|바이에른 방송|\bbrso\b/i, name: "바이에른 방송교향악단 (BRSO)" },
  { re: /hr-sinfonieorchester|frankfurt radio symphony|프랑크푸르트 방송/i, name: "프랑크푸르트 방송교향악단 (hr-Sinfonieorchester)" },
  { re: /gewandhausorchester|leipzig gewandhaus|게반트하우스/i, name: "라이프치히 게반트하우스 관현악단" },
  { re: /staatskapelle dresden|드레스덴 슈타츠카펠레|드레스덴 국립/i, name: "드레스덴 슈타츠카펠레" },
  { re: /staatskapelle berlin|베를린 슈타츠카펠레/i, name: "베를린 슈타츠카펠레" },
  { re: /m[uü]nchner philharmoniker|munich philharmonic|뮌헨 필/i, name: "뮌헨 필하모닉" },
  { re: /royal philharmonic orchestra|로열 필/i, name: "로열 필하모닉 오케스트라 (RPO)" },
  { re: /philharmonia orchestra|필하모니아 관현악단|필하모니아 오케스트라/i, name: "필하모니아 관현악단" },
  { re: /orchestre de paris|파리 오케스트라|파리 관현악단/i, name: "파리 관현악단" },
  { re: /orchestre national de france|프랑스 국립 관현악단/i, name: "프랑스 국립 관현악단" },
  { re: /orchestre philharmonique de radio france|라디오 프랑스 필하모닉/i, name: "라디오 프랑스 필하모닉" },
  { re: /orchestre de la suisse romande|스위스 로망드/i, name: "스위스 로망드 관현악단" },
  { re: /accademia nazionale di santa cecilia|santa cecilia|산타 체칠리아/i, name: "산타 체칠리아 국립음악원 관현악단" },
  { re: /czech philharmonic|[čc]esk[aá] filharmonie|체코 필/i, name: "체코 필하모니 관현악단" },
  { re: /israel philharmonic|이스라엘 필/i, name: "이스라엘 필하모니 관현악단" },
  { re: /boston symphony|보스턴 심포니|보스턴 교향악단/i, name: "보스턴 교향악단" },
  { re: /cleveland orchestra|클리블랜드 오케스트라|클리블랜드 관현악단/i, name: "클리블랜드 관현악단" },
  { re: /philadelphia orchestra|필라델피아 오케스트라|필라델피아 관현악단/i, name: "필라델피아 관현악단" },
  { re: /los angeles philharmonic|\bla phil\b|로스앤젤레스 필/i, name: "로스앤젤레스 필하모닉" },
  { re: /san francisco symphony|샌프란시스코 심포니|샌프란시스코 교향악단/i, name: "샌프란시스코 교향악단" },
  { re: /bbc symphony|bbc 심포니|bbc 교향악단/i, name: "BBC 교향악단" },
  { re: /nbc symphony|nbc 교향악단/i, name: "NBC 교향악단" },
  { re: /nhk symphony|nhk 심포니|nhk 교향악단/i, name: "NHK 교향악단" },
  { re: /seoul philharmonic|서울시향|서울시립교향악단/i, name: "서울시립교향악단" },
  { re: /kbs symphony|kbs 교향악단|kbs교향악단/i, name: "KBS교향악단" },
  { re: /korean national symphony|korean symphony|코리안심포니|국립심포니/i, name: "국립심포니오케스트라" },
  { re: /budapest festival orchestra|부다페스트 페스티벌/i, name: "부다페스트 페스티벌 오케스트라" },
  { re: /academy of st\.?\s*martin in the fields/i, name: "아카데미 오브 세인트 마틴 인 더 필즈" },
  { re: /academy of ancient music/i, name: "아카데미 오브 에인션트 뮤직" },
  { re: /orchestra of the age of enlightenment/i, name: "계몽시대 오케스트라" },
  { re: /mahler chamber orchestra/i, name: "말러 체임버 오케스트라" },
  { re: /chamber orchestra of europe/i, name: "유럽 체임버 오케스트라" },
  { re: /deutsche kammerphilharmonie bremen/i, name: "도이체 캄머필하모니 브레멘" },
  { re: /swr symphonieorchester|stuttgart radio symphony/i, name: "SWR 교향악단" },
  { re: /wdr sinfonieorchester|cologne radio symphony/i, name: "WDR 교향악단" },
  { re: /ndr elbphilharmonie|ndr sinfonieorchester/i, name: "NDR 엘프필하모니 오케스트라" },
  { re: /deutsches symphonie-orchester berlin|dso berlin/i, name: "베를린 도이체 심포니 오케스트라" },
  { re: /rundfunk-sinfonieorchester berlin|rsb berlin/i, name: "베를린 방송 교향악단" },
  { re: /tonhalle-orchester/i, name: "취리히 톤할레 오케스트라" },
  { re: /mariinsky orchestra/i, name: "마린스키 오케스트라" },
  { re: /filarmonica della scala|teatro alla scala/i, name: "라 스칼라 필하모닉" },
  { re: /oslo philharmonic/i, name: "오슬로 필하모닉" },
  { re: /gothenburg symphony/i, name: "예테보리 교향악단" },
  { re: /rotterdam philharmonic/i, name: "로테르담 필하모닉" },
  { re: /czech national symphony/i, name: "체코 국립 교향악단" }
];

const EXTRA_CONDUCTOR_PATTERNS = [
  { re: /furtw[aä]ngler|푸르트벵글러/i, name: "빌헬름 푸르트벵글러" },
  { re: /toscanini|토스카니니/i, name: "아르투로 토스카니니" },
  { re: /bruno walter|브루노 발터/i, name: "브루노 발터" },
  { re: /karl b[oö]hm|칼 뵘|카를 뵘/i, name: "카를 뵘" },
  { re: /georg solti|\bsolti\b|솔티/i, name: "게오르그 솔티" },
  { re: /john eliot gardiner|\bgardiner\b|가디너/i, name: "존 엘리엇 가디너" },
  { re: /klemperer|클렘페러|클렘퍼러/i, name: "오토 클렘퍼러" },
  { re: /ormandy|오르만디/i, name: "유진 오르만디" },
  { re: /zubin mehta|주빈 메타/i, name: "주빈 메타" },
  { re: /fritz reiner|프리츠 라이너/i, name: "프리츠 라이너" },
  { re: /george szell|\bszell\b|조지\s*셀/i, name: "조지 셀" },
  { re: /celibidache|첼리비다케/i, name: "세르지우 첼리비다케" },
  { re: /klaus m[aä]kel[aä]|클라우스 메켈레/i, name: "Klaus Mäkelä" },
  { re: /andris nelsons|넬손스/i, name: "안드리스 넬손스" },
  { re: /kirill petrenko|키릴 페트렌코/i, name: "키릴 페트렌코" },
  { re: /vasily petrenko|바실리 페트렌코/i, name: "Vasily Petrenko" },
  { re: /yannick n[eé]zet-s[eé]guin|네제세갱/i, name: "야닉 네제세갱" },
  { re: /antonio pappano|파파노/i, name: "안토니오 파파노" },
  { re: /paavo j[aä]rvi|파보 예르비/i, name: "파보 예르비" },
  { re: /neeme j[aä]rvi|네메 예르비/i, name: "네메 예르비" },
  { re: /esa-pekka salonen|살로넨/i, name: "에사페카 살로넨" },
  { re: /bernard haitink|하이팅크/i, name: "베르나르트 하이팅크" },
  { re: /mariss jansons|얀손스/i, name: "마리스 얀손스" },
  { re: /seiji ozawa|오자와 세이지/i, name: "오자와 세이지" },
  { re: /lorin maazel|로린 마젤/i, name: "로린 마젤" },
  { re: /kurt masur|쿠르트 마주어/i, name: "쿠르트 마주어" },
  { re: /nikolaus harnoncourt|아르농쿠르/i, name: "니콜라우스 아르농쿠르" },
  { re: /philippe herreweghe|헤레베헤/i, name: "필리프 헤레베헤" },
  { re: /william christie|윌리엄 크리스티/i, name: "윌리엄 크리스티" },
  { re: /christopher hogwood|크리스토퍼 호그우드/i, name: "크리스토퍼 호그우드" },
  { re: /trevor pinnock|트레버 피녹/i, name: "트레버 피녹" },
  { re: /giovanni antonini|조반니 안토니니/i, name: "조반니 안토니니" },
  { re: /ivan fischer|iv[aá]n fischer|이반 피셔/i, name: "이반 피셔" },
  { re: /jakub hr[uů][sš]a|야쿠프 흐루샤/i, name: "야쿠프 흐루샤" },
  { re: /lahav shani|라하브 샤니/i, name: "라하브 샤니" },
  { re: /andres orozco-estrada|andr[eé]s orozco-estrada|오로스코에스트라다/i, name: "Andrés Orozco-Estrada" },
  { re: /gianandrea noseda|노세다/i, name: "지아난드레아 노세다" },
  { re: /manfred honeck|만프레트 호네크/i, name: "만프레트 호네크" },
  { re: /christian thielemann|틸레만/i, name: "크리스티안 틸레만" },
  { re: /valery gergiev|게르기예프/i, name: "발레리 게르기예프" },
  { re: /yuri temirkanov|테미르카노프/i, name: "유리 테미르카노프" },
  { re: /evgeny mravinsky|므라빈스키/i, name: "예브게니 므라빈스키" },
  { re: /pierre monteux|피에르 몽퇴/i, name: "피에르 몽퇴" },
  { re: /charles munch|샤를 뮌슈/i, name: "샤를 뮌슈" },
  { re: /antal dor[aá]ti|안탈 도라티/i, name: "안탈 도라티" },
  { re: /g[uü]nter wand|귄터 반트/i, name: "귄터 반트" },
  { re: /serge koussevitzky|koussevitzky|쿠세비츠키/i, name: "세르게이 쿠세비츠키" },
  { re: /rafael kubel[ií]k|쿠벨리크/i, name: "라파엘 쿠벨리크" },
  { re: /colin davis|콜린 데이비스/i, name: "콜린 데이비스" },
  { re: /neville marriner|네빌 매리너/i, name: "네빌 매리너" }
];

const EXTRA_SOLOIST_PATTERNS = [
  { re: /maria callas|마리아 칼라스/i, name: "마리아 칼라스" },
  { re: /yehudi menuhin|\bmenuhin\b|메뉴인/i, name: "예후디 메뉴인" },
  { re: /jordi savall|조르디 사발/i, name: "조르디 사발" },
  { re: /wilhelm kempff|\bkempff\b|빌헬름 켐프/i, name: "빌헬름 켐프" },
  { re: /alfred brendel|\bbrendel\b|브렌델/i, name: "알프레트 브렌델" },
  { re: /evgeny kissin|\bkissin\b|키신/i, name: "예브게니 키신" },
  { re: /gidon kremer|\bkremer\b|기돈 크레머/i, name: "기돈 크레머" },
  { re: /renata tebaldi|\btebaldi\b|테발디/i, name: "레나타 테발디" },
  { re: /dietrich fischer-dieskau|fischer-dieskau|피셔-디스카우|피셔디스카우/i, name: "디트리히 피셔디스카우" },
  { re: /luciano pavarotti|파바로티/i, name: "루치아노 파바로티" },
  { re: /pl[aá]cido domingo|플라시도 도밍고/i, name: "플라시도 도밍고" },
  { re: /cecilia bartoli|체칠리아 바르톨리/i, name: "체칠리아 바르톨리" },
  { re: /ren[eé]e fleming|르네 플레밍/i, name: "르네 플레밍" },
  { re: /anna netrebko|안나 네트렙코/i, name: "안나 네트렙코" },
  { re: /jonas kaufmann|요나스 카우프만/i, name: "요나스 카우프만" },
  { re: /jacqueline du pr[eé]|뒤 프레/i, name: "재클린 뒤 프레" },
  { re: /andr[aá]s schiff|안드라스 쉬프/i, name: "안드라스 쉬프" },
  { re: /mitsuko uchida|미츠코 우치다/i, name: "우치다 미쓰코" },
  { re: /maurizio pollini|폴리니/i, name: "마우리치오 폴리니" },
  { re: /arturo benedetti michelangeli|미켈란젤리/i, name: "아르투로 베네데티 미켈란젤리" },
  { re: /claudio arrau|클라우디오 아라우/i, name: "클라우디오 아라우" },
  { re: /rad[uú] lupu|라두 루푸/i, name: "라두 루푸" },
  { re: /grigory sokolov|소콜로프/i, name: "그리고리 소콜로프" },
  { re: /arcadi volodos|볼로도스/i, name: "아르카디 볼로도스" },
  { re: /beatrice rana|베아트리체 라나/i, name: "Beatrice Rana" },
  { re: /bruce liu|브루스 리우/i, name: "브루스 리우" },
  { re: /alexandre kantorow|알렉상드르 캉토로프/i, name: "알렉상드르 캉토로프" },
  { re: /vikingu?r [oó]lafsson|비킹구르 올라프손/i, name: "비킹구르 올라프손" },
  { re: /igor levit|이고르 레비트/i, name: "이고르 레비트" },
  { re: /h[eé]l[eè]ne grimaud|엘렌 그리모/i, name: "엘렌 그리모" },
  { re: /leonidas kavakos|레오니다스 카바코스/i, name: "레오니다스 카바코스" },
  { re: /joshua bell|조슈아 벨/i, name: "조슈아 벨" },
  { re: /gil shaham|길 샤함/i, name: "길 샤함" },
  { re: /julia fischer|율리아 피셔/i, name: "율리아 피셔" },
  { re: /lisa batiashvili|리자 바티아슈빌리/i, name: "리자 바티아슈빌리" },
  { re: /patricia kopatchinskaja|코파친스카야/i, name: "파트리치아 코파친스카야" },
  { re: /james ehnes|제임스 에네스/i, name: "제임스 에네스" },
  { re: /renaud capu[cç]on|르노 카퓌송/i, name: "르노 카퓌송" },
  { re: /mischa maisky|미샤 마이스키/i, name: "미샤 마이스키" },
  { re: /steven isserlis|스티븐 이설리스/i, name: "스티븐 이설리스" },
  { re: /jean-guihen queyras|장기엔 케라스/i, name: "Jean-Guihen Queyras" },
  { re: /truls m[oø]rk|트룰스 뫼르크/i, name: "트룰스 뫼르크" },
  { re: /alisa weilerstein|알리사 와일러스타인/i, name: "Alisa Weilerstein" },
  { re: /emmanuel pahud|엠마누엘 파후드|에마뉘엘 파위/i, name: "에마뉘엘 파위" },
  { re: /albrecht mayer|알브레히트 마이어/i, name: "알브레히트 마이어" },
  { re: /martin fr[oö]st|마르틴 프뢰스트/i, name: "Martin Fröst" },
  { re: /andreas ottensamer|안드레아스 오텐자머/i, name: "안드레아스 오텐자머" },
  { re: /sabine meyer|자비네 마이어/i, name: "자비네 마이어" },
  { re: /alison balsom|앨리슨 발솜/i, name: "앨리슨 발솜" },
  { re: /tine thing helseth/i, name: "티네 팅 헬세트" },
  { re: /stefan dohr|슈테판 도어/i, name: "슈테판 도어" },
  { re: /andres segovia|andr[eé]s segovia|세고비아/i, name: "안드레스 세고비아" },
  { re: /john williams.*guitar|guitar.*john williams/i, name: "존 윌리엄스 (기타 연주자)" },
  { re: /julian bream|줄리언 브림/i, name: "줄리언 브림" },
  { re: /sunwook kim|김선욱/i, name: "김선욱" },
  { re: /dong-hyek lim|임동혁/i, name: "임동혁" },
  { re: /kun-woo paik|백건우/i, name: "백건우" },
  { re: /inmo yang|양인모/i, name: "양인모" },
  { re: /clara-jumi kang|강주미/i, name: "강주미" },
  { re: /han-na chang|장한나/i, name: "장한나" },
  { re: /jaemin han|한재민/i, name: "한재민" }
];

function foldAccents(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function escapeRegex(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesAsciiWord(text, term) {
  if (!text || !term) return false;
  const foldedText = foldAccents(text);
  const foldedTerm = foldAccents(term);
  return new RegExp(`(?<![A-Za-z])${escapeRegex(foldedTerm)}(?![A-Za-z])`, "i").test(foldedText);
}

function matchFromList(text, list, useLastNameFallback = false, excludeNames = new Set()) {
  if (!text) return "";
  for (const item of list) {
    if (excludeNames.has(item.nameKo) || (item.queryTerm && excludeNames.has(item.queryTerm.toLowerCase()))) {
      continue;
    }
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

function matchExtraPatterns(text, patterns, excludeNames = new Set()) {
  if (!text) return "";
  for (const p of patterns) {
    if (excludeNames.has(p.name)) continue;
    if (p.re.test(text)) return p.name;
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

function extractPhraseConductor(text) {
  if (!text) return "";
  const m1 = text.match(/(?:conducted\s+by|cond\.\s+|dir\.\s+|o\.l\.v\.?\s+)\s*([A-ZÀ-Ý][\p{L}'’.-]+(?:\s+(?:von|van|de|del|da|di|la|le|[A-ZÀ-Ý][\p{L}'’.-]+)){1,3})/iu);
  if (m1) return m1[1].replace(/[.,;:]+$/, "").trim();
  const m2 = text.match(/\b([A-ZÀ-Ý][\p{L}'’.-]+(?:\s+(?:von|van|de|del|da|di|la|le|[A-ZÀ-Ý][\p{L}'’.-]+)){1,3})\s*(?:,\s*|\(\s*)(?:conductor|dirigent|direttore|direction)\b/iu);
  if (m2) return m2[1].replace(/[.,;:]+$/, "").trim();
  return "";
}

function extractPhraseSoloist(text) {
  if (!text) return "";
  const m = text.match(/\b([A-ZÀ-Ý][\p{L}'’.-]+(?:\s+(?:von|van|de|del|da|di|la|le|[A-ZÀ-Ý][\p{L}'’.-]+)){1,3})\s*(?:,\s*|\(\s*)(?:piano|pianist|pianoforte|fortepiano|violin|violinist|cello|cellist|violoncello|viola|violist|flute|flutist|flautist|clarinet|clarinetist|oboe|oboist|bassoon|horn|trumpet|harp|harpist|guitar|guitarist|organ|organist|harpsichord|soprano|mezzo-?soprano|countertenor|contralto|tenor|baritone|bass)\b/iu);
  if (m) return m[1].replace(/[.,;:]+$/, "").trim();
  return "";
}

function matchOrchestra(text) {
  if (!text) return "";
  const hitCatalog = matchFromList(text, orchestras, false);
  if (hitCatalog) return hitCatalog;
  for (const rule of EXTRA_ORCH_PATTERNS) {
    if (rule.re.test(text)) return rule.name;
  }
  const generic = text.match(/\b([A-Z][A-Za-zÀ-ÿ'’.-]+(?:\s+(?:of|the|in|de|la|du|des|für|und|&|[A-Z][A-Za-zÀ-ÿ'’.-]+)){0,5}\s+(?:Philharmonic Orchestra|Symphony Orchestra|Chamber Orchestra|Radio Symphony|Festival Orchestra|String Quartet|Piano Quartet|Piano Trio|Baroque Orchestra|Philharmoniker|Symphoniker|Sinfonieorchester|Symphonieorchester|Kammerphilharmonie|Kammerorchester|Barockorchester|Staatskapelle|Philharmonia|Philharmonic|Sinfonietta))\b/);
  if (generic && generic[1].length <= 64) {
    return generic[1].trim();
  }
  const frGeneric = text.match(/\b((?:Orchestre|Filarmonica|Orquesta)\s+(?:de|des|du|della|del|national|philharmonique|symphonique|sinf[oó]nica)\s+[A-Z][A-Za-zÀ-ÿ'’.-]+(?:\s+[A-Z][A-Za-zÀ-ÿ'’.-]+){0,3})\b/);
  if (frGeneric && frGeneric[1].length <= 64) {
    return frGeneric[1].trim();
  }
  return "";
}

/**
 * Strips leading "Composer: " or "Composer - " prefix from a YouTube title so the composer
 * (e.g. Leonard Bernstein, Gustav Mahler, Sergei Rachmaninoff) isn't misread as soloist/conductor.
 */
export function splitYouTubeTitleHeader(title = "") {
  const raw = String(title || "").trim();
  if (!raw) return { composerHint: "", remainder: "" };
  const m = raw.match(/^([^:|–—-]{3,38}?)\s*(?::\s+|\s+[-–—]\s+)(.+)$/);
  if (!m) return { composerHint: "", remainder: raw };
  const head = m[1].trim();
  const hitComp = matchFromList(head, composers, true);
  if (hitComp) {
    return { composerHint: hitComp, remainder: m[2].trim() };
  }
  // "Firstname Lastname: Work" header for composers not in catalog (e.g. Leonard Bernstein, Gustav Holst)
  const isColonHeader = /^[^:]{3,38}:\s+/.test(raw);
  if (isColonHeader && /^[A-ZÀ-Ý][\p{L}'’.-]+(?:\s+(?:von|van|de|del|da|di|[A-ZÀ-Ý][\p{L}'’.-]+)){0,3}$/u.test(head) &&
      !/\b(?:symphony|concerto|sonata|live|official|orchestra|philharmonic|full|complete)\b/i.test(head)) {
    return { composerHint: head, remainder: m[2].trim() };
  }
  return { composerHint: "", remainder: raw };
}

export function extractYouTubeCredits(title = "", channelTitle = "", description = "") {
  const { composerHint, remainder } = splitYouTubeTitleHeader(title);
  // Exclude detected composer from automatic unmarked performer matching in title
  const excludeComposerSet = new Set();
  if (composerHint) {
    excludeComposerSet.add(composerHint);
    excludeComposerSet.add(composerHint.toLowerCase());
    const compEntry = composers.find((c) => c.nameKo === composerHint);
    if (compEntry?.queryTerm) excludeComposerSet.add(compEntry.queryTerm.toLowerCase());
    // Also exclude same person from conductor/soloist catalogs (composer-conductors like Bernstein)
    for (const p of [...conductors, ...soloists]) {
      if (p.queryTerm && includesAsciiWord(composerHint, p.queryTerm.split(/\s+/).slice(-1)[0])) {
        excludeComposerSet.add(p.nameKo);
      }
    }
  }

  const creditTitleArea = `${remainder} ${channelTitle}`.trim();
  const rawDesc = String(description || "").slice(0, 1800);
  const descFlat = rawDesc.replace(/\s+/g, " ");

  const labeledOrch = extractLabeledField(rawDesc, "Orchestra|Ensemble|오케스트라|관현악단|연주\\s*단체");
  const labeledCond = extractLabeledField(rawDesc, "Conductor|Conducted by|Direction|Dirigent|지휘|지휘자");
  const labeledSolo = extractLabeledField(rawDesc, "Soloist|Piano|Pianoforte|Fortepiano|Violin|Cello|Violoncello|Viola|Flute|Clarinet|Oboe|Horn|Trumpet|Harp|Guitar|Organ|Harpsichord|Soprano|Mezzo-soprano|Tenor|Baritone|Bass|협연|연주자|독주|피아노|바이올린|첼로|플루트|클라리넷|소프라노|테너|바리톤");

  const orchestra =
    matchOrchestra(creditTitleArea) ||
    matchOrchestra(labeledOrch) ||
    labeledOrch ||
    matchOrchestra(descFlat);

  const rawCondPhrase = extractPhraseConductor(creditTitleArea) || extractPhraseConductor(descFlat);
  const normCondPhrase = rawCondPhrase
    ? (matchFromList(rawCondPhrase, conductors, true) || matchExtraPatterns(rawCondPhrase, EXTRA_CONDUCTOR_PATTERNS) || rawCondPhrase)
    : "";

  const conductor =
    matchFromList(creditTitleArea, conductors, true, excludeComposerSet) ||
    matchExtraPatterns(creditTitleArea, EXTRA_CONDUCTOR_PATTERNS, excludeComposerSet) ||
    matchFromList(labeledCond, conductors, true) ||
    matchExtraPatterns(labeledCond, EXTRA_CONDUCTOR_PATTERNS) ||
    labeledCond ||
    normCondPhrase ||
    matchFromList(descFlat, conductors, false, excludeComposerSet) ||
    matchExtraPatterns(descFlat, EXTRA_CONDUCTOR_PATTERNS, excludeComposerSet);

  const rawSoloPhrase = extractPhraseSoloist(creditTitleArea) || extractPhraseSoloist(descFlat);
  const normSoloPhrase = rawSoloPhrase
    ? (matchFromList(rawSoloPhrase, soloists, true) || matchExtraPatterns(rawSoloPhrase, EXTRA_SOLOIST_PATTERNS) || rawSoloPhrase)
    : "";

  const soloist =
    matchFromList(creditTitleArea, soloists, true, excludeComposerSet) ||
    matchExtraPatterns(creditTitleArea, EXTRA_SOLOIST_PATTERNS, excludeComposerSet) ||
    matchFromList(labeledSolo, soloists, true) ||
    matchExtraPatterns(labeledSolo, EXTRA_SOLOIST_PATTERNS) ||
    labeledSolo ||
    normSoloPhrase ||
    matchFromList(descFlat, soloists, false, excludeComposerSet) ||
    matchExtraPatterns(descFlat, EXTRA_SOLOIST_PATTERNS, excludeComposerSet);

  return { orchestra, conductor, soloist, composerHint };
}
