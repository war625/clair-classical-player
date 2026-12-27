// 4번: 기분·상황별 1탭 큐레이션 (YouTube 할당량 0회 — 검증된 라디오 + 명반 아카이브만 사용)
export const MOOD_CURATIONS = [
    {
        id: "morning",
        icon: "☀️",
        label: "아침 시작",
        desc: "맑고 경쾌한 바로크·고전 선율로 하루를 열어 보세요",
        radioIds: ["rsc", "fm-baroque", "classic-fm"],
        albumIds: [
            "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new",
            "BrandenburgConcertoNo.1InFMajor",
            "HandelWaterMusic",
            "HaydnSymphonyNo.100military",
            "WolfgangAmadeusMozartPianoSonataInAK311TurkishMarchFromTheTrumanShow"
        ]
    },
    {
        id: "focus",
        icon: "🧠",
        label: "집중 · 독서",
        desc: "호흡이 일정하고 자극이 적은 피아노·실내악·변주곡",
        radioIds: ["fm-easy", "venice", "all-classical"],
        albumIds: [
            "gould-glen-1956-goldberg-variations-by-bach-side-b-archive",
            "LuteConcertoInDRV93",
            "top.18",
            "ClaudeDebussyLaFilleAuxCheveuxDeLinPreludeForPianoL.1178",
            "WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio"
        ]
    },
    {
        id: "night",
        icon: "🌙",
        label: "밤 · 휴식",
        desc: "고요하고 서정적인 야상곡·아다지오·달빛 명연",
        radioIds: ["fm-easy", "rsc", "wcrb"],
        albumIds: [
            "Complete_Chopin_Nocturnes",
            "ClairDeLunedebussy",
            "GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice",
            "LudwigVanBeethovenPianoSonataNo.14InCSharpMinorOp.27No.2MoonlightI.AdagioSostenutoFromCrimsonTide",
            "ApresUnReve-GabrielFaure"
        ]
    },
    {
        id: "weekend",
        icon: "🎼",
        label: "주말 전곡",
        desc: "여유롭게 처음부터 끝까지 만나는 교향곡·협주곡 대작",
        radioIds: ["fm-concerts", "br-klassik", "wqxr"],
        albumIds: [
            "SymphonyNo.3InEFlatMajorEroicaOp.55",
            "DvorakSymphonyNo.9newWorld-Szell-cleveland",
            "RachmaninoffPianoConcertoNo.2",
            "SCHUBERTSymphonyNo.9TheGreat-NEWTRANSFER",
            "BRAHMSPianoConcertoNo.2-Horowitz-NEWTRANSFER"
        ]
    }
];

export function getDefaultMoodIdByKstHour() {
    const kstHour = (new Date().getUTCHours() + 9) % 24;
    if (kstHour >= 6 && kstHour < 11) return "morning";
    if (kstHour >= 11 && kstHour < 19) return "focus";
    if (kstHour >= 19 || kstHour < 6) {
        const day = new Date(Date.now() + 9 * 3600 * 1000).getUTCDay();
        if (day === 0 || day === 6) return "weekend";
        return "night";
    }
    return "focus";
}

// 6번: 클래식 핵심 용어 미니 사전 (위키 해설 내 자동 하이라이트 + 팝업 풀이)
export const CLASSICAL_GLOSSARY = [
    // 형식·장르
    { term: "소나타 형식", category: "형식", short: "제시부(주제 소개) → 발전부(주제 변형·갈등) → 재현부(주제 귀환)의 3단계로 전개되는 고전 음악의 대표 설계도입니다." },
    { term: "현악 사중주", category: "형식", short: "바이올린 2대, 비올라 1대, 첼로 1대로 구성된 가장 균형 잡힌 실내악 편성입니다. 하이든·베토벤의 핵심 장르입니다." },
    { term: "피아노 삼중주", category: "형식", short: "피아노, 바이올린, 첼로 세 악기가 대등하게 대화하는 실내악 형식입니다." },
    { term: "피아노 소나타", category: "형식", short: "피아노 독주만으로 3~4악장 구조를 완성하는 작품입니다. 베토벤 32곡은 '피아노의 신약성서'로 불립니다." },
    { term: "협주곡", category: "형식", short: "피아노·바이올린 같은 독주 악기와 오케스트라가 서로 주고받으며 기교와 표현력을 펼치는 대곡입니다." },
    { term: "교향곡", category: "형식", short: "오케스트라 전체가 연주하는 대규모 4악장(빠르게-느리게-춤곡-피날레) 관현악 작품입니다." },
    { term: "교향시", category: "형식", short: "문학·자연·역사 같은 특정 이야기나 풍경을 음악으로 그려 낸 단일 악장 관현악곡입니다. 리스트·스메타나가 대표적입니다." },
    { term: "표제음악", category: "형식", short: "제목이나 이야기(자연, 소설, 전설 등)를 음악으로 묘사하는 작품입니다. (예: 비발디 '사계', 베토벤 '전원')" },
    { term: "절대음악", category: "형식", short: "외부 이야기 없이 순수한 소리의 구조·선율·화성만으로 아름다움을 추구하는 음악입니다." },
    { term: "실내악", category: "형식", short: "소규모 편성(2~8명)이 각자 한 성부씩 맡아 지휘자 없이 호흡을 맞추는 음악입니다." },
    { term: "변주곡", category: "형식", short: "하나의 짧은 주제를 리듬·화성·빠르기 등을 바꿔 가며 여러 모습으로 펼쳐 보이는 형식입니다." },
    { term: "모음곡", category: "형식", short: "여러 개의 짧은 춤곡이나 극 중 주요 곡들을 하나의 묶음으로 엮은 작품입니다." },
    { term: "세레나데", category: "형식", short: "원래 밤에 창가에서 연주하던 음악으로, 밝고 편안한 분위기의 소규모 관현악·실내악곡입니다." },
    { term: "전주곡", category: "형식", short: "본곡 앞에 연주하던 도입곡이었으나, 쇼팽·드뷔시 이후에는 독립된 짧은 성격 소품으로 발전했습니다." },
    { term: "야상곡", category: "형식", short: "밤의 고요하고 서정적인 정서를 담은 피아노 독주곡으로, '녹턴(Nocturne)'과 같은 뜻입니다." },
    { term: "녹턴", category: "형식", short: "밤의 정취를 노래하는 낭만주의 피아노 소품입니다. 쇼팽의 21곡이 가장 유명합니다." },
    { term: "연습곡", category: "형식", short: "연주 기교를 익히기 위한 곡으로, 쇼팽·리스트에 이르러 예술적인 콘서트 명곡('에튀드')이 되었습니다." },
    { term: "에튀드", category: "형식", short: "프랑스어로 '연습곡'이라는 뜻입니다. 높은 기교와 시적인 선율이 결합된 독주 명곡이 많습니다." },
    { term: "발라드", category: "형식", short: "중세 서사시처럼 극적이고 이야기 흐름이 느껴지는 낭만주의 피아노 독주곡입니다." },
    { term: "환상곡", category: "형식", short: "정해진 형식에 얽매이지 않고 자유로운 감정과 상상력으로 펼쳐 나가는 작품입니다." },
    { term: "즉흥곡", category: "형식", short: "순간적인 영감으로 바로 떠올린 듯 자연스럽고 자유로운 분위기를 담은 짧은 피아노곡입니다." },
    { term: "광시곡", category: "형식", short: "민속 선율과 강렬한 감정 변화를 자유롭게 엮은 대담한 곡입니다. '랩소디(Rhapsody)'와 같습니다." },
    { term: "랩소디", category: "형식", short: "격정적이고 자유로운 형식의 곡(광시곡)으로, 리스트의 헝가리 광시곡·거슈윈의 '랩소디 인 블루'가 유명합니다." },
    { term: "마주르카", category: "형식", short: "폴란드 전통 3박자 춤곡으로, 2박이나 3박에 미묘한 강세가 붙는 독특한 리듬이 특징입니다." },
    { term: "폴로네즈", category: "형식", short: "폴란드 귀족들이 추던 당당하고 웅장한 행렬풍 3박자 춤곡입니다." },
    { term: "바르카롤", category: "형식", short: "베네치아 곤돌라 뱃노래에서 유래한 6/8박자의 흔들리는 듯 서정적인 뱃노래입니다." },
    { term: "스케르초", category: "형식", short: "이탈리아어로 '농담·해학'이라는 뜻입니다. 고전 교향곡에서 미뉴에트 대신 들어간 빠르고 재치 있는 3악장입니다." },
    { term: "미뉴에트", category: "형식", short: "우아하고 점잖은 프랑스 궁정 3박자 춤곡입니다. 하이든·모차르트 교향곡의 3악장으로 자주 쓰입니다." },
    { term: "왈츠", category: "형식", short: "첫 박에 경쾌한 강세가 있는 3박자 회전 춤곡입니다. 요한 슈트라우스가 황금기를 이끌었습니다." },
    { term: "토카타", category: "형식", short: "이탈리아어로 '손가락으로 치다'라는 뜻으로, 빠른 손놀림과 화려한 기교를 보여주는 건반곡입니다." },
    { term: "파사칼리아", category: "형식", short: "저음의 짧은 주제가 끝없이 반복되는 동안 그 위로 다채로운 변주가 쌓이는 바로크 형식입니다." },
    { term: "샤콘", category: "형식", short: "반복되는 화성 진행 위에 변주를 펼치는 장엄한 바로크 형식입니다. 바흐의 무반주 바이올린 샤콘이 정점입니다." },
    { term: "론도", category: "형식", short: "같은 주제(A)가 다른 선율(B, C) 사이사이에 반복해서 돌아오는(A-B-A-C-A) 밝고 경쾌한 형식입니다." },
    { term: "카덴차", category: "형식", short: "협주곡 끝부분에서 오케스트라가 잠시 멈추고 독주자가 홀로 최고의 기교를 뽐내는 화려한 독주 구간입니다." },
    { term: "코다", category: "형식", short: "이탈리아어로 '꼬리'라는 뜻으로, 악장이나 곡을 멋지게 마무리하는 종결부입니다." },
    { term: "대위법", category: "형식", short: "서로 독립된 여러 개의 선율이 동시에 울리면서도 아름다운 조화를 이루는 작곡 기법입니다. 바흐가 최고봉입니다." },
    { term: "푸가", category: "형식", short: "한 주제를 여러 성부가 시차를 두고 모방하며 쫓고 쫓기듯 정교하게 엮어 나가는 대위법의 정점입니다." },
    { term: "카논", category: "형식", short: "앞선 선율을 뒤따르는 성부가 똑같이 따라 부르는 돌림노래 형식입니다. (예: 파헬벨의 카논)" },
    { term: "라이트모티프", category: "형식", short: "오페라에서 특정 인물·사물·감정을 상징하는 짧은 음악 주제입니다. 바그너가 체계화했고 현대 영화음악의 원조가 되었습니다." },
    // 성악·극음악
    { term: "오페라", category: "성악", short: "대사 대부분을 노래로 표현하고 오케스트라·무대·연기가 어우러진 종합 무대예술입니다." },
    { term: "오라토리오", category: "성악", short: "무대 장치나 연기 없이 종교적·서사적 이야기를 독창·합창·오케스트라로 들려주는 대작입니다. (예: 헨델 '메시아')" },
    { term: "칸타타", category: "성악", short: "독창·합창·기악이 어우러진 중규모 성악 작품으로, 바흐의 교회 칸타타 200여 곡이 대표적입니다." },
    { term: "레퀴엠", category: "성악", short: "고인의 안식을 기원하는 가톨릭 위령 미사곡입니다. 모차르트·베르디·포레의 레퀴엠이 유명합니다." },
    { term: "아리아", category: "성악", short: "오페라나 오라토리오에서 인물의 깊은 감정을 화려하고 서정적으로 노래하는 핵심 독창곡입니다." },
    { term: "레치타티보", category: "성악", short: "아리아 사이에서 이야기를 빠르게 진행시키기 위해 말하듯 노래하는 낭창풍 대목입니다." },
    { term: "서곡", category: "성악", short: "오페라·발레 막이 오르기 전 분위기를 예고하며 연주하는 관현악 도입곡입니다." },
    { term: "벨 칸토", category: "성악", short: "'아름다운 노래'라는 뜻의 이탈리아 창법으로, 매끄러운 선율과 기교가 특징입니다. 벨리니·도니체티·로시니가 대표적입니다." },
    { term: "콜로라투라", category: "성악", short: "빠르고 화려한 장식음·고음 기교를 자유자재로 소화하는 소프라노 창법입니다. (예: 밤의 여왕 아리아)" },
    // 템포·표현
    { term: "알레그로", category: "템포", short: "빠르고 활기차게 연주하라는 빠르기 지시어입니다. 교향곡 1악장에서 가장 자주 만납니다." },
    { term: "안단테", category: "템포", short: "'걸어가듯' 느긋하고 편안한 속도로 연주하라는 지시어입니다." },
    { term: "아다지오", category: "템포", short: "매우 느리고 깊고 장엄하게 연주하라는 지시어입니다. 감동적인 2악장에 많습니다." },
    { term: "라르고", category: "템포", short: "'폭넓게'라는 뜻으로, 가장 느리고 웅장하게 펼쳐 내는 속도 지시어입니다." },
    { term: "프레스토", category: "템포", short: "매우 빠르게 질주하듯 연주하라는 지시어입니다. 주로 피날레에서 흥분을 끌어올립니다." },
    { term: "비바체", category: "템포", short: "알레그로보다 더 생기 있고 경쾌하고 빠르게 연주하라는 뜻입니다." },
    { term: "모데라토", category: "템포", short: "너무 빠르지도 느리지도 않은 중간 속도로 연주하라는 뜻입니다." },
    { term: "렌토", category: "템포", short: "무겁고 차분하고 느리게 연주하라는 뜻입니다." },
    { term: "아르페지오", category: "표현", short: "화음의 음들을 한꺼번에 누르지 않고 하프처럼 아래에서 위로 펼쳐 연주하는 기법입니다." },
    { term: "피치카토", category: "표현", short: "바이올린·첼로 같은 현악기 줄을 활 대신 손가락으로 톡톡 튕겨 연주하는 기법입니다." },
    { term: "트레몰로", category: "표현", short: "같은 음을 아주 빠르게 떨듯 반복하여 긴장감이나 신비로운 울림을 만드는 기법입니다." },
    { term: "레가토", category: "표현", short: "음과 음 사이가 끊어지지 않고 노래하듯 매끄럽게 이어서 연주하라는 뜻입니다." },
    { term: "스타카토", category: "표현", short: "각 음을 짧고 통통 튀듯 또렷하게 끊어서 연주하라는 뜻입니다." },
    { term: "크레셴도", category: "표현", short: "소리를 점점 크게 키워 고조시키는 표현 지시어입니다." },
    { term: "디미누엔도", category: "표현", short: "소리를 점점 작고 부드럽게 줄여 가는 표현 지시어입니다." },
    { term: "루바토", category: "표현", short: "박자를 기계적으로 지키지 않고 감정에 따라 살짝 당기거나 늦춰 노래하듯 연주하는 기법입니다." },
    // 기초
    { term: "오케스트레이션", category: "기초", short: "어떤 선율을 어떤 악기 조합으로 울릴지 설계하는 편곡 기술입니다. 라벨·림스키코르사코프·말러가 거장입니다." },
    { term: "악장", category: "기초", short: "교향곡이나 소나타처럼 큰 곡을 이루는 각각의 독립된 장(章)입니다. 보통 3~4악장으로 구성됩니다." },
    { term: "오푸스", category: "기초", short: "라틴어로 '작품'이라는 뜻으로, 보통 작곡가별 출판 순서대로 붙인 번호(Op.)입니다." },
    { term: "케헬", category: "기초", short: "모차르트 작품에 붙이는 카탈로그 번호(K. 또는 KV)로, 음악학자 쾨헬의 목록에서 유래했습니다." },
    { term: "단조", category: "기초", short: "어둡고 애절하거나 비장한 분위기를 띠는 조성입니다. (예: 베토벤 '운명' c단조)" },
    { term: "장조", category: "기초", short: "밝고 명쾌하거나 당당한 분위기를 띠는 조성입니다. (예: 베토벤 '합창' d단조 → 마지막 환희의 송가는 D장조)" },
    { term: "조성", category: "기초", short: "음악이 중심으로 삼는 으뜸음(C, D, E…)과 장·단조의 체계입니다." },
    { term: "화성", category: "기초", short: "둘 이상의 음이 동시에 울려 만드는 색채와 진행(화음의 흐름)입니다." }
].sort((a, b) => b.term.length - a.term.length);

// 8번: 작곡가별 핵심 추천 감상 체크리스트 (별명 계정에 서버 동기화됨!)
export const STUDY_COURSES = [
    {
        id: "beethoven-sym",
        title: "베토벤 교향곡 정복 (1~9번)",
        desc: "고전에서 낭만으로 넘어가는 서양 음악사의 기둥",
        items: [
            { id: "beet-1", title: "교향곡 1번 C장조 Op.21", tip: "하이든·모차르트 전통에 던진 유쾌한 도전", composer: "beethoven", q: "Symphony No. 1 Op. 21" },
            { id: "beet-2", title: "교향곡 2번 D장조 Op.36", tip: "청력 상실의 절망 속에서 쓴 밝고 에너지 넘치는 곡", composer: "beethoven", q: "Symphony No. 2 Op. 36" },
            { id: "beet-3", title: "교향곡 3번 E♭장조 '영웅'", tip: "교향곡의 규모를 단숨에 두 배로 키운 혁명작", archiveId: "SymphonyNo.3InEFlatMajorEroicaOp.55", composer: "beethoven", q: "Symphony No. 3 Eroica" },
            { id: "beet-4", title: "교향곡 4번 B♭장조 Op.60", tip: "슈만이 '두 거인 사이의 날씬한 그리스 소녀'라 부른 걸작", archiveId: "HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47", composer: "beethoven", q: "Symphony No. 4 Op. 60" },
            { id: "beet-5", title: "교향곡 5번 c단조 '운명'", tip: "짧은 네 음의 모티프가 전 악장을 꿰뚫는 긴장감", archiveId: "LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember", composer: "beethoven", q: "Symphony No. 5" },
            { id: "beet-6", title: "교향곡 6번 F장조 '전원'", tip: "시골의 시냇물·폭풍·감사의 노래를 그린 표제 교향곡", composer: "beethoven", q: "Symphony No. 6 Pastoral" },
            { id: "beet-7", title: "교향곡 7번 A장조 Op.92", tip: "바그너가 '춤의 신격화'라 극찬한 황홀한 리듬", archiveId: "lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker", composer: "beethoven", q: "Symphony No. 7" },
            { id: "beet-8", title: "교향곡 8번 F장조 Op.93", tip: "메트로놈을 흉내 낸 2악장의 유머가 매력적인 소품형 대작", composer: "beethoven", q: "Symphony No. 8 Op. 93" },
            { id: "beet-9", title: "교향곡 9번 d단조 '합창'", tip: "인류애와 환희의 송가가 울려 퍼지는 마지막 금자탑", composer: "beethoven", q: "Symphony No. 9 Choral" }
        ]
    },
    {
        id: "brahms-sym",
        title: "브람스 교향곡 전곡 (1~4번)",
        desc: "중후한 가을빛 서정과 완벽한 구성미",
        items: [
            { id: "brahms-1", title: "교향곡 1번 c단조 Op.68", tip: "21년의 숙고 끝에 탄생한 '베토벤 10번'이라 불린 작품", composer: "brahms", q: "Symphony No. 1 Op. 68" },
            { id: "brahms-2", title: "교향곡 2번 D장조 Op.73", tip: "호수의 햇살처럼 따뜻하고 서정적인 '브람스의 전원'", composer: "brahms", q: "Symphony No. 2 Op. 73" },
            { id: "brahms-3", title: "교향곡 3번 F장조 Op.90", tip: "3악장의 감미로운 첼로 선율이 깊은 여운을 남깁니다", composer: "brahms", q: "Symphony No. 3 Op. 90" },
            { id: "brahms-4", title: "교향곡 4번 e단조 Op.98", tip: "마지막 악장 파사칼리아가 장엄하게 감정을 응축합니다", archiveId: "BrahmsSymphonyNo.4-koussevitzky", composer: "brahms", q: "Symphony No. 4 Op. 98" }
        ]
    },
    {
        id: "mahler-sym",
        title: "말러 교향곡 필수 코스 (5곡)",
        desc: "거대한 오케스트라로 그려 낸 인간 내면의 대서사",
        items: [
            { id: "mahler-1", title: "교향곡 1번 D장조 '거인'", tip: "새벽 안개처럼 시작해 눈부신 금관 피날레로 치닫습니다", composer: "mahler", q: "Symphony No. 1 Titan" },
            { id: "mahler-2", title: "교향곡 2번 c단조 '부활'", tip: "죽음에서 부활로 향하는 압도적인 합창 피날레", archiveId: "uso20080601", composer: "mahler", q: "Symphony No. 2 Resurrection" },
            { id: "mahler-4", title: "교향곡 4번 G장조", tip: "썰매 방울 소리와 천상의 소프라노가 어우러진 가장 친근한 곡", composer: "mahler", q: "Symphony No. 4" },
            { id: "mahler-5", title: "교향곡 5번 c♯단조", tip: "4악장 아다지에토는 클래식 사상 가장 애절한 현악 선율", archiveId: "Mahler_Symphony_5", composer: "mahler", q: "Symphony No. 5" },
            { id: "mahler-9", title: "교향곡 9번 D장조", tip: "이별과 평온을 향한 말러 최후의 완성된 고백", composer: "mahler", q: "Symphony No. 9" }
        ]
    },
    {
        id: "tchaikovsky",
        title: "차이콥스키 교향곡 · 발레 (6곡)",
        desc: "뜨거운 감정과 잊히지 않는 멜로디의 향연",
        items: [
            { id: "tchai-4", title: "교향곡 4번 f단조", tip: "숙명처럼 울리는 금관 팡파르와 폭풍 같은 피날레", composer: "tchaikovsky", q: "Symphony No. 4" },
            { id: "tchai-5", title: "교향곡 5번 e단조", tip: "2악장 호른 독주는 밤에 들으면 더욱 깊은 울림", archiveId: "TchaikovskySymphonyNo.5InEMinorOp.64-2ndMovement", composer: "tchaikovsky", q: "Symphony No. 5" },
            { id: "tchai-6", title: "교향곡 6번 b단조 '비창'", tip: "마지막 악장이 꺼져 가듯 끝나는 영혼의 자서전", composer: "tchaikovsky", q: "Symphony No. 6 Pathetique" },
            { id: "tchai-vn", title: "바이올린 협주곡 D장조", tip: "가장 화려하고 로맨틱한 바이올린 협주곡의 왕좌", archiveId: "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER", composer: "tchaikovsky", q: "Violin Concerto" },
            { id: "tchai-pn", title: "피아노 협주곡 1번", tip: "웅장한 도입부 화음 하나로 전 세계가 아는 명곡", archiveId: "TCHAIKOVSKYPianoConcertoNo.1-Horowitz-NEWTRANSFER", composer: "tchaikovsky", q: "Piano Concerto No. 1" },
            { id: "tchai-swan", title: "백조의 호수 모음곡", tip: "발레 음악을 예술의 정점으로 끌어올린 환상적 선율", archiveId: "ClassicalTchaikovskySwanLakeBallet", composer: "tchaikovsky", q: "Swan Lake Suite" }
        ]
    },
    {
        id: "mozart-late",
        title: "모차르트 후기 걸작선 (6곡)",
        desc: "천상의 투명함과 깊은 우수가 공존하는 결정판",
        items: [
            { id: "moz-25", title: "교향곡 25번 g단조 K.183", tip: "17세에 쓴 격렬한 '작은 g단조' 교향곡", archiveId: "SymphonyNo.25InGMinorK.183", composer: "mozart", q: "Symphony No. 25 K.183" },
            { id: "moz-40", title: "교향곡 40번 g단조 K.550", tip: "탄식처럼 흐르는 모차르트 특유의 애절한 아름다움", composer: "mozart", q: "Symphony No. 40 K.550" },
            { id: "moz-41", title: "교향곡 41번 C장조 '주피터'", tip: "5개 주제가 겹치는 피날레 푸가가 경이롭습니다", composer: "mozart", q: "Symphony No. 41 Jupiter" },
            { id: "moz-pc20", title: "피아노 협주곡 20번 d단조", tip: "베토벤이 카덴차를 직접 썼을 만큼 극적인 협주곡", archiveId: "PianoConcertoNo.20InDMollKV466", composer: "mozart", q: "Piano Concerto No. 20 K.466" },
            { id: "moz-cl", title: "클라리넷 협주곡 K.622", tip: "생애 마지막 해에 남긴 가장 고요하고 순수한 고백", archiveId: "WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio", composer: "mozart", q: "Clarinet Concerto K.622" },
            { id: "moz-req", title: "레퀴엠 d단조 K.626", tip: "'라크리모사'의 눈물 어린 합창이 잊히지 않습니다", composer: "mozart", q: "Requiem K.626" }
        ]
    },
    {
        id: "chopin-piano",
        title: "쇼팽 피아노 핵심 명곡 (6곡)",
        desc: "피아노라는 악기가 낼 수 있는 가장 시적인 언어",
        items: [
            { id: "chop-noc", title: "야상곡 Op.9 No.2", tip: "밤의 낭만을 대표하는 쇼팽 입문 1순위 곡", archiveId: "ChopinNocturneNo.2InEFlatMajorOp.9No.2PianoArthurRubinstein_869", composer: "chopin", q: "Nocturne Op. 9 No. 2" },
            { id: "chop-pc1", title: "피아노 협주곡 1번 e단조", tip: "2악장 로망스는 청춘의 달콤한 꿈을 닮았습니다", archiveId: "FredericChopinPianoConcertoNo.1InEMinorOp.11II.RomanceLarghetto", composer: "chopin", q: "Piano Concerto No. 1" },
            { id: "chop-bal1", title: "발라드 1번 g단조 Op.23", tip: "고요하게 시작해 폭풍처럼 폭발하는 드라마틱한 명곡", composer: "chopin", q: "Ballade No. 1 Op. 23" },
            { id: "chop-pol", title: "영웅 폴로네즈 Op.53", tip: "조국 폴란드의 긍지를 담은 당당하고 화려한 울림", composer: "chopin", q: "Heroic Polonaise Op. 53" },
            { id: "chop-etude", title: "연습곡 '혁명' · '이별의 곡'", tip: "Op.10의 대표 걸작 두 곡으로 만나는 강렬함과 서정", composer: "chopin", q: "Etude Op. 10 No. 3 12" },
            { id: "chop-rain", title: "전주곡 '빗방울' Op.28-15", tip: "마요르카 섬의 빗소리를 닮은 반복 음이 인상적입니다", composer: "chopin", q: "Raindrop Prelude Op. 28 No. 15" }
        ]
    },
    {
        id: "bach-essentials",
        title: "바흐 평생 필수 걸작 (5곡)",
        desc: "모든 클래식 음악의 뿌리이자 가장 완벽한 균형",
        items: [
            { id: "bach-gold", title: "골드베르크 변주곡 BWV 988", tip: "아리아에서 출발해 30개의 변주 끝에 다시 집으로 돌아옵니다", archiveId: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive", composer: "bach", q: "Goldberg Variations BWV 988" },
            { id: "bach-br2", title: "브란덴부르크 협주곡 2번", tip: "바로크 합주 협주곡의 화려하고 경쾌한 대표작", archiveId: "BrandenburgConcertoNo2InFMajor", composer: "bach", q: "Brandenburg Concerto No. 2" },
            { id: "bach-cello", title: "무반주 첼로 모음곡 1번", tip: "첼로 한 대만으로 우주를 그려 내는 전주곡", composer: "bach", q: "Cello Suite No. 1 BWV 1007" },
            { id: "bach-chac", title: "샤콘 (무반주 파르티타 2번)", tip: "바이올린 독주 역사상 가장 깊고 장엄한 15분", composer: "bach", q: "Chaconne BWV 1004" },
            { id: "bach-matt", title: "마태 수난곡 BWV 244", tip: "인류 음악사의 최고 정점 중 하나로 꼽히는 종교 대작", composer: "bach", q: "St. Matthew Passion BWV 244" }
        ]
    },
    {
        id: "late-romantic",
        title: "후기 낭만 명협주곡 · 교향곡 (6곡)",
        desc: "깊은 감동으로 밤을 채워 주는 전 세계 애호가 베스트",
        items: [
            { id: "dvor-9", title: "드보르자크 교향곡 9번 '신세계'", tip: "2악장 '꿈속의 고향' 잉글리시 호른 선율이 일품", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland", composer: "dvorak", q: "Symphony No. 9 New World" },
            { id: "dvor-vc", title: "드보르자크 첼로 협주곡", tip: "모든 첼로 협주곡 중 가장 장대하고 뜨거운 걸작", archiveId: "DVORAKCelloConcerto-Casals-NEWTRANSFER", composer: "dvorak", q: "Cello Concerto b minor" },
            { id: "rach-2", title: "라흐마니노프 피아노 협주곡 2번", tip: "슬픔과 황홀함이 파도처럼 밀려오는 낭만파 정점", archiveId: "RachmaninoffPianoConcertoNo.2", composer: "rachmaninoff", q: "Piano Concerto No. 2" },
            { id: "rach-3", title: "라흐마니노프 피아노 협주곡 3번", tip: "극한의 기교와 끝없이 펼쳐지는 선율미의 결정판", archiveId: "Rachmaninoff-PianoConcertoNo.3InDMinorOp.30", composer: "rachmaninoff", q: "Piano Concerto No. 3" },
            { id: "sib-2", title: "시벨리우스 교향곡 2번", tip: "북유럽의 시린 공기와 광활한 피날레가 가슴을 엽니다", archiveId: "sibelius-symphonies-1-7", composer: "sibelius", q: "Symphony No. 2" },
            { id: "mend-vc", title: "멘델스존 바이올린 협주곡", tip: "첫 마디부터 노래하는 천재적 우아함의 표본", archiveId: "MendelssohnViolinConcertoInEMinormenuhin", composer: "mendelssohn", q: "Violin Concerto e minor" }
        ]
    }
];

export const TOTAL_CHECKLIST_ITEMS = STUDY_COURSES.reduce((sum, c) => sum + c.items.length, 0);
