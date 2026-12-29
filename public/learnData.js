// Curated classical music history, basics, interactive orchestra seating, and composer lineage data.
// All archiveId values are verified against FEATURED_ARCHIVE_ALBUMS in public/audioSources.js.

export const HISTORY_ERAS = [
    {
        id: "medieval",
        period: "500 ~ 1600",
        title: "중세 · 르네상스",
        subtitle: "단선율 성가에서 아름다운 다성 합창으로",
        change: "한 줄로 부르던 그레고리오 성가가 여러 성부가 어우러지는 대위법 합창 음악으로 발전했습니다.",
        points: [
            "교회와 성당이 음악의 중심이었으며, 목소리가 가장 중요한 악기였습니다.",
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
        summary: "제목만 보고도 몇 명이 연주하고 어떤 흐름인지 바로 감을 잡을 수 있습니다.",
        table: {
            headers: ["장르", "편성", "보통 악장", "감상 포인트"],
            rows: [
                ["교향곡", "오케스트라 전체 (60~100명)", "4악장", "웅장한 음향과 주제 발전·피날레"],
                ["협주곡", "독주자 1명 + 오케스트라", "3악장", "독주자와 합주의 대화, 화려한 카덴차"],
                ["소나타", "독주 (피아노 등 1~2명)", "3~4악장", "소나타 형식의 치밀함과 연주자 개성"],
                ["실내악", "소규모 (2~8명, 지휘자 없음)", "3~4악장", "현악 사중주처럼 친밀하고 정교한 호흡"]
            ]
        },
        tip: "협주곡에는 보통 빠르고 극적인 1악장, 느리고 노래하는 2악장, 밝게 달리는 3악장 사이에 지휘자가 없는 춤곡(3악장)이 빠집니다."
    },
    {
        id: "catalogue",
        icon: "🔢",
        title: "작품 번호 읽는 법 (Op. · K. · BWV · RV · D.)",
        summary: "곡 제목 뒤에 붙는 영어 약어는 작곡가의 작품을 구분하는 '주민등록번호'입니다.",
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
        tip: "'Op.27 No.2'는 작품집 27번 안의 2번째 곡이라는 뜻입니다. (베토벤 소나타 14번 '월광')"
    },
    {
        id: "tempo-key",
        icon: "⏱",
        title: "조성과 빠르기말 감각 (단조 · 장조 · 템포)",
        summary: "악장 제목에 적힌 이탈리아어를 알면 음악의 표정을 미리 읽을 수 있습니다.",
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
        tip: "단조(minor)는 어둡고 애절하게, 장조(major)는 밝고 당당하게 들리는 경향이 있습니다. 베토벤 '운명'(c단조)이 4악장에서 C장조로 바뀌며 승리의 빛을 터뜨립니다."
    },
    {
        id: "vocal",
        icon: "🎭",
        title: "성악 장르 구분 (오페라 · 오라토리오 · 레퀴엠 · 가곡)",
        summary: "목소리가 주인공인 클래식 장르 4가지는 무대 장치와 내용으로 구분합니다.",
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
        tip: "오페라가 처음이라면 베르디·푸치니의 유명 아리아부터 들은 뒤 전곡으로 넓히는 게 가장 편합니다."
    },
    {
        id: "movements",
        icon: "🧭",
        title: "4악장 교향곡, 이렇게 들으면 훨씬 재미있다",
        summary: "40~60분짜리 전곡도 각 악장의 역할을 알면 마치 4부작 드라마처럼 귀에 들어옵니다.",
        points: [
            "1악장 (빠름 · 소나타 형식): 두 개의 대조적인 주제가 만나 갈등하고 화해하는 핵심 장.",
            "2악장 (느림 · 아다지오/안단테): 가장 감동적이고 서정적인 노래로 숨을 고르는 휴식처.",
            "3악장 (중간/빠름 · 미뉴에트/스케르초): 우아하거나 유머러스한 3박자 춤곡.",
            "4악장 (매우 빠름 · 피날레/론도): 1악장의 질문을 폭발적인 에너지로 마무리하는 대단원."
        ],
        tip: "처음부터 끝까지 한 번에 듣기 버거우면 1악장이나 가장 유명한 악장 하나만 반복해서 익힌 뒤 전곡을 열어 보세요."
    },
    {
        id: "concert-guide",
        icon: "🎟",
        title: "연주회 매너 & 실전 감상 팁",
        summary: "지휘자가 왜 필요한지, 왜 악장 사이에 박수를 아끼는지 알고 들으면 두 배로 즐겁습니다.",
        points: [
            "악장 사이 박수: 곡의 감정선을 이어 가기 위해 보통 모든 악장이 끝난 뒤 한꺼번에 박수합니다.",
            "지휘자의 역할: 박자만 젓는 게 아니라, 해석(템포·세기·밸런스)을 설계해 100명의 숨을 하나로 묶습니다.",
            "같은 곡 다른 연주 비교: 똑같은 베토벤 9번도 카라얀·클라이버·번스타인의 템포와 색채가 전혀 다릅니다."
        ],
        tip: "Clair의 'YouTube 영상'에서 작곡가는 고정한 채 지휘자·오케스트라만 바꿔 들어 보면 연주 해석의 차이를 단번에 느낄 수 있습니다."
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
