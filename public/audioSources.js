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
        hasLiveMeta: true,
        streamUrl: "https://icecast.radiofrance.fr/francemusiqueconcertsradiofrance-midfi.mp3"
    },
    {
        id: "fm-easy",
        name: "France Musique Classic Easy",
        country: "프랑스 공영 · 편안한 명곡",
        desc: "독서·휴식·밤 시간에 어울리는 서정적 클래식",
        initials: "FE",
        accent: "#6f8596",
        hasLiveMeta: true,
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
        hasLiveMeta: true,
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
        hasLiveMeta: true,
        streamUrl: "https://cms.stream.publicradio.org/cms.mp3"
    },
    {
        id: "fm-opera",
        name: "France Musique Opéra",
        country: "프랑스 공영 · 오페라 전문",
        desc: "베르디·푸치니·모차르트 등 24시간 오페라 전곡·아리아",
        initials: "FO",
        accent: "#9c4e56",
        hasLiveMeta: true,
        streamUrl: "https://icecast.radiofrance.fr/francemusiqueopera-midfi.mp3"
    },
    {
        id: "fm-baroque",
        name: "France Musique Baroque",
        country: "프랑스 공영 · 바로크 전문",
        desc: "바흐·비발디·헨델 등 고음악·바로크 명연주",
        initials: "FB",
        accent: "#8c6d4d",
        hasLiveMeta: true,
        streamUrl: "https://icecast.radiofrance.fr/francemusiquebaroque-midfi.mp3"
    },
    {
        id: "fm-classiqueplus",
        name: "France Musique Classique Plus",
        country: "프랑스 공영 · 깊이 있는 명연",
        desc: "교향곡·협주곡·실내악의 깊이 있는 24시간 선곡",
        initials: "FP",
        accent: "#546e8a",
        hasLiveMeta: true,
        streamUrl: "https://icecast.radiofrance.fr/francemusiqueclassiqueplus-midfi.mp3"
    },
    {
        id: "orf-oe1",
        name: "ORF Ö1",
        country: "오스트리아 빈 공영",
        desc: "빈 필하모닉·잘츠부르크 본고장의 정통 클래식·문화",
        initials: "Ö1",
        accent: "#995c52",
        streamUrl: "https://orf-live.ors-shoutcast.at/oe1-q1a"
    },
    {
        id: "klassik-radio",
        name: "Klassik Radio",
        country: "독일 · 클래식 & 영화음악",
        desc: "독일 인기 클래식 방송 · 명곡과 시네마 사운드트랙",
        initials: "KR",
        accent: "#6e5c78",
        streamUrl: "https://stream.klassikradio.de/live/mp3-192/stream.klassikradio.de/"
    },
    {
        id: "bartok",
        name: "Bartók Rádió",
        country: "헝가리 국영 · 클래식",
        desc: "리스트·바르톡의 나라 · 중동유럽 정통 클래식 방송",
        initials: "BK",
        accent: "#5e7a66",
        streamUrl: "https://icast.connectmedia.hu/4741/mr3.mp3"
    },
    {
        id: "rai-radio3",
        name: "RAI Radio 3",
        country: "이탈리아 국영 · 문화·클래식",
        desc: "이탈리아 오페라·심포니 실황과 예술 프로그램",
        initials: "R3",
        accent: "#4f6d82",
        streamUrl: "https://icestreaming.rai.it/3.mp3"
    },
    {
        id: "all-classical",
        name: "All Classical Radio",
        country: "미국 포틀랜드 공영",
        desc: "24시간 광고 없이 흐르는 고음질 클래식",
        initials: "AC",
        accent: "#66788a",
        hasLiveMeta: true,
        streamUrl: "https://allclassical-ice.streamguys.com/ac128kmp3"
    },
    {
        id: "wcrb",
        name: "CRB Classical 99.5",
        country: "미국 보스턴 공영 (AAC)",
        desc: "보스턴 심포니(BSO) 실황과 24시간 클래식 방송",
        initials: "CR",
        accent: "#7a6856",
        streamUrl: "https://wgbh-live.streamguys1.com/classical-hi"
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

// Archive.org에서 실제 MP3 재생이 검증된 작곡가별 추천 역사적 명반 91선 (0ms 즉시 노출)
const img = (id) => `https://archive.org/services/img/${id}`;

export const ARCHIVE_COMPOSER_GROUPS = [
    "베토벤", "모차르트", "바흐", "쇼팽", "브람스", "차이콥스키",
    "슈베르트", "드보르자크", "라흐마니노프", "말러", "비발디", "드뷔시",
    "헨델", "라벨", "생상스", "리스트", "멘델스존", "시벨리우스",
    "하이든", "슈만", "바그너", "파가니니", "베르디", "푸치니",
    "쇼스타코비치", "그리그", "스메타나", "포레", "오펜바흐", "사티",
    "도니체티", "벨리니", "쇤베르크", "들리브", "거슈윈", "피아졸라",
    "명곡 모음"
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

    // 생상스 (2)
    { group: "생상스", identifier: "lp_cello-concerto-cello-encores-bach-sa_sir-edward-elgar-jacqueline-du-pre-sir", title: "첼로 명반 (엘가·생상스·바흐)", creator: "재클린 뒤 프레", year: "", downloadsFormatted: "5,577회", tag: "전설 LP", thumbnailUrl: img("lp_cello-concerto-cello-encores-bach-sa_sir-edward-elgar-jacqueline-du-pre-sir") },
    { group: "생상스", identifier: "geniesduclassique_vol3no16", title: "생상스 대표 명곡선 (17트랙)", creator: "Saint-Saëns", year: "", downloadsFormatted: "5,464회", tag: "전곡", thumbnailUrl: img("geniesduclassique_vol3no16") },

    // 리스트 (2)
    { group: "리스트", identifier: "AOC24R", title: "순례의 해 - 이탈리아 (14트랙)", creator: "Franz Liszt", year: "", downloadsFormatted: "6,674회", tag: "전곡", thumbnailUrl: img("AOC24R") },
    { group: "리스트", identifier: "LisztConcertoForPianoNo.1InEFlatMajor", title: "피아노 협주곡 1번 E♭장조", creator: "Franz Liszt", year: "", downloadsFormatted: "4,519회", tag: "전곡", thumbnailUrl: img("LisztConcertoForPianoNo.1InEFlatMajor") },

    // 멘델스존 (1)
    { group: "멘델스존", identifier: "MendelssohnViolinConcertoInEMinormenuhin", title: "바이올린 협주곡 Op.64", creator: "예후디 메뉴인", year: "", downloadsFormatted: "9,837회", tag: "거장", thumbnailUrl: img("MendelssohnViolinConcertoInEMinormenuhin") },

    // 시벨리우스 (2)
    { group: "시벨리우스", identifier: "sibelius-symphonies-1-7", title: "교향곡 1~7번 전곡 (22트랙)", creator: "Jean Sibelius", year: "", downloadsFormatted: "4,034회", tag: "전집", thumbnailUrl: img("sibelius-symphonies-1-7") },
    { group: "시벨리우스", identifier: "finlandia-the_music_of_sibelius_and_grieg-vinyl-1977", title: "핀란디아 · 시벨리우스 & 그리그 LP", creator: "Sibelius / Grieg", year: "1977", downloadsFormatted: "4,632회", tag: "LP", thumbnailUrl: img("finlandia-the_music_of_sibelius_and_grieg-vinyl-1977") },

    // 하이든 (2)
    { group: "하이든", identifier: "HaydnSymphonyNo.100military", title: "교향곡 100번 '군대'", creator: "Joseph Haydn", year: "", downloadsFormatted: "8,014회", tag: "전곡", thumbnailUrl: img("HaydnSymphonyNo.100military") },
    { group: "하이든", identifier: "franz-joseph-haydn-collection", title: "하이든 교향곡 대모음", creator: "Joseph Haydn", year: "", downloadsFormatted: "1.0만회", tag: "대집", thumbnailUrl: img("franz-joseph-haydn-collection") },

    // 슈만 (2)
    { group: "슈만", identifier: "geniesduclassique_vol2no15", title: "슈만 대표 명곡선 (35트랙)", creator: "Robert Schumann", year: "", downloadsFormatted: "3,845회", tag: "전곡", thumbnailUrl: img("geniesduclassique_vol2no15") },
    { group: "슈만", identifier: "lp_columbia-records-presents-vladimir-horowit_vladimir-horowitz-frdric-chopin-robert-sch_0", title: "쇼팽 · 슈만 피아노 명반", creator: "블라디미르 호로비츠", year: "", downloadsFormatted: "3,035회", tag: "거장 LP", thumbnailUrl: img("lp_columbia-records-presents-vladimir-horowit_vladimir-horowitz-frdric-chopin-robert-sch_0") },

    // 바그너 (2)
    { group: "바그너", identifier: "arturo-toscanini-nbc-the-last-concert-4-april-1954", title: "바그너 관현악 (최후의 콘서트)", creator: "토스카니니 · NBC", year: "1954", downloadsFormatted: "7,079회", tag: "역사적", thumbnailUrl: img("arturo-toscanini-nbc-the-last-concert-4-april-1954") },
    { group: "바그너", identifier: "lp_vagner-die-valkure-complete-opera_vilhelm-furtvngler", title: "오페라 '발퀴레' 전곡", creator: "빌헬름 푸르트벵글러", year: "", downloadsFormatted: "6,407회", tag: "거장 LP", thumbnailUrl: img("lp_vagner-die-valkure-complete-opera_vilhelm-furtvngler") },

    // 파가니니 (1)
    { group: "파가니니", identifier: "RuggieroRicci-PaganiniCaprices", title: "24개의 카프리스 전곡", creator: "루제로 리치", year: "", downloadsFormatted: "1.8만회", tag: "전곡", thumbnailUrl: img("RuggieroRicci-PaganiniCaprices") },

    // 베르디 (2)
    { group: "베르디", identifier: "giuseppe-verdi-the-best-of-verdi", title: "베르디 베스트 명곡 (16트랙)", creator: "Giuseppe Verdi", year: "", downloadsFormatted: "2,800회", tag: "명곡", thumbnailUrl: img("giuseppe-verdi-the-best-of-verdi") },
    { group: "베르디", identifier: "06AidaAct3.OnTheBanksOfThe", title: "오페라 '아이다' 명연", creator: "테발디 · 델 모나코", year: "", downloadsFormatted: "2,593회", tag: "오페라", thumbnailUrl: img("06AidaAct3.OnTheBanksOfThe") },

    // 푸치니 (1)
    { group: "푸치니", identifier: "parterreboxTurandotPucciniAct2", title: "오페라 '투란도트' 2막", creator: "Giacomo Puccini", year: "", downloadsFormatted: "7,376회", tag: "오페라", thumbnailUrl: img("parterreboxTurandotPucciniAct2") },

    // 쇼스타코비치 (2)
    { group: "쇼스타코비치", identifier: "dso20060204old", title: "교향곡 5번 d단조 Op.47", creator: "Shostakovich", year: "", downloadsFormatted: "1.4만회", tag: "전곡", thumbnailUrl: img("dso20060204old") },
    { group: "쇼스타코비치", identifier: "uso20110129", title: "후기 영화음악 명곡선 (21트랙)", creator: "Shostakovich", year: "", downloadsFormatted: "1.0만회", tag: "모음", thumbnailUrl: img("uso20110129") },

    // 그리그 (2)
    { group: "그리그", identifier: "109-allegro-molto-moderato", title: "그리그 대표 명곡선 (38트랙)", creator: "Edvard Grieg", year: "", downloadsFormatted: "11.1만회", tag: "최다", thumbnailUrl: img("109-allegro-molto-moderato") },
    { group: "그리그", identifier: "GRIEGPeerGyntcomplete", title: "페르 귄트 전곡 (32트랙)", creator: "Edvard Grieg", year: "", downloadsFormatted: "1.0만회", tag: "전곡", thumbnailUrl: img("GRIEGPeerGyntcomplete") },

    // 스메타나 (1)
    { group: "스메타나", identifier: "SMETANATheMoldau-NEWTRANSFER", title: "교향시 '몰다우'", creator: "Bedřich Smetana", year: "", downloadsFormatted: "2,318회", tag: "명곡", thumbnailUrl: img("SMETANATheMoldau-NEWTRANSFER") },

    // 포레 (2)
    { group: "포레", identifier: "ApresUnReve-GabrielFaure", title: "꿈결 후에 (Après un rêve)", creator: "Gabriel Fauré", year: "", downloadsFormatted: "1,964회", tag: "가곡", thumbnailUrl: img("ApresUnReve-GabrielFaure") },
    { group: "포레", identifier: "geniesduclassique_vol4no17", title: "포레 · 쇼송 명곡선", creator: "Gabriel Fauré", year: "", downloadsFormatted: "1,662회", tag: "모음", thumbnailUrl: img("geniesduclassique_vol4no17") },

    // 오펜바흐 (2)
    { group: "오펜바흐", identifier: "OFFENBACHLaVieParisienne", title: "파리의 생활 전곡 (50트랙)", creator: "Jacques Offenbach", year: "", downloadsFormatted: "5,199회", tag: "전곡", thumbnailUrl: img("OFFENBACHLaVieParisienne") },
    { group: "오펜바흐", identifier: "geniesduclassique_vol3no01", title: "오펜바흐 대표 명곡선", creator: "Jacques Offenbach", year: "", downloadsFormatted: "2,530회", tag: "모음", thumbnailUrl: img("geniesduclassique_vol3no01") },

    // 사티 (2)
    { group: "사티", identifier: "top.18", title: "에릭 사티 피아노 명곡집", creator: "Erik Satie", year: "", downloadsFormatted: "5,719회", tag: "피아노", thumbnailUrl: img("top.18") },
    { group: "사티", identifier: "Tribute_to_Satie", title: "에릭 사티 헌정 모음 (10트랙)", creator: "Erik Satie", year: "", downloadsFormatted: "4,208회", tag: "모음", thumbnailUrl: img("Tribute_to_Satie") },

    // 도니체티 (1)
    { group: "도니체티", identifier: "DonizettiG.LuciaDiLammermoor", title: "오페라 '람메르무어의 루치아'", creator: "Gaetano Donizetti", year: "", downloadsFormatted: "2,380회", tag: "오페라", thumbnailUrl: img("DonizettiG.LuciaDiLammermoor") },

    // 벨리니 (1)
    { group: "벨리니", identifier: "lp_bellini-la-sonnambula_maria-callas-nicola-monti-nicola-zaccaria", title: "오페라 '몽유병 여인'", creator: "마리아 칼라스", year: "", downloadsFormatted: "2,711회", tag: "전설 LP", thumbnailUrl: img("lp_bellini-la-sonnambula_maria-callas-nicola-monti-nicola-zaccaria") },

    // 쇤베르크 (2)
    { group: "쇤베르크", identifier: "lp_schoenberg-transfigured-night-verklarte-na_arnold-schoenberg-charles-martin-loeffler", title: "정화된 밤 Op.4", creator: "Arnold Schoenberg", year: "", downloadsFormatted: "2,222회", tag: "LP", thumbnailUrl: img("lp_schoenberg-transfigured-night-verklarte-na_arnold-schoenberg-charles-martin-loeffler") },
    { group: "쇤베르크", identifier: "lp_the-music-of-arnold-schoenberg-volume-iii_arnold-schoenberg-robert-craft-the-clevela", title: "쇤베르크 음악집 Vol.III", creator: "클리블랜드 오케스트라", year: "", downloadsFormatted: "1,404회", tag: "LP", thumbnailUrl: img("lp_the-music-of-arnold-schoenberg-volume-iii_arnold-schoenberg-robert-craft-the-clevela") },

    // 들리브 (2)
    { group: "들리브", identifier: "geniesduclassique_vol4no13", title: "들리브 대표 명곡선 (16트랙)", creator: "Léo Delibes", year: "", downloadsFormatted: "2,201회", tag: "모음", thumbnailUrl: img("geniesduclassique_vol4no13") },
    { group: "들리브", identifier: "germaine-feraldy-delibes-lakme-air-des-clochettes", title: "라크메 '종의 노래'", creator: "Léo Delibes", year: "", downloadsFormatted: "1,920회", tag: "오페라", thumbnailUrl: img("germaine-feraldy-delibes-lakme-air-des-clochettes") },

    // 거슈윈 (1)
    { group: "거슈윈", identifier: "GERSHWINPorgyAndBess-OriginalCast", title: "포기와 베스 (오리지널 캐스트)", creator: "George Gershwin", year: "", downloadsFormatted: "4,518회", tag: "명반", thumbnailUrl: img("GERSHWINPorgyAndBess-OriginalCast") },

    // 피아졸라 (1)
    { group: "피아졸라", identifier: "kronos-quartet-piazzolla-five-tango-sensations", title: "5개의 탱고 센세이션", creator: "크로노스 콰르텟", year: "", downloadsFormatted: "452회", tag: "탱고", thumbnailUrl: img("kronos-quartet-piazzolla-five-tango-sensations") },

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
    { mmdd: "10-09", composer: "생상스", group: "명곡 모음", year: 1835, msg: "오늘은 카미유 생상스(1835)의 탄생일입니다." },
    { mmdd: "12-16", composer: "베토벤", group: "베토벤", year: 1770, msg: "오늘은 루트비히 판 베토벤(1770)의 세례/탄생 기념일입니다." },
    { mmdd: "12-22", composer: "푸치니", group: "명곡 모음", year: 1858, msg: "오늘은 자코모 푸치니(1858)의 탄생일입니다." }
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
