// 24시간 무료·광고 없는 검증된 클래식 라디오 스트림 (모두 HTTPS audio/mpeg)
export const RADIO_STATIONS = [
    {
        id: "rsc",
        name: "Radio Swiss Classic",
        country: "스위스 공영 · 광고 없음",
        desc: "클래식 애호가 1순위 · 24시간 중단 없는 명연주",
        initials: "SC",
        accent: "#b84f4f",
        hasLiveMeta: true,
        streamUrl: "https://stream.srg-ssr.ch/srgssr/rsc_de/mp3/128"
    },
    {
        id: "fm-concerts",
        name: "France Musique Concerts",
        country: "프랑스 공영 · 라이브 실황",
        desc: "파리 라디오프랑스 필하모닉 등 콘서트 실황 전문",
        initials: "FC",
        accent: "#5e7a9a",
        streamUrl: "https://icecast.radiofrance.fr/francemusiqueconcertsradiofrance-midfi.mp3"
    },
    {
        id: "fm-easy",
        name: "France Musique Classic Easy",
        country: "프랑스 공영 · 편안한 명곡",
        desc: "독서·휴식·밤 시간에 어울리는 서정적 클래식",
        initials: "FE",
        accent: "#6f8596",
        streamUrl: "https://icecast.radiofrance.fr/francemusiqueeasyclassique-midfi.mp3"
    },
    {
        id: "wqxr",
        name: "WQXR New York",
        country: "미국 뉴욕 · 클래식 대표",
        desc: "뉴욕 필하모닉·카네기홀 소식과 폭넓은 선곡",
        initials: "WQ",
        accent: "#8f6f4c",
        hasLiveMeta: true,
        streamUrl: "https://stream.wqxr.org/wqxr-web"
    },
    {
        id: "br-klassik",
        name: "BR-KLASSIK",
        country: "독일 바이에른 방송",
        desc: "바이에른 방송교향악단(BRSO)의 고품격 클래식",
        initials: "BR",
        accent: "#5c7a7c",
        hasLiveMeta: true,
        streamUrl: "https://dispatcher.rndfnk.com/br/brklassik/live/mp3/mid"
    },
    {
        id: "npo-klassiek",
        name: "NPO Klassiek",
        country: "네덜란드 공영",
        desc: "로열 콘세르트허바우의 나라 · 감각적 선곡",
        initials: "NP",
        accent: "#a8704a",
        hasLiveMeta: true,
        streamUrl: "https://icecast.omroep.nl/radio4-bb-mp3"
    },
    {
        id: "classic-fm",
        name: "Classic FM UK",
        country: "영국 · 대중적 명곡",
        desc: "친숙한 명곡과 영화음악까지 편안하게",
        initials: "CF",
        accent: "#7a668c",
        streamUrl: "https://media-ice.musicradio.com/ClassicFMMP3"
    },
    {
        id: "venice",
        name: "Venice Classic Radio",
        country: "이탈리아 베니스",
        desc: "바로크·고전·낭만 명연주 24시간 논스톱",
        initials: "VC",
        accent: "#9c605c",
        hasLiveMeta: true,
        streamUrl: "https://uk2.streamingpulse.com/ssl/vcr1"
    },
    {
        id: "mpr",
        name: "YourClassical MPR",
        country: "미국 미네소타 공영",
        desc: "깔끔한 음질과 하루 종일 듣기 좋은 편성",
        initials: "MP",
        accent: "#6c8068",
        streamUrl: "https://cms.stream.publicradio.org/cms.mp3"
    }
];

export const AUDIO_PRESET_QUERIES = [
    { label: "베토벤 · 카라얀", q: "베토벤 카라얀" },
    { label: "모차르트", q: "모차르트 교향곡" },
    { label: "바흐 · 굴드", q: "바흐 글렌 굴드" },
    { label: "쇼팽 · 루빈스타인", q: "쇼팽 루빈스타인" },
    { label: "브람스", q: "브람스 교향곡" },
    { label: "차이콥스키", q: "차이콥스키" },
    { label: "비발디 사계", q: "비발디 사계" },
    { label: "라흐마니노프", q: "라흐마니노프 협주곡" }
];

// Archive.org에서 실제 MP3 재생이 검증된 작곡가별 추천 역사적 명반 55선 (0ms 즉시 노출)
const img = (id) => `https://archive.org/services/img/${id}`;

export const ARCHIVE_COMPOSER_GROUPS = [
    "베토벤", "모차르트", "바흐", "쇼팽", "브람스", "차이콥스키",
    "슈베르트", "드보르자크", "라흐마니노프", "말러", "비발디", "드뷔시",
    "헨델", "라벨", "명곡 모음"
];

export const FEATURED_ARCHIVE_ALBUMS = [
    // 베토벤 (5)
    { group: "베토벤", identifier: "HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47", title: "교향곡 4번 & 7번", creator: "카라얀 · 베를린 필", year: "1993", downloadsFormatted: "4,278회", tag: "명반", thumbnailUrl: img("HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47") },
    { group: "베토벤", identifier: "lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker", title: "교향곡 7번", creator: "카라얀 · 빈 필", year: "1961", downloadsFormatted: "3,278회", tag: "LP", thumbnailUrl: img("lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker") },
    { group: "베토벤", identifier: "SymphonyNo.3InEFlatMajorEroicaOp.55", title: "교향곡 3번 '영웅' Op.55", creator: "Archive Classic", year: "", downloadsFormatted: "5.9만회", tag: "전곡", thumbnailUrl: img("SymphonyNo.3InEFlatMajorEroicaOp.55") },
    { group: "베토벤", identifier: "LudwigVanBeethovenPianoSonataNo.14InCSharpMinorOp.27No.2MoonlightI.AdagioSostenutoFromCrimsonTide", title: "피아노 소나타 14번 '월광' 1악장", creator: "Beethoven", year: "", downloadsFormatted: "22.6만회", tag: "인기", thumbnailUrl: img("LudwigVanBeethovenPianoSonataNo.14InCSharpMinorOp.27No.2MoonlightI.AdagioSostenutoFromCrimsonTide") },
    { group: "베토벤", identifier: "LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember", title: "교향곡 5번 '운명' 1악장", creator: "Beethoven", year: "", downloadsFormatted: "15.1만회", tag: "인기", thumbnailUrl: img("LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember") },

    // 모차르트 (6)
    { group: "모차르트", identifier: "SymphonyNo.25InGMinorK.183", title: "교향곡 25번 g단조 K.183", creator: "Archive Classic", year: "", downloadsFormatted: "24.5만회", tag: "최다", thumbnailUrl: img("SymphonyNo.25InGMinorK.183") },
    { group: "모차르트", identifier: "PianoConcertoNo.20InDMollKV466", title: "피아노 협주곡 20번 d단조 K.466", creator: "Archive Classic", year: "", downloadsFormatted: "7.0만회", tag: "전곡", thumbnailUrl: img("PianoConcertoNo.20InDMollKV466") },
    { group: "모차르트", identifier: "WolfgangAmadeusMozartPianoConcertoNo.21InCMajorKV467II.AndanteFromJamesBondTheSpyWhoLovedMe", title: "피아노 협주곡 21번 K.467 2악장", creator: "Mozart", year: "", downloadsFormatted: "25.0만회", tag: "인기", thumbnailUrl: img("WolfgangAmadeusMozartPianoConcertoNo.21InCMajorKV467II.AndanteFromJamesBondTheSpyWhoLovedMe") },
    { group: "모차르트", identifier: "WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio", title: "클라리넷 협주곡 K.622 2악장", creator: "Mozart", year: "", downloadsFormatted: "10.7만회", tag: "명곡", thumbnailUrl: img("WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio") },
    { group: "모차르트", identifier: "WolfgangAmadeusMozartViolinConcertoNo.1InBFlat1.AllegroModeratoFromImmortalBeloved", title: "바이올린 협주곡 1번", creator: "Mozart", year: "", downloadsFormatted: "79.8만회", tag: "최다", thumbnailUrl: img("WolfgangAmadeusMozartViolinConcertoNo.1InBFlat1.AllegroModeratoFromImmortalBeloved") },
    { group: "모차르트", identifier: "WolfgangAmadeusMozartPianoSonataInAK311TurkishMarchFromTheTrumanShow", title: "터키 행진곡 (피아노 소나타)", creator: "Mozart", year: "", downloadsFormatted: "28.3만회", tag: "인기", thumbnailUrl: img("WolfgangAmadeusMozartPianoSonataInAK311TurkishMarchFromTheTrumanShow") },

    // 바흐 (3)
    { group: "바흐", identifier: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive", title: "골드베르크 변주곡", creator: "글렌 굴드 (Glenn Gould)", year: "1956", downloadsFormatted: "9,897회", tag: "전설 LP", thumbnailUrl: img("gould-glen-1956-goldberg-variations-by-bach-side-b-archive") },
    { group: "바흐", identifier: "BrandenburgConcertoNo.1InFMajor", title: "브란덴부르크 협주곡 1번", creator: "J.S. Bach", year: "", downloadsFormatted: "15.2만회", tag: "전곡", thumbnailUrl: img("BrandenburgConcertoNo.1InFMajor") },
    { group: "바흐", identifier: "BrandenburgConcertoNo2InFMajor", title: "브란덴부르크 협주곡 2번", creator: "J.S. Bach", year: "", downloadsFormatted: "6.7만회", tag: "전곡", thumbnailUrl: img("BrandenburgConcertoNo2InFMajor") },

    // 쇼팽 (3)
    { group: "쇼팽", identifier: "Complete_Chopin_Nocturnes", title: "쇼팽 야상곡(녹턴) 전곡 (42곡)", creator: "Chopin", year: "", downloadsFormatted: "13.6만회", tag: "전곡", thumbnailUrl: img("Complete_Chopin_Nocturnes") },
    { group: "쇼팽", identifier: "ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869", title: "야상곡 Op.9 No.2", creator: "아르투르 루빈스타인", year: "", downloadsFormatted: "7,175회", tag: "거장", thumbnailUrl: img("ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869") },
    { group: "쇼팽", identifier: "FredericChopinPianoConcertoNo.1InEMinorOp.11II.RomanceLarghetto", title: "피아노 협주곡 1번 2악장 로망스", creator: "Chopin", year: "", downloadsFormatted: "9.3만회", tag: "명곡", thumbnailUrl: img("FredericChopinPianoConcertoNo.1InEMinorOp.11II.RomanceLarghetto") },

    // 브람스 (4)
    { group: "브람스", identifier: "BRAHMSPianoConcertoNo.2-Horowitz-NEWTRANSFER", title: "피아노 협주곡 2번", creator: "블라디미르 호로비츠", year: "", downloadsFormatted: "9,162회", tag: "거장", thumbnailUrl: img("BRAHMSPianoConcertoNo.2-Horowitz-NEWTRANSFER") },
    { group: "브람스", identifier: "BrahmsSymphonyNo.4-koussevitzky", title: "교향곡 4번", creator: "쿠세비츠키 지휘", year: "", downloadsFormatted: "7,319회", tag: "전곡", thumbnailUrl: img("BrahmsSymphonyNo.4-koussevitzky") },
    { group: "브람스", identifier: "BrahmsDoubleConcerto_339", title: "이중 협주곡 (바이올린·첼로)", creator: "Brahms", year: "", downloadsFormatted: "8,828회", tag: "전곡", thumbnailUrl: img("BrahmsDoubleConcerto_339") },
    { group: "브람스", identifier: "uso20080202", title: "스메타나 나의 조국 · 브람스 협주곡 2번", creator: "USO Live (21곡)", year: "2008", downloadsFormatted: "1.1만회", tag: "실황", thumbnailUrl: img("uso20080202") },

    // 차이콥스키 (4)
    { group: "차이콥스키", identifier: "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER", title: "바이올린 협주곡", creator: "야샤 하이페츠 (Heifetz)", year: "", downloadsFormatted: "2.4만회", tag: "전설", thumbnailUrl: img("TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER") },
    { group: "차이콥스키", identifier: "TCHAIKOVSKYPianoConcertoNo.1-Horowitz-NEWTRANSFER", title: "피아노 협주곡 1번", creator: "블라디미르 호로비츠", year: "", downloadsFormatted: "1.2만회", tag: "전설", thumbnailUrl: img("TCHAIKOVSKYPianoConcertoNo.1-Horowitz-NEWTRANSFER") },
    { group: "차이콥스키", identifier: "TchaikovskySymphonyNo.5InEMinorOp.64-2ndMovement", title: "교향곡 5번 2악장", creator: "Tchaikovsky", year: "", downloadsFormatted: "1.6만회", tag: "명곡", thumbnailUrl: img("TchaikovskySymphonyNo.5InEMinorOp.64-2ndMovement") },
    { group: "차이콥스키", identifier: "ClassicalTchaikovskySwanLakeBallet", title: "백조의 호수 발레 모음", creator: "Tchaikovsky", year: "", downloadsFormatted: "8,033회", tag: "발레", thumbnailUrl: img("ClassicalTchaikovskySwanLakeBallet") },

    // 슈베르트 (4)
    { group: "슈베르트", identifier: "FischerDieskauDemusSchubertWinterreise", title: "겨울 나그네 전곡 (24곡)", creator: "피셔-디스카우 · 외르크 데무스", year: "", downloadsFormatted: "2,375회", tag: "전설", thumbnailUrl: img("FischerDieskauDemusSchubertWinterreise") },
    { group: "슈베르트", identifier: "SchubertSymphonyNo.5completewand", title: "교향곡 5번 전곡", creator: "귄터 반트 (Günter Wand)", year: "", downloadsFormatted: "3,759회", tag: "전곡", thumbnailUrl: img("SchubertSymphonyNo.5completewand") },
    { group: "슈베르트", identifier: "SchubertSymphonyNo.8unfinished_347", title: "교향곡 8번 '미완성'", creator: "Schubert", year: "", downloadsFormatted: "1,769회", tag: "전곡", thumbnailUrl: img("SchubertSymphonyNo.8unfinished_347") },
    { group: "슈베르트", identifier: "SCHUBERTSymphonyNo.9TheGreat-NEWTRANSFER", title: "교향곡 9번 '더 그레이트'", creator: "Schubert", year: "", downloadsFormatted: "2,132회", tag: "대곡", thumbnailUrl: img("SCHUBERTSymphonyNo.9TheGreat-NEWTRANSFER") },

    // 드보르자크 (4)
    { group: "드보르자크", identifier: "DVORAKCelloConcerto-Casals-NEWTRANSFER", title: "첼로 협주곡 b단조", creator: "파블로 카잘스 (Casals)", year: "", downloadsFormatted: "6,592회", tag: "전설", thumbnailUrl: img("DVORAKCelloConcerto-Casals-NEWTRANSFER") },
    { group: "드보르자크", identifier: "DvorakSymphonyNo.9newWorld-Szell-cleveland", title: "교향곡 9번 '신세계'", creator: "조지 셀 · 클리블랜드", year: "", downloadsFormatted: "9,211회", tag: "명반", thumbnailUrl: img("DvorakSymphonyNo.9newWorld-Szell-cleveland") },
    { group: "드보르자크", identifier: "Dvorak_Symphony_9", title: "교향곡 9번 '신세계' (5트랙)", creator: "Dvorak", year: "", downloadsFormatted: "3.0만회", tag: "인기", thumbnailUrl: img("Dvorak_Symphony_9") },
    { group: "드보르자크", identifier: "DvorakSymphonyNo.8", title: "교향곡 8번 G장조", creator: "Dvorak", year: "", downloadsFormatted: "5,702회", tag: "전곡", thumbnailUrl: img("DvorakSymphonyNo.8") },

    // 라흐마니노프 (4)
    { group: "라흐마니노프", identifier: "RachmaninoffPianoConcertoNo.22ndMvmtrubinsteinReiner", title: "피아노 협주곡 2번 2악장", creator: "루빈스타인 · 프리츠 라이너", year: "", downloadsFormatted: "2.0만회", tag: "거장", thumbnailUrl: img("RachmaninoffPianoConcertoNo.22ndMvmtrubinsteinReiner") },
    { group: "라흐마니노프", identifier: "RachmaninoffPianoConcertoNo.2InCMinorOp.16", title: "피아노 협주곡 2번 Op.16", creator: "Archive Classic", year: "", downloadsFormatted: "3.1만회", tag: "인기", thumbnailUrl: img("RachmaninoffPianoConcertoNo.2InCMinorOp.16") },
    { group: "라흐마니노프", identifier: "RachmaninoffPianoConcertoNo.2", title: "피아노 협주곡 2번 (전곡)", creator: "Rachmaninoff", year: "", downloadsFormatted: "1.3만회", tag: "전곡", thumbnailUrl: img("RachmaninoffPianoConcertoNo.2") },
    { group: "라흐마니노프", identifier: "Rachmaninoff-PianoConcertoNo.3InDMinorOp.30", title: "피아노 협주곡 3번 Op.30", creator: "Rachmaninoff", year: "", downloadsFormatted: "1.2만회", tag: "대곡", thumbnailUrl: img("Rachmaninoff-PianoConcertoNo.3InDMinorOp.30") },

    // 말러 (3)
    { group: "말러", identifier: "GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice", title: "교향곡 5번 아다지에토", creator: "Mahler", year: "", downloadsFormatted: "7.8만회", tag: "명곡", thumbnailUrl: img("GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice") },
    { group: "말러", identifier: "Mahler_Symphony_5", title: "교향곡 5번 전곡 (15트랙)", creator: "Mahler", year: "", downloadsFormatted: "5.1만회", tag: "전곡", thumbnailUrl: img("Mahler_Symphony_5") },
    { group: "말러", identifier: "uso20080601", title: "교향곡 2번 '부활' 실황", creator: "USO Live (15트랙)", year: "2008", downloadsFormatted: "2.8만회", tag: "실황", thumbnailUrl: img("uso20080601") },

    // 비발디 (3)
    { group: "비발디", identifier: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new", title: "사계 전곡 (12트랙)", creator: "번스타인 · 뉴욕 필", year: "1965", downloadsFormatted: "3.0만회", tag: "LP 명반", thumbnailUrl: img("lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new") },
    { group: "비발디", identifier: "FluteConcertoInGMinorRV104LaNotte", title: "플루트 협주곡 '밤' RV 104", creator: "Vivaldi", year: "", downloadsFormatted: "10.3만회", tag: "바로크", thumbnailUrl: img("FluteConcertoInGMinorRV104LaNotte") },
    { group: "비발디", identifier: "LuteConcertoInDRV93", title: "류트 협주곡 D장조 RV 93", creator: "Vivaldi", year: "", downloadsFormatted: "15.7만회", tag: "바로크", thumbnailUrl: img("LuteConcertoInDRV93") },

    // 드뷔시 (4)
    { group: "드뷔시", identifier: "ClairDeLunedebussy", title: "달빛 (Clair de Lune)", creator: "Debussy", year: "", downloadsFormatted: "23.0만회", tag: "최다", thumbnailUrl: img("ClairDeLunedebussy") },
    { group: "드뷔시", identifier: "ClaudeDebussyClairDeLuneFromTwilight", title: "달빛 (피아노 명연)", creator: "Debussy", year: "", downloadsFormatted: "19.5만회", tag: "인기", thumbnailUrl: img("ClaudeDebussyClairDeLuneFromTwilight") },
    { group: "드뷔시", identifier: "ClaudeDebussyLaFilleAuxCheveuxDeLinPreludeForPianoL.1178", title: "아마빛 머리의 소녀 (전주곡)", creator: "Debussy", year: "", downloadsFormatted: "25.0만회", tag: "명곡", thumbnailUrl: img("ClaudeDebussyLaFilleAuxCheveuxDeLinPreludeForPianoL.1178") },
    { group: "드뷔시", identifier: "ClaudeDebussyPreludeBook1IVLesSonsEtLesParfumsTournentDansLairDuSoirFromTheUsualSuspects", title: "전주곡 1권 IV '소리와 향기'", creator: "Debussy", year: "", downloadsFormatted: "5.7만회", tag: "피아노", thumbnailUrl: img("ClaudeDebussyPreludeBook1IVLesSonsEtLesParfumsTournentDansLairDuSoirFromTheUsualSuspects") },

    // 헨델 (4)
    { group: "헨델", identifier: "Handel_Messiah_Gardiner_100511", title: "메시아 전곡 (35트랙)", creator: "존 엘리엇 가디너 지휘", year: "", downloadsFormatted: "2.4만회", tag: "거장", thumbnailUrl: img("Handel_Messiah_Gardiner_100511") },
    { group: "헨델", identifier: "HandelWaterMusic", title: "수상음악 모음곡", creator: "Handel", year: "", downloadsFormatted: "2.8만회", tag: "바로크", thumbnailUrl: img("HandelWaterMusic") },
    { group: "헨델", identifier: "GeorgeFridericHandelWaterMusicSuiteNo.2No.1InDMajorI.AllegroFromDeadPoetsSociety", title: "수상음악 2번 알레그로", creator: "Handel", year: "", downloadsFormatted: "4.9만회", tag: "명곡", thumbnailUrl: img("GeorgeFridericHandelWaterMusicSuiteNo.2No.1InDMajorI.AllegroFromDeadPoetsSociety") },
    { group: "헨델", identifier: "GeorgeFridericHandelMessiahXLII.HallelujahFromDumbAndDumber", title: "메시아 '할렐루야' 합창", creator: "Handel", year: "", downloadsFormatted: "2.8만회", tag: "인기", thumbnailUrl: img("GeorgeFridericHandelMessiahXLII.HallelujahFromDumbAndDumber") },

    // 라벨 (1)
    { group: "라벨", identifier: "MauriceRavelPianoConcertoInGMajorI.AdagioAssai", title: "피아노 협주곡 G장조 아다지오", creator: "Ravel", year: "", downloadsFormatted: "24.8만회", tag: "명곡", thumbnailUrl: img("MauriceRavelPianoConcertoInGMajorI.AdagioAssai") },

    // 명곡 모음 (3)
    { group: "명곡 모음", identifier: "100ClassicalMusicMasterpieces", title: "클래식 명곡 100선 (전곡)", creator: "Various Artists", year: "", downloadsFormatted: "49.2만회", tag: "100곡", thumbnailUrl: img("100ClassicalMusicMasterpieces") },
    { group: "명곡 모음", identifier: "MusopenCollectionAsFlac", title: "Musopen 클래식 명곡 145선", creator: "Musopen Public Domain", year: "", downloadsFormatted: "24.3만회", tag: "145곡", thumbnailUrl: img("MusopenCollectionAsFlac") },
    { group: "명곡 모음", identifier: "ArcangeloCorelliConcertoGrossoOp.6No.8ChristmasConcertoInGMinorFromMasterAndCommander", title: "코렐리 크리스마스 협주곡", creator: "Corelli", year: "", downloadsFormatted: "8.8만회", tag: "바로크", thumbnailUrl: img("ArcangeloCorelliConcertoGrossoOp.6No.8ChristmasConcertoInGMinorFromMasterAndCommander") }
];

// === 오늘의 클래식 (작곡가 탄생일 + 거장의 명언) ===
export const COMPOSER_BIRTHDAYS = [
    { mmdd: "01-27", composer: "모차르트", group: "모차르트", year: 1756, msg: "오늘은 볼프강 아마데우스 모차르트(1756)의 탄생일입니다." },
    { mmdd: "01-31", composer: "슈베르트", group: "슈베르트", year: 1797, msg: "오늘은 프란츠 슈베르트(1797)의 탄생일입니다." },
    { mmdd: "02-03", composer: "멘델스존", group: "명곡 모음", year: 1809, msg: "오늘은 펠릭스 멘델스존(1809)의 탄생일입니다." },
    { mmdd: "02-23", composer: "헨델", group: "헨델", year: 1685, msg: "오늘은 게오르크 프리드리히 헨델(1685)의 탄생일입니다." },
    { mmdd: "03-01", composer: "쇼팽", group: "쇼팽", year: 1810, msg: "오늘은 프레데리크 쇼팽(1810)의 탄생일입니다." },
    { mmdd: "03-04", composer: "비발디", group: "비발디", year: 1678, msg: "오늘은 안토니오 비발디(1678)의 탄생일입니다." },
    { mmdd: "03-07", composer: "라벨", group: "라벨", year: 1875, msg: "오늘은 모리스 라벨(1875)의 탄생일입니다." },
    { mmdd: "03-11", composer: "피아졸라", group: "명곡 모음", year: 1921, msg: "오늘은 아스토르 피아졸라(1921)의 탄생일입니다." },
    { mmdd: "03-21", composer: "바흐", group: "바흐", year: 1685, msg: "오늘은 요한 제바스티안 바흐(1685)의 탄생일입니다." },
    { mmdd: "04-01", composer: "라흐마니노프", group: "라흐마니노프", year: 1873, msg: "오늘은 세르게이 라흐마니노프(1873)의 탄생일입니다." },
    { mmdd: "05-07", composer: "브람스", group: "브람스", year: 1833, msg: "오늘은 요하네스 브람스(1833)의 탄생일입니다." },
    { mmdd: "05-07", composer: "차이콥스키", group: "차이콥스키", year: 1840, msg: "오늘은 표트르 일리치 차이콥스키(1840)의 탄생일입니다." },
    { mmdd: "07-07", composer: "말러", group: "말러", year: 1860, msg: "오늘은 구스타프 말러(1860)의 탄생일입니다." },
    { mmdd: "08-22", composer: "드뷔시", group: "드뷔시", year: 1862, msg: "오늘은 클로드 드뷔시(1862)의 탄생일입니다." },
    { mmdd: "09-08", composer: "드보르자크", group: "드보르자크", year: 1841, msg: "오늘은 안토닌 드보르자크(1841)의 탄생일입니다." },
    { mmdd: "09-26", composer: "거슈윈", group: "명곡 모음", year: 1898, msg: "오늘은 조지 거슈윈(1898)의 탄생일입니다." },
    { mmdd: "12-16", composer: "베토벤", group: "베토벤", year: 1770, msg: "오늘은 루트비히 판 베토벤(1770)의 세례/탄생 기념일입니다." },
    { mmdd: "12-22", composer: "푸치니", group: "명곡 모음", year: 1858, msg: "오늘은 자코모 푸치니(1858)의 탄생일입니다." }
];

export const CLASSICAL_QUOTES = [
    { quote: "음악은 어떤 지혜나 철학보다 높은 계시이다.", author: "베토벤", group: "베토벤" },
    { quote: "음악은 음표 속이 아니라 음표 사이의 침묵 속에 있다.", author: "모차르트", group: "모차르트" },
    { quote: "음악의 목적과 존재 이유는 오직 영혼의 휴식이다.", author: "바흐", group: "바흐" },
    { quote: "단순함은 모든 예술의 최종 목표다.", author: "쇼팽", group: "쇼팽" },
    { quote: "음악은 영혼이 말하는 언어이며, 말이 끝나는 곳에서 시작된다.", author: "말러", group: "말러" },
    { quote: "음악은 두 개의 음 사이를 흐르는 공기를 듣는 것이다.", author: "드뷔시", group: "드뷔시" },
    { quote: "인생이 있다면 그것은 음악이 있기 때문이다.", author: "차이콥스키", group: "차이콥스키" },
    { quote: "영감은 일하는 사람에게만 찾아온다.", author: "차이콥스키", group: "차이콥스키" },
    { quote: "좋은 음악은 마음의 먼지를 씻어낸다.", author: "브람스", group: "브람스" },
    { quote: "음악은 평생에 걸쳐도 부족하지만, 한 생애는 음악을 위해 있다.", author: "라흐마니노프", group: "라흐마니노프" },
    { quote: "슬픔 없는 기쁨은 없다. 슈베르트의 선율이 그것을 안다.", author: "슈베르트", group: "슈베르트" },
    { quote: "나의 음악이 헨델처럼 사람들을 더 선하게 만들기를 바란다.", author: "헨델", group: "헨델" },
    { quote: "진정한 아름다움은 자연의 계절처럼 자연스럽게 흐른다.", author: "비발디", group: "비발디" },
    { quote: "고향의 멜로디는 어디를 가도 심장에 울린다.", author: "드보르자크", group: "드보르자크" },
    { quote: "완벽함이란 더 보탤 것이 없는 게 아니라 뺄 것이 없는 상태다.", author: "라벨", group: "라벨" }
];

// 시간대별 자동 추천 명반 매핑
export function getTimeOfDayRecommendation(hour = new Date().getHours()) {
    if (hour >= 5 && hour < 11) {
        return {
            icon: "☀️",
            label: "아침 클래식",
            desc: "상쾌하게 하루를 여는 바로크·고전",
            groups: ["비발디", "바흐", "모차르트"],
            albumIds: [
                "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new",
                "BrandenburgConcertoNo.1InFMajor",
                "WolfgangAmadeusMozartPianoSonataInAK311TurkishMarchFromTheTrumanShow"
            ]
        };
    }
    if (hour >= 11 && hour < 17) {
        return {
            icon: "🌤",
            label: "오후의 명연주",
            desc: "생기 있고 풍성한 교향곡·협주곡",
            groups: ["베토벤", "드보르자크", "헨델"],
            albumIds: [
                "HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47",
                "DvorakSymphonyNo.9newWorld-Szell-cleveland",
                "HandelWaterMusic"
            ]
        };
    }
    if (hour >= 17 && hour < 22) {
        return {
            icon: "🌆",
            label: "저녁 감상실",
            desc: "깊은 울림의 낭만파 대곡",
            groups: ["브람스", "차이콥스키", "라흐마니노프"],
            albumIds: [
                "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER",
                "RachmaninoffPianoConcertoNo.22ndMvmtrubinsteinReiner",
                "BRAHMSPianoConcertoNo.2-Horowitz-NEWTRANSFER"
            ]
        };
    }
    return {
        icon: "🌙",
        label: "밤의 야상곡",
        desc: "고요하게 내려앉는 피아노·현악 선율",
        groups: ["쇼팽", "드뷔시", "말러"],
        albumIds: [
            "ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869",
            "ClairDeLunedebussy",
            "GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice"
        ]
    };
}
