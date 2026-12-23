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
    { label: "베토벤 · 카라얀", q: "beethoven karajan" },
    { label: "모차르트", q: "mozart symphony" },
    { label: "바흐 · 굴드", q: "bach glenn gould" },
    { label: "쇼팽 · 호로비츠", q: "chopin horowitz" },
    { label: "브람스", q: "brahms symphony" },
    { label: "차이콥스키", q: "tchaikovsky symphony" },
    { label: "비발디 사계", q: "vivaldi four seasons" },
    { label: "라흐마니노프", q: "rachmaninoff concerto" }
];
