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

// Archive.org에서 실제 MP3 재생이 검증된 추천 역사적 명반 10선 (0ms 즉시 노출)
export const FEATURED_ARCHIVE_ALBUMS = [
    {
        identifier: "HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47",
        title: "베토벤 교향곡 4번 & 7번",
        creator: "카라얀 · 베를린 필하모닉",
        year: "1993",
        downloadsFormatted: "4,278회",
        tag: "추천 명반",
        thumbnailUrl: "https://archive.org/services/img/HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47"
    },
    {
        identifier: "lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker",
        title: "베토벤 교향곡 7번",
        creator: "카라얀 · 빈 필하모닉",
        year: "1961",
        downloadsFormatted: "3,278회",
        tag: "LP 명반",
        thumbnailUrl: "https://archive.org/services/img/lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker"
    },
    {
        identifier: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive",
        title: "바흐 골드베르크 변주곡",
        creator: "글렌 굴드 (Glenn Gould)",
        year: "1956",
        downloadsFormatted: "9,897회",
        tag: "전설의 LP",
        thumbnailUrl: "https://archive.org/services/img/gould-glen-1956-goldberg-variations-by-bach-side-b-archive"
    },
    {
        identifier: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new",
        title: "비발디 사계 (전곡)",
        creator: "번스타인 · 뉴욕 필하모닉",
        year: "1965",
        downloadsFormatted: "3.0만회",
        tag: "추천 명반",
        thumbnailUrl: "https://archive.org/services/img/lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new"
    },
    {
        identifier: "ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869",
        title: "쇼팽 야상곡 Op.9 No.2",
        creator: "아르투르 루빈스타인 (피아노)",
        year: "",
        downloadsFormatted: "7,175회",
        tag: "피아노 명연",
        thumbnailUrl: "https://archive.org/services/img/ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869"
    },
    {
        identifier: "RachmaninoffPianoConcertoNo.2InCMinorOp.16",
        title: "라흐마니노프 피아노 협주곡 2번",
        creator: "Archive Classic",
        year: "",
        downloadsFormatted: "3.1만회",
        tag: "인기 협주곡",
        thumbnailUrl: "https://archive.org/services/img/RachmaninoffPianoConcertoNo.2InCMinorOp.16"
    },
    {
        identifier: "SymphonyNo.25InGMinorK.183",
        title: "모차르트 교향곡 25번 g단조",
        creator: "Archive Classic",
        year: "",
        downloadsFormatted: "24.5만회",
        tag: "최다 감상",
        thumbnailUrl: "https://archive.org/services/img/SymphonyNo.25InGMinorK.183"
    },
    {
        identifier: "SymphonyNo.3InEFlatMajorEroicaOp.55",
        title: "베토벤 교향곡 3번 '영웅'",
        creator: "Archive Classic",
        year: "",
        downloadsFormatted: "5.9만회",
        tag: "대곡",
        thumbnailUrl: "https://archive.org/services/img/SymphonyNo.3InEFlatMajorEroicaOp.55"
    },
    {
        identifier: "GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice",
        title: "말러 교향곡 5번 아다지에토",
        creator: "Archive Classic",
        year: "",
        downloadsFormatted: "7.8만회",
        tag: "명곡",
        thumbnailUrl: "https://archive.org/services/img/GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice"
    },
    {
        identifier: "MusopenCollectionAsFlac",
        title: "Musopen 클래식 명곡 145선",
        creator: "Musopen Public Domain",
        year: "",
        downloadsFormatted: "24.3만회",
        tag: "전곡 모음",
        thumbnailUrl: "https://archive.org/services/img/MusopenCollectionAsFlac"
    }
];
