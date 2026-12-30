// Curated classical music beginner guide, interactive title decoder, 15-question quiz,
// history timeline, 8 basics cards, interactive orchestra seating, and 4 composer lineages.
// All archiveId values are verified against FEATURED_ARCHIVE_ALBUMS in public/audioSources.js.

export const BEGINNER_ROADMAP = [
    {
        step: 1,
        targetTab: "basics",
        icon: "🔍",
        title: "곡 제목부터 쉽게 읽기",
        desc: "'Op. 27', 'K. 467', '알레그로'가 무슨 뜻인지 실제 곡 제목 5개를 눌러 1분 만에 익혀요."
    },
    {
        step: 2,
        targetTab: "history",
        icon: "🕰",
        title: "5개 시대 분위기 구분하기",
        desc: "바로크·고전·낭만·근현대의 차이를 쉬운 비유와 3초 감상 힌트로 한눈에 잡아요."
    },
    {
        step: 3,
        targetTab: "orchestra",
        icon: "🎼",
        title: "악기 소리 & 명곡 47선 정복",
        desc: "무대 위 악기 자리를 눌러 소리를 듣고, 체크리스트로 필수 명곡을 하나씩 정복해요."
    }
];

export const BEGINNER_FAQS = [
    {
        id: "faq-first3",
        q: "클래식이 완전 처음인데, 딱 3곡만 추천해 주세요!",
        a: "귀에 익숙하고 기분 좋아지는 곡부터 시작하면 절대 지루하지 않아요. ① 비발디 '사계'(상쾌한 바로크) → ② 모차르트 '터키 행진곡' 또는 '피아노 협주곡 21번'(맑은 고전) → ③ 드뷔시 '달빛'(부드러운 피아노) 순서로 들어 보세요.",
        listening: { label: "비발디 · 사계 바로 듣기", archiveId: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new" }
    },
    {
        id: "faq-long",
        q: "교향곡은 40~60분이나 되는데, 처음부터 끝까지 다 들어야 하나요?",
        a: "전혀 그렇지 않습니다! 교향곡은 보통 4부작 드라마(1~4악장)처럼 나뉘어 있어요. 처음에는 가장 유명한 악장 하나(예: 베토벤 5번 1악장, 말러 5번 아다지에토)만 가볍게 듣다가, 익숙해지면 전곡으로 넓혀 가는 게 가장 즐겁습니다.",
        listening: { label: "베토벤 · 교향곡 5번 '운명' 1악장", archiveId: "LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember" }
    },
    {
        id: "faq-applause",
        q: "연주회에서 악장 사이에 왜 박수를 안 치나요?",
        a: "교향곡이나 협주곡은 3~4개 악장이 모여 하나의 큰 이야기를 이룹니다. 악장 사이의 짧은 정적도 음악의 여운이기 때문에, 모든 악장이 끝난 뒤 지휘자가 지휘봉을 완전히 내릴 때 큰 박수를 보내는 것이 관례입니다.",
        listening: { label: "드보르자크 · 교향곡 9번 '신세계'", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland" }
    },
    {
        id: "faq-same-piece",
        q: "같은 베토벤 9번인데 왜 연주자·지휘자마다 느낌이 다른가요?",
        a: "클래식 악보는 '요리 레시피'와 같아요. 재료(음표)는 같지만 누가 지휘하느냐에 따라 속도, 강약, 악기 밸런스가 확 달라집니다. 카라얀의 웅장함과 번스타인의 뜨거운 열정을 비교해 듣는 것이 클래식의 진짜 재미입니다.",
        listening: { label: "카라얀 · 베토벤 교향곡 4번 & 7번", archiveId: "HerbertVonKarajanBerlinerPhilharmonikerBeethovenSymphoniesNos47" }
    },
    {
        id: "faq-concert-vs-symphony",
        q: "교향곡과 협주곡, 소나타는 뭐가 다른가요?",
        a: "주인공 수로 기억하면 3초 만에 구분돼요! ① 교향곡 = 오케스트라 전체가 주인공, ② 협주곡 = 연주자 1명(피아노·바이올린 등) + 오케스트라의 대화, ③ 소나타 = 연주자 1~2명의 독주입니다.",
        listening: { label: "라흐마니노프 · 피아노 협주곡 2번", archiveId: "RachmaninoffPianoConcertoNo.22ndMvmtrubinsteinReiner" }
    },
    {
        id: "faq-radio-title",
        q: "라디오에서 영어·독일어 곡명이 나올 때 핵심만 빨리 보는 법은?",
        a: "앞부분의 '작곡가 이름'과 가운데 '장르(Symphony/Concerto/Sonata) + 번호'만 먼저 보세요! 괄호 속 이름은 연주자·오케스트라·지휘자입니다. Clair 플레이어 아래 5탭 해설 카드가 자동으로 한글 풀이를 띄워 줍니다.",
        listening: { label: "모차르트 · 피아노 협주곡 21번", archiveId: "WolfgangAmadeusMozartPianoConcertoNo.21InCMajorKV467II.AndanteFromJamesBondTheSpyWhoLovedMe" }
    },
    {
        id: "faq-masters",
        q: "거장 연주자·지휘자는 누구 이름부터 기억하면 좋을까요?",
        a: "지휘자는 카라얀(화려함)·클라이버(역동성)·번스타인(뜨거운 감정), 피아노는 호로비츠·글렌 굴드·아르헤리치·조성진·임윤찬, 바이올린은 하이페츠·펄만·힐러리 한 정도만 알아 두셔도 대부분의 명반이 한눈에 들어옵니다.",
        listening: { label: "호로비츠 · 차이콥스키 피아노 협주곡 1번", archiveId: "TCHAIKOVSKYPianoConcertoNo.1-Horowitz-NEWTRANSFER" }
    },
    {
        id: "faq-mood",
        q: "잠들기 전·집중할 때·기분 전환할 때 각각 어떤 장르가 좋나요?",
        a: "① 집중·독서: 바로크(바흐·비발디)나 모차르트 피아노 곡처럼 리듬이 일정한 곡, ② 휴식·취침: 쇼팽 야상곡·드뷔시 '달빛' 같은 느린 피아노·현악곡, ③ 기분 전환: 베토벤·드보르자크 교향곡이나 로시니 서곡이 최고입니다.",
        listening: { label: "쇼팽 · 야상곡(녹턴) 전곡", archiveId: "Complete_Chopin_Nocturnes" }
    }
];

export const TITLE_DECODER_EXAMPLES = [
    {
        id: "decode-moonlight",
        label: "베토벤 '월광' 소나타",
        listening: { label: "이 곡 명반 듣기", archiveId: "LudwigVanBeethovenPianoSonataNo.14InCSharpMinorOp.27No.2MoonlightI.AdagioSostenutoFromCrimsonTide" },
        parts: [
            { text: "베토벤", role: "작곡가", color: "#6e1f2e", explain: "이 곡을 쓴 작곡가입니다. 고전주의를 완성하고 낭만주의의 문을 연 거장 루트비히 판 베토벤이죠." },
            { text: "피아노 소나타", role: "장르·악기", color: "#1e3e66", explain: "피아노 한 대로 연주하는 '소나타' 형식의 독주곡이라는 뜻입니다." },
            { text: "14번", role: "곡 번호", color: "#1b5e4b", explain: "베토벤이 평생 쓴 32개의 피아노 소나타 가운데 14번째 작품입니다." },
            { text: "올림다단조", role: "조성(분위기)", color: "#7a5315", explain: "'단조(minor)'는 어둡고 애절·몽환적인 분위기를 띱니다. 고요한 밤호수 같은 느낌의 비결이죠." },
            { text: "Op. 27 No. 2", role: "작품 번호", color: "#5b3a63", explain: "Opus(출판 번호) 27번 묶음 안의 2번째 곡이라는 '주민등록번호'입니다." },
            { text: "'월광'", role: "별명", color: "#9b1c2c", explain: "베토벤이 직접 붙인 게 아니라, 훗날 시인 렐슈타프가 '달빛 비치는 호수 같다'고 평하며 붙은 애칭입니다." },
            { text: "Adagio sostenuto", role: "빠르기말", color: "#2d6a56", explain: "Adagio(매우 느리게) + sostenuto(음을 충분히 끌며). 1악장의 몽환적인 속도를 알려 줍니다." }
        ]
    },
    {
        id: "decode-mozart21",
        label: "모차르트 협주곡 21번",
        listening: { label: "이 곡 명반 듣기", archiveId: "WolfgangAmadeusMozartPianoConcertoNo.21InCMajorKV467II.AndanteFromJamesBondTheSpyWhoLovedMe" },
        parts: [
            { text: "모차르트", role: "작곡가", color: "#6e1f2e", explain: "고전주의의 천재 볼프강 아마데우스 모차르트(1756~1791)가 29세에 작곡했습니다." },
            { text: "피아노 협주곡", role: "장르·악기", color: "#1e3e66", explain: "피아노 연주자 1명과 오케스트라가 대화를 주고받는 3악장짜리 협주곡입니다." },
            { text: "21번", role: "곡 번호", color: "#1b5e4b", explain: "모차르트가 남긴 27개의 피아노 협주곡 중 21번째 대표 명곡입니다." },
            { text: "다장조", role: "조성(분위기)", color: "#7a5315", explain: "'장조(major)'는 밝고 맑으며 당당한 느낌을 줍니다." },
            { text: "K. 467", role: "쾨헬 번호", color: "#5b3a63", explain: "모차르트 곡에는 Op. 대신 학자 쾨헬(Köchel)이 작곡 순으로 매긴 K.(또는 KV) 번호를 씁니다. 숫자가 클수록 말년 작품이에요." },
            { text: "II. Andante", role: "악장·속도", color: "#2d6a56", explain: "로마 숫자 II는 2악장, Andante는 '산책하듯 느긋하게'라는 뜻! 영화 '엘비라 마디간'에 쓰여 유명한 꿈결 같은 악장입니다." }
        ]
    },
    {
        id: "decode-vivaldi",
        label: "비발디 '사계' 중 봄",
        listening: { label: "이 곡 명반 듣기", archiveId: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new" },
        parts: [
            { text: "비발디", role: "작곡가", color: "#6e1f2e", explain: "이탈리아 바로크의 거장 안토니오 비발디. '붉은 머리 사제'로 불렸습니다." },
            { text: "바이올린 협주곡", role: "장르·악기", color: "#1e3e66", explain: "독주 바이올린이 새소리·시냇물·천둥을 실감 나게 묘사하며 현악 합주단과 호흡을 맞춥니다." },
            { text: "'사계' 중 봄", role: "표제(이야기)", color: "#9b1c2c", explain: "계절의 풍경을 음악으로 그린 대표적인 '표제음악'입니다. 봄·여름·가을·겨울 4곡이 한 세트예요." },
            { text: "RV 269", role: "리옴 번호", color: "#5b3a63", explain: "비발디 작품에는 음악학자 리옴(Ryom)이 정리한 RV 번호가 붙습니다." },
            { text: "1악장 Allegro", role: "악장·속도", color: "#2d6a56", explain: "Allegro는 '빠르고 활기차게'! 봄이 찾아와 새들이 지저귀는 경쾌한 첫 악장입니다." }
        ]
    },
    {
        id: "decode-bach-brandenburg",
        label: "바흐 브란덴부르크 협주곡",
        listening: { label: "이 곡 명반 듣기", archiveId: "BrandenburgConcertoNo.1InFMajor" },
        parts: [
            { text: "J. S. 바흐", role: "작곡가", color: "#6e1f2e", explain: "서양 음악의 아버지 요한 제바스티안 바흐. 바로크 대위법의 정점을 찍었습니다." },
            { text: "브란덴부르크", role: "헌정 대상", color: "#9b1c2c", explain: "브란덴부르크 변경백에게 취업을 희망하며 헌정한 6곡 묶음 협주곡집에서 유래한 이름입니다." },
            { text: "협주곡 1번", role: "장르·번호", color: "#1e3e66", explain: "바로크 시대의 '합주 협주곡(Concerto Grosso)'으로 여러 독주 악기 그룹이 합주단과 대화합니다." },
            { text: "F장조", role: "조성(분위기)", color: "#7a5315", explain: "밝고 전원적이며 사냥 호른 소리가 생동감 있게 울리는 장조입니다." },
            { text: "BWV 1046", role: "바흐 목록", color: "#5b3a63", explain: "바흐 작품은 작곡 순이 아니라 장르별 목록(BWV)으로 정리되어 있습니다. 1000번대는 관현악·협주곡이에요." }
        ]
    },
    {
        id: "decode-dvorak9",
        label: "드보르자크 '신세계'",
        listening: { label: "이 곡 명반 듣기", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland" },
        parts: [
            { text: "드보르자크", role: "작곡가", color: "#6e1f2e", explain: "체코의 국민악파 거장 안토닌 드보르자크. 미국 뉴욕 음악원 원장 시절 이 곡을 썼습니다." },
            { text: "교향곡 9번", role: "장르·번호", color: "#1e3e66", explain: "드보르자크의 마지막 교향곡이자 전 세계에서 가장 사랑받는 4악장 대곡입니다." },
            { text: "마단조 (e minor)", role: "조성(분위기)", color: "#7a5315", explain: "고향을 그리워하는 애절함과 장대한 드라마를 품은 단조입니다." },
            { text: "Op. 95", role: "작품 번호", color: "#5b3a63", explain: "출판 순서로 95번째 작품이라는 표시입니다." },
            { text: "'신세계로부터'", role: "부제", color: "#9b1c2c", explain: "신대륙 미국에서 고향 보헤미아를 그리워하며 붙인 부제(From the New World)입니다." },
            { text: "II. Largo", role: "2악장·속도", color: "#2d6a56", explain: "Largo(매우 느리고 폭넓게). 잉글리시 호른이 연주하는 '꿈속의 고향' 선율로 유명합니다." }
        ]
    }
];

export const LEARN_QUIZ_QUESTIONS = [
    {
        id: "q-concerto",
        question: "피아노·바이올린 등 연주자 1명이 오케스트라와 대화를 주고받는 장르는?",
        options: ["교향곡 (Symphony)", "협주곡 (Concerto)", "현악 사중주 (String Quartet)"],
        answer: 1,
        explain: "협주곡(Concerto)은 독주 연주자와 오케스트라가 서로 선율을 주고받으며 빛나는 장르입니다.",
        listening: { label: "라흐마니노프 피아노 협주곡 2번", archiveId: "RachmaninoffPianoConcertoNo.22ndMvmtrubinsteinReiner" }
    },
    {
        id: "q-koechel",
        question: "모차르트의 곡 뒤에 붙는 'K. 525' 또는 'KV 467'에서 K는 무엇을 뜻할까요?",
        options: ["작곡된 도시 이름", "학자 쾨헬(Köchel)의 작품 목록 번호", "연주에 필요한 악기 수"],
        answer: 1,
        explain: "음악학자 쾨헬이 모차르트 작품 626곡을 작곡 연대순으로 정리해 붙인 번호입니다. 숫자가 클수록 말년 작품이에요.",
        listening: { label: "모차르트 피아노 협주곡 20번 K.466", archiveId: "PianoConcertoNo.20InDMollKV466" }
    },
    {
        id: "q-tempo",
        question: "악장 제목에 적힌 빠르기말 중 가장 느리고 깊은 속도는?",
        options: ["알레그로 (Allegro)", "안단테 (Andante)", "아다지오 (Adagio)"],
        answer: 2,
        explain: "아다지오(Adagio)는 '매우 느리고 깊게'라는 뜻입니다. 안단테는 산책 속도, 알레그로는 빠르고 활기찬 속도예요.",
        listening: { label: "말러 교향곡 5번 아다지에토", archiveId: "GustavMahlerSymphonyNo.5InCSharpMinorIV.AdagiettoFromDeathInVenice" }
    },
    {
        id: "q-tuning",
        question: "오케스트라가 연주 직전 악기 음정(A음)을 맞출 때 기준음을 불어 주는 악기는?",
        options: ["오보에", "트럼펫", "팀파니"],
        answer: 0,
        explain: "오보에는 음정이 안정적이고 소리가 또렷해 100명 단원 모두가 듣기 좋아 전통적으로 튜닝 기준음을 맡습니다.",
        listening: { label: "모차르트 클라리넷 협주곡 2악장", archiveId: "WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio" }
    },
    {
        id: "q-bwv",
        question: "'BWV 988'처럼 BWV 작품 번호를 쓰는 작곡가는 누구일까요?",
        options: ["베토벤", "요한 제바스티안 바흐", "쇼팽"],
        answer: 1,
        explain: "BWV는 '바흐 작품 목록(Bach-Werke-Verzeichnis)'의 약자입니다. BWV 988은 유명한 골드베르크 변주곡이에요.",
        listening: { label: "바흐 · 골드베르크 변주곡 (글렌 굴드)", archiveId: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive" }
    },
    {
        id: "q-opera-oratorio",
        question: "화려한 무대 장치와 연기 없이 콘서트 형식으로 들려주는 종교·서사 성악곡은?",
        options: ["오페라", "오라토리오", "발레"],
        answer: 1,
        explain: "오라토리오는 무대 연기 없이 독창과 합창·오케스트라로 이야기를 전합니다. 헨델의 '메시아(할렐루야)'가 대표작이에요.",
        listening: { label: "헨델 · 메시아 '할렐루야'", archiveId: "GeorgeFridericHandelMessiahXLII.HallelujahFromDumbAndDumber" }
    },
    {
        id: "q-era-piano",
        question: "하프시코드 대신 셈여림이 자유로운 '피아노'가 주인공으로 자리 잡은 시대는?",
        options: ["중세 시대", "바로크 시대", "고전주의 시대"],
        answer: 2,
        explain: "고전주의(1750~1820)에 피아노가 보급되면서 하이든·모차르트·베토벤의 빛나는 피아노 소나타와 협주곡이 탄생했습니다.",
        listening: { label: "모차르트 · 터키 행진곡", archiveId: "WolfgangAmadeusMozartPianoSonataInAK311TurkishMarchFromTheTrumanShow" }
    },
    {
        id: "q-timpani",
        question: "타악기이지만 정확한 음정을 조율할 수 있어 '제2의 지휘자'로 불리는 악기는?",
        options: ["심벌즈", "팀파니", "트라이앵글"],
        answer: 1,
        explain: "팀파니는 페달로 음높이를 바꿀 수 있는 북으로, 오케스트라 맨 뒤 중앙에서 리듬과 극적인 긴장감을 이끕니다.",
        listening: { label: "베토벤 · 교향곡 3번 '영웅'", archiveId: "SymphonyNo.3InEFlatMajorEroicaOp.55" }
    },
    {
        id: "q-cadenza",
        question: "협주곡에서 오케스트라가 잠시 멈추고 연주자 혼자 화려한 기교를 펼치는 구간은?",
        options: ["카덴차 (Cadenza)", "코다 (Coda)", "레퀴엠 (Requiem)"],
        answer: 0,
        explain: "카덴차는 협주곡 악장 끝무렵에 연주자가 반주 없이 홀로 기량과 개성을 뽐내는 하이라이트입니다.",
        listening: { label: "차이콥스키 · 바이올린 협주곡 (하이페츠)", archiveId: "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER" }
    },
    {
        id: "q-sonata-form",
        question: "교향곡 1악장에 주로 쓰이는 '소나타 형식'의 3단계 순서는?",
        options: ["제시부 → 발전부 → 재현부", "서곡 → 아리아 → 피날레", "전주 → 간주 → 후주"],
        answer: 0,
        explain: "두 주제가 등장(제시부)하고, 서로 부딪히며 변화(발전부)한 뒤, 다시 조화롭게 돌아오는(재현부) 3막 드라마 구조입니다.",
        listening: { label: "베토벤 · 교향곡 5번 '운명' 1악장", archiveId: "LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember" }
    },
    {
        id: "q-impressionism",
        question: "뚜렷한 선율보다 안개·달빛·물결 같은 색채를 그려 '인상주의'를 연 작곡가는?",
        options: ["클로드 드뷔시", "요제프 하이든", "안토니오 비발디"],
        answer: 0,
        explain: "프랑스 작곡가 드뷔시는 '달빛', '바다' 등에서 몽환적인 화음 색채로 근현대 음악의 새 문을 열었습니다.",
        listening: { label: "드뷔시 · 달빛 (Clair de Lune)", archiveId: "ClairDeLunedebussy" }
    },
    {
        id: "q-cello-seat",
        question: "현대 표준 오케스트라 무대에서 지휘자 바로 왼쪽 맨 앞에 앉는 악기군은?",
        options: ["첼로", "제1바이올린", "호른"],
        answer: 1,
        explain: "주선율을 가장 많이 연주하는 제1바이올린이 지휘자 왼쪽 맨 앞에, 깊은 저음의 첼로는 오른쪽 맨 앞에 자리합니다.",
        listening: { label: "드보르자크 · 첼로 협주곡 (카잘스)", archiveId: "DVORAKCelloConcerto-Casals-NEWTRANSFER" }
    },
    {
        id: "q-new-world",
        question: "드보르자크가 미국 뉴욕 체류 시절 고향 체코를 그리며 쓴 교향곡 9번의 부제는?",
        options: ["영웅", "신세계로부터", "미완성"],
        answer: 1,
        explain: "'신세계로부터(From the New World)'는 미국 원주민·흑인 영가의 색채와 체코의 향수가 어우러진 명작입니다.",
        listening: { label: "드보르자크 · 교향곡 9번 '신세계'", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland" }
    },
    {
        id: "q-chamber",
        question: "현악 사중주처럼 지휘자 없이 2~8명이 호흡을 맞추는 소규모 합주 장르는?",
        options: ["교향시", "실내악", "오라토리오"],
        answer: 1,
        explain: "실내악(Chamber Music)은 원래 궁전의 작은 방에서 연주하던 음악으로, 연주자끼리 눈빛으로 호흡을 맞춥니다.",
        listening: { label: "피아졸라 · 5개의 탱고 센세이션 (크로노스 콰르텟)", archiveId: "kronos-quartet-piazzolla-five-tango-sensations" }
    },
    {
        id: "q-program-music",
        question: "비발디 '사계'나 스메타나 '몰다우'처럼 자연·이야기를 음악으로 묘사한 작품은?",
        options: ["표제음악", "무반주곡", "평균율"],
        answer: 0,
        explain: "표제음악은 제목과 구체적인 풍경·이야기를 떠올리며 감상하는 음악으로, 클래식 입문자에게 특히 친근합니다.",
        listening: { label: "스메타나 · 교향시 '몰다우'", archiveId: "SMETANATheMoldau-NEWTRANSFER" }
    }
];

export const HISTORY_ERAS = [
    {
        id: "medieval",
        period: "500 ~ 1600",
        title: "중세 · 르네상스",
        subtitle: "단선율 성가에서 아름다운 다성 합창으로",
        analogy: "높은 성당 천장에 울려 퍼지는 맑은 아카펠라 합창",
        earCue: "악기 반주 없이 사람 목소리 여러 줄이 맑고 평화롭게 겹쳐 흐르면 중세·르네상스!",
        change: "한 줄로 부르던 그레고리오 성가가 여러 성부가 어우러지는 대위법 합창 음악으로 발전했습니다.",
        points: [
            "교회와 성당이 음악의 중심이었으며, 사람의 목소리가 가장 중요한 악기였습니다.",
            "르네상스 시대에는 악보 인쇄술이 보급되어 음악이 귀족과 시민에게 퍼졌습니다.",
            "감정을 과하게 드러내기보다 맑고 균형 잡힌 화음의 울림을 중시했습니다."
        ],
        composers: [
            { nameKo: "힐데가르트 폰 빙엔", composer: "", q: "Hildegard von Bingen" },
            { nameKo: "팔레스트리나", composer: "", q: "Palestrina Missa" },
            { nameKo: "몬테베르디", composer: "", q: "Monteverdi Vespers" }
        ],
        listenings: [
            { label: "코렐리 · 크리스마스 협주곡", archiveId: "ArcangeloCorelliConcertoGrossoOp.6No.8ChristmasConcertoInGMinorFromMasterAndCommander" },
            { label: "바흐 · 마태 수난곡 (유산)", q: "Bach St Matthew Passion" }
        ],
        wikiQuery: "서양 음악사"
    },
    {
        id: "baroque",
        period: "1600 ~ 1750",
        title: "바로크",
        subtitle: "장식과 에너지, 대위법과 협주곡의 황금기",
        analogy: "화려한 금빛 궁전과 정교한 톱니바퀴처럼 맞물리는 리듬",
        earCue: "하프시코드의 톡톡 튀는 소리 + 끊임없이 규칙적으로 굴러가는 리듬이 들리면 바로크!",
        change: "단순한 반주 위에 화려한 독주 선율이 올라가고, 오페라·협주곡·푸가가 꽃폈습니다.",
        points: [
            "저음(하프시코드·첼로)이 꾸준히 버텨 주며 곡의 기둥을 세웠습니다.",
            "비발디의 협주곡, 바흐의 푸가·변주곡, 헨델의 오라토리오가 정점을 찍었습니다.",
            "한 악장 안에서는 대체로 한 가지 정서(기쁨·슬픔·장엄함)가 꾸준히 이어집니다."
        ],
        composers: [
            { nameKo: "바흐", composer: "bach", q: "Goldberg Variations" },
            { nameKo: "비발디", composer: "vivaldi", q: "Four Seasons" },
            { nameKo: "헨델", composer: "handel", q: "Messiah" }
        ],
        listenings: [
            { label: "비발디 · 사계 전곡", archiveId: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new" },
            { label: "바흐 · 골드베르크 변주곡", archiveId: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive" }
        ],
        wikiQuery: "바로크 음악"
    },
    {
        id: "classical",
        period: "1750 ~ 1820",
        title: "고전주의",
        subtitle: "균형·명쾌함·소나타 형식의 완성",
        analogy: "좌우 대칭이 완벽하고 단정한 대리석 신전",
        earCue: "귀에 쏙 들어오는 깔끔한 선율과 명쾌한 반주, 절제된 우아함이 느껴지면 고전주의!",
        change: "복잡한 바로크 대위법에서 벗어나, 따라 부르기 쉬운 선율과 명확한 4악장 설계도가 정착했습니다.",
        points: [
            "교향곡, 협주곡, 현악 사중주, 피아노 소나타의 황금 비율(소나타 형식)이 완성되었습니다.",
            "하프시코드 대신 셈여림이 자유로운 피아노가 주인공이 되었습니다.",
            "하이든이 뼈대를 세우고, 모차르트가 천상의 균형을 이루었으며, 베토벤이 한계를 깨뜨렸습니다."
        ],
        composers: [
            { nameKo: "하이든", composer: "haydn", q: "Symphony No. 100" },
            { nameKo: "모차르트", composer: "mozart", q: "Symphony No. 40" },
            { nameKo: "베토벤", composer: "beethoven", q: "Symphony No. 5" }
        ],
        listenings: [
            { label: "하이든 · 교향곡 100번 '군대'", archiveId: "HaydnSymphonyNo.100military" },
            { label: "베토벤 · 교향곡 3번 '영웅'", archiveId: "SymphonyNo.3InEFlatMajorEroicaOp.55" }
        ],
        wikiQuery: "고전주의 음악"
    },
    {
        id: "romantic",
        period: "1820 ~ 1900",
        title: "낭만주의",
        subtitle: "감정의 해방, 개성, 거대해진 오케스트라",
        analogy: "사랑과 고뇌가 소용돌이치는 한 편의 대서사 영화",
        earCue: "가슴을 울리는 서정적 선율과 극적인 강약 폭발, 웅장한 오케스트라가 펼쳐지면 낭만주의!",
        change: "엄격한 형식보다 인간의 사랑·고독·자연·민족적 자부심을 뜨겁게 표현하는 것이 중심이 되었습니다.",
        points: [
            "쇼팽·리스트의 피아노 소품(야상곡·발라드·광시곡)부터 말러·브루크너의 초대형 교향곡까지 폭이 폭발했습니다.",
            "이야기나 풍경을 음악으로 그린 표제음악·교향시, 종합예술인 바그너 오페라가 등장했습니다.",
            "오늘날 콘서트홀에서 가장 자주 연주되는 명곡의 절반 이상이 이 시대 작품입니다."
        ],
        composers: [
            { nameKo: "쇼팽", composer: "chopin", q: "Nocturne" },
            { nameKo: "브람스", composer: "brahms", q: "Symphony No. 4" },
            { nameKo: "차이콥스키", composer: "tchaikovsky", q: "Symphony No. 5" },
            { nameKo: "드보르자크", composer: "dvorak", q: "Symphony No. 9" },
            { nameKo: "말러", composer: "mahler", q: "Symphony No. 5" }
        ],
        listenings: [
            { label: "쇼팽 · 야상곡 전곡", archiveId: "Complete_Chopin_Nocturnes" },
            { label: "드보르자크 · 교향곡 9번 '신세계'", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland" }
        ],
        wikiQuery: "낭만주의 음악"
    },
    {
        id: "modern",
        period: "1900 ~ 현재",
        title: "근현대",
        subtitle: "색채의 확장, 리듬의 해방, 장르의 융합",
        analogy: "인상파 수채화와 재즈·탱고까지 품은 자유로운 캔버스",
        earCue: "안개·물결 같은 몽환적 화음이나 강렬한 재즈·탱고 리듬, 낯설고 신선한 울림이면 근현대!",
        change: "익숙한 장·단조를 넘어 인상주의 음색, 불협화음, 재즈·탱고·민속 리듬까지 모두 음악이 되었습니다.",
        points: [
            "드뷔시·라벨은 뚜렷한 선율보다 안개·빛·물결 같은 화음의 색채를 그렸습니다.",
            "쇤베르크의 무조·12음 기법, 쇼스타코비치의 비극적 긴장감이 새 언어를 열었습니다.",
            "거슈윈(재즈), 피아졸라(탱고)처럼 대중음악과 클래식의 경계가 허물어졌습니다."
        ],
        composers: [
            { nameKo: "드뷔시", composer: "debussy", q: "Clair de Lune" },
            { nameKo: "라벨", composer: "ravel", q: "Piano Concerto" },
            { nameKo: "쇼스타코비치", composer: "shostakovich", q: "Symphony No. 5" },
            { nameKo: "거슈윈", composer: "gershwin", q: "Rhapsody in Blue" },
            { nameKo: "피아졸라", composer: "piazzolla", q: "Libertango" }
        ],
        listenings: [
            { label: "드뷔시 · 달빛 (Clair de Lune)", archiveId: "ClairDeLunedebussy" },
            { label: "피아졸라 · 5개의 탱고 센세이션", archiveId: "kronos-quartet-piazzolla-five-tango-sensations" }
        ],
        wikiQuery: "20세기 클래식 음악"
    }
];

export const BASICS_CARDS = [
    {
        id: "genres",
        icon: "🎼",
        title: "장르 한눈에 비교 (교향곡 · 협주곡 · 소나타 · 실내악)",
        oneLiner: "무대 위 '주인공이 몇 명인가'만 기억하면 4대 장르가 바로 구분됩니다.",
        summary: "제목만 보고도 몇 명이 연주하고 어떤 흐름인지 바로 감을 잡을 수 있습니다.",
        table: {
            headers: ["장르", "편성", "보통 악장", "감상 포인트"],
            rows: [
                ["교향곡", "오케스트라 전체 (60~100명)", "4악장", "웅장한 음향과 주제 발전·피날레"],
                ["협주곡", "연주자 1명 + 오케스트라", "3악장", "연주자와 합주의 대화, 화려한 카덴차"],
                ["소나타", "독주 (피아노 등 1~2명)", "3~4악장", "소나타 형식의 치밀함과 연주자 개성"],
                ["실내악", "소규모 (2~8명, 지휘자 없음)", "3~4악장", "현악 사중주처럼 친밀하고 정교한 호흡"]
            ]
        },
        tip: "협주곡은 보통 빠르고 극적인 1악장, 느리고 노래하는 2악장, 밝게 달리는 3악장으로 구성되어 교향곡보다 3악장(춤곡)이 빠져 있습니다.",
        listening: { label: "협주곡 예시 · 차이콥스키 바이올린 협주곡", archiveId: "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER" }
    },
    {
        id: "catalogue",
        icon: "🔢",
        title: "작품 번호 읽는 법 (Op. · K. · BWV · RV · D.)",
        oneLiner: "곡 제목 뒤 영어 약어는 동명의 곡을 구분하는 '주민등록번호'예요.",
        summary: "작곡가마다 표준 작품 목록 기호가 달라, 기호만 봐도 작곡가를 짐작할 수 있습니다.",
        table: {
            headers: ["기호", "작곡가", "뜻"],
            rows: [
                ["Op.", "대부분의 작곡가", "Opus(작품). 출판 순서 번호 (예: Op.67)"],
                ["K. / KV", "모차르트", "학자 쾨헬(Köchel)이 작곡 순으로 정리한 번호"],
                ["BWV", "바흐", "바흐 작품 목록 (장르별로 묶인 번호)"],
                ["RV", "비발디", "리옴 목록 번호 (예: 사계 RV 269~297)"],
                ["D.", "슈베르트", "도이치 목록 번호 (작곡 순)"],
                ["HWV / Hob.", "헨델 / 하이든", "각각 헨델·하이든 전용 표준 목록 번호"]
            ]
        },
        tip: "'Op.27 No.2'는 작품집 27번 안의 2번째 곡이라는 뜻입니다. (베토벤 소나타 14번 '월광')",
        listening: { label: "번호 예시 · 모차르트 교향곡 25번 K.183", archiveId: "SymphonyNo.25InGMinorK.183" }
    },
    {
        id: "tempo-key",
        icon: "⏱",
        title: "조성과 빠르기말 감각 (단조 · 장조 · 템포)",
        oneLiner: "이탈리아어 빠르기말 6개만 알면 악장의 표정이 미리 보입니다.",
        summary: "악장 제목에 적힌 빠르기말은 속도뿐 아니라 음악의 감정선까지 알려 줍니다.",
        table: {
            headers: ["빠르기말", "느낌", "우리말 비유"],
            rows: [
                ["라르고 (Largo)", "가장 느림 · 폭넓음", "느릿하고 장엄한 숨결"],
                ["아다지오 (Adagio)", "매우 느림 · 깊음", "고요한 밤의 깊은 사색"],
                ["안단테 (Andante)", "느긋함", "산책하며 걸어가는 속도"],
                ["모데라토 (Moderato)", "보통 빠르기", "차분한 대화 속도"],
                ["알레그로 (Allegro)", "빠름 · 활기참", "경쾌하게 발걸음 재촉"],
                ["프레스토 (Presto)", "매우 빠름", "숨 가쁘게 질주하는 피날레"]
            ]
        },
        tip: "단조(minor)는 어둡고 애절하게, 장조(major)는 밝고 당당하게 들립니다. 베토벤 '운명'(c단조)이 4악장에서 C장조로 바뀌며 승리의 빛을 터뜨립니다.",
        listening: { label: "아다지오 예시 · 라벨 피아노 협주곡 2악장", archiveId: "MauriceRavelPianoConcertoInGMajorI.AdagioAssai" }
    },
    {
        id: "sonata-form",
        icon: "🎬",
        title: "소나타 형식 30초 이해 (제시부 → 발전부 → 재현부)",
        oneLiner: "영화의 '등장인물 소개 → 갈등 폭발 → 화해와 엔딩' 3막 구조와 똑같아요!",
        summary: "교향곡·협주곡·소나타의 1악장은 대부분 이 3막 설계도로 쓰여, 흐름을 알면 긴 1악장도 쏙쏙 들어옵니다.",
        table: {
            headers: ["단계", "영화 비유", "음악에서 들리는 특징"],
            rows: [
                ["1. 제시부", "두 주인공 등장", "강렬한 제1주제와 부드러운 제2주제가 차례로 소개됨"],
                ["2. 발전부", "사건과 갈등 폭발", "두 주제가 쪼개지고 조성이 바뀌며 긴장감이 최고조에 달함"],
                ["3. 재현부", "화해와 귀환", "처음 들었던 두 주제가 본래 조성으로 돌아오며 안정감 있게 마무리"]
            ]
        },
        tip: "베토벤 교향곡 5번 '운명' 1악장의 '따다다단!'(제1주제)과 부드러운 선율(제2주제)이 어떻게 싸우고 화해하는지 귀 기울여 보세요.",
        listening: { label: "소나타 형식 정석 · 베토벤 '운명' 1악장", archiveId: "LudwigVanBeethovenSymphonyNo.5Op.67I.AllegroConBrioFromAustinPowersGoldmember" }
    },
    {
        id: "vocal",
        icon: "🎭",
        title: "성악 장르 구분 (오페라 · 오라토리오 · 레퀴엠 · 가곡)",
        oneLiner: "무대 연기가 있으면 오페라, 없으면 오라토리오·레퀴엠·가곡!",
        summary: "목소리가 주인공인 클래식 장르 4가지는 무대 장치와 내용으로 쉽게 구분합니다.",
        table: {
            headers: ["장르", "무대/연기", "특징"],
            rows: [
                ["오페라", "있음 (화려한 무대)", "극적인 사랑·비극 이야기를 아리아와 연기로 표현"],
                ["오라토리오", "없음 (콘서트 형식)", "종교·서사 내용을 독창·합창으로 들려줌 (헨델 '메시아')"],
                ["칸타타", "없음", "오라토리오보다 짧은 예배·기념용 성악곡 (바흐)"],
                ["레퀴엠", "없음", "고인의 안식을 비는 위령 미사곡 (모차르트·베르디·포레)"],
                ["리트 (가곡)", "없음", "시(詩)에 피아노 반주를 붙인 서정 독창곡 (슈베르트)"]
            ]
        },
        tip: "오페라가 처음이라면 베르디·푸치니의 유명 아리아부터 들은 뒤 전곡으로 넓히는 게 가장 편합니다.",
        listening: { label: "가곡 예시 · 슈베르트 겨울 나그네", archiveId: "FischerDieskauDemusSchubertWinterreise" }
    },
    {
        id: "movements",
        icon: "🧭",
        title: "4악장 교향곡, 이렇게 들으면 훨씬 재미있다",
        oneLiner: "기-승-전-결 4부작 드라마처럼 각 악장의 역할을 알고 들어 보세요.",
        summary: "40~60분짜리 전곡도 각 악장의 역할을 알면 지루할 틈 없이 귀에 들어옵니다.",
        points: [
            "1악장 (빠름 · 소나타 형식): 두 개의 대조적인 주제가 만나 갈등하고 화해하는 핵심 장.",
            "2악장 (느림 · 아다지오/안단테): 가장 감동적이고 서정적인 노래로 숨을 고르는 휴식처.",
            "3악장 (중간/빠름 · 미뉴에트/스케르초): 우아하거나 유머러스한 3박자 춤곡.",
            "4악장 (매우 빠름 · 피날레/론도): 1악장의 질문을 폭발적인 에너지로 마무리하는 대단원."
        ],
        tip: "처음부터 끝까지 한 번에 듣기 버거우면 1악장이나 가장 유명한 악장 하나만 반복해서 익힌 뒤 전곡을 열어 보세요.",
        listening: { label: "교향곡 전곡 · 슈베르트 교향곡 5번", archiveId: "SchubertSymphonyNo.5completewand" }
    },
    {
        id: "masters-guide",
        icon: "🎹",
        title: "거장 연주자·지휘자 스타일 한눈에 보기",
        oneLiner: "같은 곡도 연주자마다 개성이 뚜렷해 비교해 들으면 재미가 2배가 됩니다.",
        summary: "명반에서 자주 만나는 전설적인 지휘자·연주자들의 대표 색깔을 한 줄로 정리했습니다.",
        table: {
            headers: ["거장", "분야", "대표 스타일"],
            rows: [
                ["카라얀", "지휘자", "매끈하고 화려하며 압도적인 베를린 필 사운드"],
                ["번스타인", "지휘자", "온몸으로 감정을 쏟아내는 뜨거운 드라마와 에너지"],
                ["글렌 굴드", "피아노", "또렷하고 독창적인 바흐 해석, 전설의 골드베르크"],
                ["호로비츠", "피아노", "폭발적 기교와 황금빛 음색의 '피아노의 황제'"],
                ["조성진 · 임윤찬", "피아노", "맑은 서정성(조성진)과 거침없는 몰입감(임윤찬)"]
            ]
        },
        tip: "Clair의 'YouTube 영상'에서 같은 곡을 두고 지휘자·연주자만 바꿔 들어 보면 개성의 차이가 바로 들립니다.",
        listening: { label: "전설의 명반 · 글렌 굴드 골드베르크 변주곡", archiveId: "gould-glen-1956-goldberg-variations-by-bach-side-b-archive" }
    },
    {
        id: "concert-guide",
        icon: "🎟",
        title: "연주회 매너 & 실전 감상 팁",
        oneLiner: "악장 사이 박수, 지휘자 역할, 앙코르까지 알면 공연장이 훨씬 친숙해져요.",
        summary: "지휘자가 왜 필요한지, 왜 악장 사이에 박수를 아끼는지 알고 들으면 훨씬 재미있습니다.",
        points: [
            "악장 사이 박수: 곡의 감정선을 이어 가기 위해 보통 모든 악장이 끝난 뒤 한꺼번에 박수합니다.",
            "지휘자의 역할: 박자만 젓는 게 아니라, 해석(템포·세기·밸런스)을 설계해 100명의 숨을 하나로 묶습니다.",
            "앙코르 즐기기: 협주곡이나 독주회가 끝난 뒤 관객 박수가 이어지면 연주자가 짧은 선물곡(앙코르)을 들려줍니다."
        ],
        tip: "처음 연주회에 간다면 미리 Clair에서 메인 곡 1악장만 2~3번 듣고 가면 현장에서 감동이 훨씬 큽니다.",
        listening: { label: "명지휘 감상 · 베토벤 교향곡 7번 (카라얀)", archiveId: "lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker" }
    }
];

// Interactive SVG orchestra seating chart (standard modern symphony layout)
export const ORCHESTRA_FAMILIES = [
    { id: "strings", label: "현악기", color: "#8c3b3b", bg: "#f4e6e6" },
    { id: "woodwinds", label: "목관악기", color: "#2d6a56", bg: "#e4f0ec" },
    { id: "brass", label: "금관악기", color: "#9c6d1f", bg: "#f7efdf" },
    { id: "percussion", label: "타악·건반", color: "#4a5568", bg: "#eaedf2" },
    { id: "conductor", label: "지휘자", color: "#5b3a63", bg: "#efe8f2" }
];

export const ORCHESTRA_SECTIONS = [
    {
        id: "violin1",
        name: "제1바이올린",
        nickname: "오케스트라의 주인공 소프라노",
        family: "strings",
        path: "M 190 250 L 72 238 A 232 210 0 0 1 135 128 L 214 216 A 110 100 0 0 0 190 250 Z",
        lx: 146, ly: 202,
        count: "약 14~16명",
        role: "오케스트라의 주선율(노래)을 가장 많이 담당하는 중심 성부입니다. 지휘자 바로 왼쪽 맨 앞에 앉아 소리가 객석으로 곧장 퍼집니다.",
        sound: "화려하고 밝으며, 감정 표현의 폭이 가장 넓습니다.",
        listening: { label: "차이콥스키 바이올린 협주곡", archiveId: "TCHAIKOVSKYViolinConcerto-Heifetz-NEWTRANSFER", composer: "tchaikovsky", q: "Violin Concerto" }
    },
    {
        id: "violin2",
        name: "제2바이올린",
        nickname: "입체감을 만드는 든든한 단짝",
        family: "strings",
        path: "M 214 216 L 135 128 A 232 210 0 0 1 232 82 L 258 186 A 110 100 0 0 0 214 216 Z",
        lx: 196, ly: 145,
        count: "약 12~14명",
        role: "제1바이올린을 화음으로 받쳐 주거나 서로 선율을 주고받으며 풍성한 입체감을 만듭니다.",
        sound: "부드럽고 단단한 내성부 울림을 더합니다.",
        listening: { label: "비발디 사계 전곡", archiveId: "lp_the-four-seasons_antonio-vivaldi-leonard-bernstein-the-new", composer: "vivaldi", q: "Four Seasons" }
    },
    {
        id: "viola",
        name: "비올라",
        nickname: "따뜻한 중음의 허리",
        family: "strings",
        path: "M 342 186 L 368 82 A 232 210 0 0 1 465 128 L 386 216 A 110 100 0 0 0 342 186 Z",
        lx: 404, ly: 145,
        count: "약 10~12명",
        role: "바이올린과 첼로 사이의 허리를 잡아 주며, 깊은 내면의 따뜻한 색채를 채웁니다.",
        sound: "코를 울리는 듯하면서도 중후하고 포근한 중음역입니다.",
        listening: { label: "브람스 교향곡 4번", archiveId: "BrahmsSymphonyNo.4-koussevitzky", composer: "brahms", q: "Symphony No. 4" }
    },
    {
        id: "cello",
        name: "첼로",
        nickname: "사람 목소리를 가장 닮은 악기",
        family: "strings",
        path: "M 386 216 L 465 128 A 232 210 0 0 1 528 238 L 410 250 A 110 100 0 0 0 386 216 Z",
        lx: 454, ly: 202,
        count: "약 10~12명",
        role: "기둥 같은 저음과 더불어 사람의 목소리를 가장 닮은 애절한 선율을 연주합니다. 지휘자 오른쪽 앞자리에 배치됩니다.",
        sound: "깊고 따뜻하며 호소력이 매우 큽니다.",
        listening: { label: "드보르자크 첼로 협주곡", archiveId: "DVORAKCelloConcerto-Casals-NEWTRANSFER", composer: "dvorak", q: "Cello Concerto" }
    },
    {
        id: "bass",
        name: "콘트라베이스",
        nickname: "오케스트라의 든든한 바닥 기둥",
        family: "strings",
        path: "M 480 96 L 542 74 A 255 215 0 0 1 564 218 L 520 218 A 210 185 0 0 0 480 96 Z",
        lx: 534, ly: 146,
        count: "약 8~10명",
        role: "오케스트라에서 가장 낮은 바닥 음을 책임져 전체 화음에 묵직한 안정감과 웅장함을 줍니다.",
        sound: "가슴으로 울리는 깊고 묵직한 초저음입니다.",
        listening: { label: "베토벤 교향곡 7번", archiveId: "lp_symphony-no-7_ludwig-van-beethoven-wiener-philharmoniker", composer: "beethoven", q: "Symphony No. 7" }
    },
    {
        id: "woodwinds",
        name: "목관 (플루트·오보에·클라리넷·바순)",
        short: "목관악기",
        nickname: "개성 만점 4색 팔레트 · 튜닝 대장(오보에)",
        family: "woodwinds",
        path: "M 232 134 L 368 134 L 368 190 L 232 190 Z",
        lx: 300, ly: 162,
        count: "각 2~4명",
        role: "무대 한가운데 계단석에 자리해 현악기 바다 위로 선명하고 개성 있는 독주 색채를 수놓습니다. (오보에는 연주 시작 전 A음을 튜닝 기준으로 들려줍니다.)",
        sound: "플루트(맑음) · 오보에(애잔함) · 클라리넷(포근함) · 바순(익살과 저음)",
        listening: { label: "모차르트 클라리넷 협주곡", archiveId: "WolfgangAmadeusMozartClarinetConcertoInAMajorK.622II.Adagio", composer: "mozart", q: "Clarinet Concerto K.622" }
    },
    {
        id: "horn",
        name: "호른",
        nickname: "목관과 금관을 잇는 숲의 메아리",
        family: "brass",
        path: "M 134 78 L 222 66 L 232 118 L 146 128 Z",
        lx: 184, ly: 98,
        count: "약 4~8명",
        role: "목관과 금관 사이를 잇는 접착제 역할! 자연과 숲, 그리움, 숭고함을 표현하는 핵심 악기입니다.",
        sound: "둥글고 따뜻하면서도 멀리까지 뻗는 깊은 울림입니다.",
        listening: { label: "차이콥스키 교향곡 5번 2악장", archiveId: "TchaikovskySymphonyNo.5InEMinorOp.64-2ndMovement", composer: "tchaikovsky", q: "Symphony No. 5" }
    },
    {
        id: "brass",
        name: "트럼펫 · 트롬본 · 튜바",
        short: "금관악기",
        nickname: "클라이맥스를 터뜨리는 팡파르 군단",
        family: "brass",
        path: "M 378 66 L 468 78 L 456 128 L 368 118 Z",
        lx: 416, ly: 98,
        count: "약 7~10명",
        role: "무대 뒷줄에서 클라이맥스와 장엄한 팡파르를 터뜨려 교향곡의 압도적인 에너지를 완성합니다.",
        sound: "눈부시고 장엄하며 극적인 강렬함이 뛰어납니다.",
        listening: { label: "말러 교향곡 5번", archiveId: "Mahler_Symphony_5", composer: "mahler", q: "Symphony No. 5" }
    },
    {
        id: "percussion",
        name: "팀파니 · 타악기",
        short: "타악기",
        nickname: "오케스트라의 심장 박동 · 제2의 지휘자",
        family: "percussion",
        path: "M 236 42 L 364 42 L 364 96 L 236 96 Z",
        lx: 300, ly: 69,
        count: "약 2~6명",
        role: "맨 뒤 중앙에서 곡의 리듬과 극적인 긴장감을 조율합니다. 특히 팀파니는 정확한 음정을 가진 북으로 제2의 지휘자 역할을 합니다.",
        sound: "심장을 울리는 타격감과 극적인 대비를 만듭니다.",
        listening: { label: "베토벤 교향곡 3번 '영웅'", archiveId: "SymphonyNo.3InEFlatMajorEroicaOp.55", composer: "beethoven", q: "Symphony No. 3 Eroica" }
    },
    {
        id: "harp",
        name: "하프 · 피아노",
        short: "하프",
        nickname: "꿈결 같은 빛을 뿌리는 마법사",
        family: "percussion",
        path: "M 42 132 L 106 120 L 112 192 L 46 196 Z",
        lx: 77, ly: 162,
        count: "1~2명",
        role: "환상적인 물결 아르페지오나 낭만적 색채가 필요할 때 왼쪽 뒷자리에서 신비로운 광채를 더합니다.",
        sound: "반짝이고 꿈결 같은 울림으로 무대 분위기를 바꿉니다.",
        listening: { label: "라흐마니노프 피아노 협주곡 2번", archiveId: "RachmaninoffPianoConcertoNo.2", composer: "rachmaninoff", q: "Piano Concerto No. 2" }
    },
    {
        id: "conductor",
        name: "지휘자",
        nickname: "100명의 숨을 하나로 묶는 설계자",
        family: "conductor",
        path: "M 254 226 A 46 34 0 1 1 346 226 A 46 34 0 1 1 254 226 Z",
        lx: 300, ly: 228,
        count: "1명",
        role: "단원들 모두가 한눈에 볼 수 있는 무대 중앙 앞단에 서서 템포·세기·감정의 흐름을 이끌며 100명의 소리를 하나의 음악으로 빚어냅니다.",
        sound: "소리를 내지 않지만 오케스트라 전체의 색깔을 결정합니다.",
        listening: { label: "드보르자크 신세계 (셀 지휘)", archiveId: "DvorakSymphonyNo.9newWorld-Szell-cleveland", composer: "dvorak", q: "Symphony No. 9 New World" }
    }
];

export const COMPOSER_LINEAGES = [
    {
        id: "symphony-tree",
        title: "독일 · 오스트리아 교향곡 계보",
        desc: "바로크의 정밀함이 고전의 균형을 거쳐 낭만과 대서사로 이어지는 서양 음악사의 중심축",
        nodes: [
            { nameKo: "바흐", era: "바로크", note: "대위법과 화성의 뿌리", composer: "bach", q: "Goldberg Variations" },
            { nameKo: "하이든", era: "고전", note: "교향곡·현악 사중주의 아버지", composer: "haydn", q: "Symphony No. 100" },
            { nameKo: "모차르트", era: "고전", note: "하이든과 우정을 나눈 천상의 균형", composer: "mozart", q: "Symphony No. 41" },
            { nameKo: "베토벤", era: "고전→낭만", note: "모차르트를 동경하고 형식을 해방", composer: "beethoven", q: "Symphony No. 9" },
            { nameKo: "슈베르트", era: "초기 낭만", note: "베토벤을 숭배한 가곡의 왕", composer: "schubert", q: "Symphony No. 8" },
            { nameKo: "브람스", era: "낭만", note: "베토벤 정신을 계승한 고전적 낭만", composer: "brahms", q: "Symphony No. 4" },
            { nameKo: "말러", era: "후기 낭만", note: "교향곡을 하나의 우주로 확장", composer: "mahler", q: "Symphony No. 5" }
        ]
    },
    {
        id: "piano-tree",
        title: "피아노 시인 · 거장 계보",
        desc: "건반 위의 고백과 초절기교가 낭만에서 근현대 색채로 번져 간 흐름",
        nodes: [
            { nameKo: "베토벤", era: "고전→낭만", note: "피아노 소나타 32곡의 금자탑", composer: "beethoven", q: "Moonlight Sonata" },
            { nameKo: "쇼팽", era: "낭만", note: "가장 시적인 피아노의 언어", composer: "chopin", q: "Ballade No. 1" },
            { nameKo: "리스트", era: "낭만", note: "초절기교와 교향시의 개척자", composer: "liszt", q: "La Campanella" },
            { nameKo: "슈만", era: "낭만", note: "문학과 감성이 녹아든 내면의 시", composer: "schumann", q: "Kinderszenen" },
            { nameKo: "라흐마니노프", era: "후기 낭만", note: "끝없는 선율과 러시아적 비애", composer: "rachmaninoff", q: "Piano Concerto No. 2" },
            { nameKo: "드뷔시", era: "근현대", note: "쇼팽을 사랑하며 인상주의를 연 색채", composer: "debussy", q: "Clair de Lune" }
        ]
    },
    {
        id: "french-color-tree",
        title: "프랑스 우아함 · 인상주의 계보",
        desc: "독일식 무거움 대신 맑은 색채, 세련된 선율, 관현악의 마술을 꽃피운 프랑스 흐름",
        nodes: [
            { nameKo: "베를리오즈", era: "초기 낭만", note: "환상 교향곡으로 관현악 색채 혁명", composer: "", q: "Berlioz Symphonie Fantastique" },
            { nameKo: "생상스", era: "낭만", note: "우아한 형식미와 동물의 사육제", composer: "saint-saens", q: "Danse Macabre" },
            { nameKo: "포레", era: "후기 낭만", note: "부드러운 화성과 평화로운 레퀴엠", composer: "faure", q: "Pavane" },
            { nameKo: "드뷔시", era: "인상주의", note: "안개와 빛을 음표로 그린 색채 혁명", composer: "debussy", q: "Clair de Lune" },
            { nameKo: "라벨", era: "근현대", note: "볼레로와 정교한 관현악의 마술사", composer: "ravel", q: "Bolero" }
        ]
    },
    {
        id: "stage-color-tree",
        title: "오페라 · 발레 · 민족 색채 계보",
        desc: "극적인 이야기와 민속 리듬이 세계인의 사랑받는 선율이 된 길",
        nodes: [
            { nameKo: "헨델", era: "바로크", note: "오페라와 오라토리오의 거장", composer: "handel", q: "Messiah" },
            { nameKo: "베르디", era: "낭만", note: "인간 드라마를 그린 이탈리아 오페라", composer: "verdi", q: "La Traviata" },
            { nameKo: "푸치니", era: "후기 낭만", note: "눈물샘을 자극하는 사실주의 아리아", composer: "puccini", q: "Turandot" },
            { nameKo: "차이콥스키", era: "낭만", note: "발레와 교향곡을 적신 뜨거운 선율", composer: "tchaikovsky", q: "Swan Lake" },
            { nameKo: "드보르자크", era: "낭만", note: "체코와 아메리카 민속의 결합", composer: "dvorak", q: "Symphony No. 9 New World" },
            { nameKo: "거슈윈", era: "근현대", note: "재즈를 콘서트홀로 올린 혁신", composer: "gershwin", q: "Rhapsody in Blue" },
            { nameKo: "피아졸라", era: "근현대", note: "아르헨티나 탱고의 예술적 승화", composer: "piazzolla", q: "Libertango" }
        ]
    }
];
