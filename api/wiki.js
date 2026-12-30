// Vercel Serverless Function: GET /api/wiki?q=<title>&composer=<opt>&work=<opt>&soloist=<opt>&conductor=<opt>&performer=<opt>&channel=<opt>
// High-precision Korean/English Wikipedia lookup across Work, Composer, Soloist, Conductor, and Orchestra.
import { soloists, orchestras, conductors } from "./_catalogData.js";
import { extractYouTubeCredits } from "./_credits.js";
import {
    foldAccents,
    cleanComposerYears,
    stripMovementFromWorkTitle,
    enWikiFullIntro,
    langWikiFullIntro,
    resolveViaEnglishWiki,
    resolveEntityViaEnglishWiki,
    resolveViaEuropeanWiki,
    resolveEntityViaEuropeanWiki
} from "./_enWiki.js";
import { lookupMusicBrainzWork } from "./_musicbrainz.js";
import { resolveWorkViaWikidataQid, lookupWikidataWork } from "./_wikidata.js";
import { translateToKo, translateEnToKo } from "./_translate.js";

const COMPOSER_KO_MAP = [
    ["beethoven", "베토벤", "루트비히 판 베토벤"],
    ["mozart", "모차르트", "볼프강 아마데우스 모차르트"],
    ["c.p.e. bach", "카를 필리프 에마누엘 바흐", "카를 필리프 에마누엘 바흐"],
    ["carl philipp emanuel bach", "카를 필리프 에마누엘 바흐", "카를 필리프 에마누엘 바흐"],
    ["johann christian bach", "요한 크리스티안 바흐", "요한 크리스티안 바흐"],
    ["bach", "바흐", "요한 제바스티안 바흐"],
    ["chopin", "쇼팽", "프레데리크 쇼팽"],
    ["tchaikovsky", "차이콥스키", "표트르 일리치 차이콥스키"],
    ["tschaikowsky", "차이콥스키", "표트르 일리치 차이콥스키"],
    ["rachmaninoff", "라흐마니노프", "세르게이 라흐마니노프"],
    ["rachmaninov", "라흐마니노프", "세르게이 라흐마니노프"],
    ["mahler", "말러", "구스타프 말러"],
    ["brahms", "브람스", "요하네스 브람스"],
    ["debussy", "드뷔시", "클로드 드뷔시"],
    ["vivaldi", "비발디", "안토니오 비발디"],
    ["dvorak", "드보르자크", "안토닌 드보르자크"],
    ["schubert", "슈베르트", "프란츠 슈베르트"],
    ["ravel", "라벨", "모리스 라벨"],
    ["sibelius", "시벨리우스", "장 시벨리우스"],
    ["liszt", "리스트", "프란츠 리스트"],
    ["mendelssohn", "멘델스존", "펠릭스 멘델스존"],
    ["handel", "헨델", "게오르크 프리드리히 헨델"],
    ["gershwin", "거슈윈", "조지 거슈윈"],
    ["piazzolla", "피아졸라", "아스토르 피아졸라"],
    ["puccini", "푸치니", "자코모 푸치니"],
    ["verdi", "베르디", "주세페 베르디"],
    ["wagner", "바그너", "리하르트 바그너"],
    ["richard strauss", "리하르트 슈트라우스", "리하르트 슈트라우스"],
    ["r. strauss", "리하르트 슈트라우스", "리하르트 슈트라우스"],
    ["strauss", "슈트라우스", "요한 슈트라우스 2세"],
    ["elgar", "엘가", "에드워드 엘가"],
    ["haydn", "하이든", "요제프 하이든"],
    ["clara schumann", "클라라 슈만", "클라라 슈만"],
    ["schumann", "슈만", "로베르트 슈만"],
    ["prokofiev", "프로코피예프", "세르게이 프로코피예프"],
    ["shostakovich", "쇼스타코비치", "드미트리 쇼스타코비치"],
    ["stravinsky", "스트라빈스키", "이고르 스트라빈스키"],
    ["saint-saens", "생상스", "카미유 생상스"],
    ["faure", "포레", "가브리엘 포레"],
    ["bizet", "비제", "조르주 비제"],
    ["rossini", "로시니", "조아키노 로시니"],
    ["bruckner", "브루크너", "안톤 브루크너"],
    ["paganini", "파가니니", "니콜로 파가니니"],
    ["bartok", "바르톡", "벨라 바르톡"],
    ["satie", "사티", "에리크 사티"],
    ["albeniz", "알베니스", "이사크 알베니스"],
    ["pachelbel", "파헬벨", "요한 파헬벨"],
    ["mussorgsky", "무소륵스키", "모데스트 무소륵스키"],
    ["rimsky-korsakov", "림스키코르사코프", "니콜라이 림스키코르사코프"],
    ["grieg", "그리그", "에드바르 그리그"],
    ["holst", "홀스트", "구스타브 홀스트"],
    ["massenet", "마스네", "쥘 마스네"],
    ["borodin", "보로딘", "알렉산드르 보로딘"],
    ["sarasate", "사라사테", "파블로 데 사라사테"],
    ["franck", "프랑크", "세자르 프랑크"],
    ["smetana", "스메타나", "베드르지흐 스메타나"],
    ["samuel barber", "바버", "새뮤얼 바버"],
    ["barber", "바버", "새뮤얼 바버"],
    ["berlioz", "베를리오즈", "엑토르 베를리오즈"],
    ["bruch", "브루흐", "막스 브루흐"],
    ["lalo", "랄로", "에두아르 랄로"],
    ["rodrigo", "로드리고", "호아킨 로드리고"],
    ["granados", "그라나도스", "엔리케 그라나도스"],
    ["tarrega", "타레가", "프란시스코 타레가"],
    ["wieniawski", "비에니아프스키", "헨리크 비에니아프스키"],
    ["kreisler", "크라이슬러", "프리츠 크라이슬러"],
    ["webern", "안톤 베베른", "안톤 베베른"],
    ["weber", "베버", "카를 마리아 폰 베버"],
    ["donizetti", "도니체티", "가에타노 도니체티"],
    ["bellini", "벨리니", "빈첸초 벨리니"],
    ["gluck", "글루크", "크리스토프 빌리발트 글루크"],
    ["gounod", "구노", "샤를 구노"],
    ["offenbach", "오펜바흐", "자크 오펜바흐"],
    ["mascagni", "마스카니", "피에트로 마스카니"],
    ["leoncavallo", "레온카발로", "루제로 레온카발로"],
    ["ponchielli", "폰키엘리", "아밀카레 폰키엘리"],
    ["purcell", "퍼셀", "헨리 퍼셀"],
    ["albinoni", "알비노니", "토마소 알비노니"],
    ["corelli", "코렐리", "아르칸젤로 코렐리"],
    ["pergolesi", "페르골레시", "조반니 바티스타 페르골레시"],
    ["charpentier", "샤르팡티에", "마르크앙투안 샤르팡티에"],
    ["monteverdi", "몬테베르디", "클라우디오 몬테베르디"],
    ["telemann", "텔레만", "게오르크 필리프 텔레만"],
    ["alessandro scarlatti", "알레산드로 스카를라티", "알레산드로 스카를라티"],
    ["scarlatti", "스카를라티", "도메니코 스카를라티"],
    ["boccherini", "보케리니", "루이지 보케리니"],
    ["scriabin", "스크랴빈", "알렉산드르 스크랴빈"],
    ["khachaturian", "하차투리안", "아람 하차투리안"],
    ["respighi", "레스피기", "오토리노 레스피기"],
    ["orff", "오르프", "카를 오르프"],
    ["copland", "코플런드", "에런 코플런드"],
    ["bernstein", "번스타인", "레너드 번스타인"],
    ["vaughan williams", "본 윌리엄스", "랠프 본 윌리엄스"],
    ["britten", "브리튼", "벤저민 브리튼"],
    ["janacek", "야나체크", "레오시 야나체크"],
    ["poulenc", "풀랑크", "프랑시스 풀랑크"],
    ["messiaen", "메시앙", "올리비에 메시앙"],
    ["villa-lobos", "빌라로보스", "에이토르 빌라로보스"],
    ["arvo part", "아르보 패르트", "아르보 패르트"],
    ["chabrier", "샤브리에", "에마뉘엘 샤브리에"],
    ["schoenberg", "쇤베르크", "아르놀트 쇤베르크"],
    ["balakirev", "발라키레프", "밀리 발라키레프"],
    ["korngold", "코른골트", "에리히 볼프강 코른골트"],
    ["delibes", "들리브", "레오 들리브"],
    // Expanded broadcast & concert repertoire composers
    ["couperin", "쿠프랭", "프랑수아 쿠프랭"],
    ["rameau", "라모", "장필리프 라모"],
    ["lully", "륄리", "장바티스트 륄리"],
    ["buxtehude", "북스테후데", "디트리히 북스테후데"],
    ["tartini", "타르티니", "주세페 타르티니"],
    ["locatelli", "로카텔리", "피에트로 로카텔리"],
    ["geminiani", "제미니아니", "프란체스코 제미니아니"],
    ["marin marais", "마랭 마레", "마랭 마레"],
    ["salieri", "살리에리", "안토니오 살리에리"],
    ["hummel", "후멜", "요한 네포무크 후멜"],
    ["spohr", "슈포어", "루이스 슈포어"],
    ["czerny", "체르니", "카를 체르니"],
    ["john field", "존 필드", "존 필드"],
    ["chausson", "쇼송", "에르네스트 쇼송"],
    ["dukas", "뒤카스", "폴 뒤카스"],
    ["d'indy", "뱅상 당디", "뱅상 당디"],
    ["adolphe adam", "아돌프 아당", "아돌프 아당"],
    ["meyerbeer", "마이어베어", "자코모 마이어베어"],
    ["boito", "보이토", "아리고 보이토"],
    ["giordano", "조르다노", "움베르토 조르다노"],
    ["cilea", "칠레아", "프란체스코 칠레아"],
    ["hugo wolf", "후고 볼프", "후고 볼프"],
    ["humperdinck", "훔퍼딩크", "엥겔베르트 훔퍼딩크"],
    ["max reger", "막스 레거", "막스 레거"],
    ["zemlinsky", "쳄린스키", "알렉산더 폰 쳄린스키"],
    ["alban berg", "알반 베르크", "알반 베르크"],
    ["hindemith", "힌데미트", "파울 힌데미트"],
    ["kurt weill", "쿠르트 바일", "쿠르트 바일"],
    ["glazunov", "글라주노프", "알렉산드르 글라주노프"],
    ["glinka", "글린카", "미하일 글린카"],
    ["medtner", "메트네르", "니콜라이 메트네르"],
    ["kabalevsky", "카발렙스키", "드미트리 카발렙스키"],
    ["schnittke", "슈니트케", "알프레트 슈니트케"],
    ["carl nielsen", "카를 닐센", "카를 닐센"],
    ["nielsen", "카를 닐센", "카를 닐센"],
    ["enescu", "에네스쿠", "제오르제 에네스쿠"],
    ["martinu", "마르티누", "보후슬라프 마르티누"],
    ["josef suk", "요세프 수크", "요세프 수크"],
    ["szymanowski", "시마노프스키", "카롤 시마노프스키"],
    ["lutoslawski", "루토스와프스키", "비톨트 루토스와프스키"],
    ["penderecki", "펜데레츠키", "크시슈토프 펜데레츠키"],
    ["gorecki", "고레츠키", "헨리크 고레츠키"],
    ["kodaly", "코다이", "코다이 졸탄"],
    ["ligeti", "리게티", "죄르지 리게티"],
    ["manuel de falla", "마누엘 데 파야", "마누엘 데 파야"],
    ["de falla", "마누엘 데 파야", "마누엘 데 파야"],
    ["turina", "투리나", "호아킨 투리나"],
    ["mompou", "몸포우", "페데리코 몸포우"],
    ["william walton", "윌리엄 월턴", "윌리엄 월턴"],
    ["delius", "딜리어스", "프레더릭 딜리어스"],
    ["dowland", "존 다울런드", "존 다울런드"],
    ["tallis", "토머스 탤리스", "토머스 탤리스"],
    ["william byrd", "윌리엄 버드", "윌리엄 버드"],
    ["palestrina", "팔레스트리나", "조반니 피에를루이지 다 팔레스트리나"],
    ["charles ives", "찰스 아이브스", "찰스 아이브스"],
    ["philip glass", "필립 글래스", "필립 글래스"],
    ["steve reich", "스티브 라이히", "스티브 라이히"],
    ["john adams", "존 애덤스", "존 애덤스"],
    ["max richter", "막스 리히터", "막스 리히터"],
    ["einaudi", "에이나우디", "루도비코 에이나우디"],
    ["hans zimmer", "한스 짐머", "한스 짐머"],
    ["morricone", "엔니오 모리코네", "엔니오 모리코네"],
    ["hisaishi", "히사이시 조", "히사이시 조"],
    ["kapustin", "카푸스틴", "니콜라이 카푸스틴"],
    ["unsuk chin", "진은숙", "진은숙"],
    ["isang yun", "윤이상", "윤이상"]
];

const ALL_COMPOSER_BIO_TITLES = new Set();
for (const [, ko, fullKo] of COMPOSER_KO_MAP) {
    if (ko) ALL_COMPOSER_BIO_TITLES.add(ko);
    if (fullKo) ALL_COMPOSER_BIO_TITLES.add(fullKo);
}

// Alternate Korean Wikipedia transliterations for composer verification on work articles
const COMPOSER_KO_ALIASES = {
    "바르톡": ["버르토크"],
    "드보르자크": ["드보르작"],
    "차이콥스키": ["차이코프스키"],
    "라흐마니노프": ["라흐마니노브"],
    "림스키코르사코프": ["림스키-코르사코프", "림스키 코르사코프"],
    "생상스": ["생상"],
    "아르보 패르트": ["패르트"],
    "본 윌리엄스": ["본윌리엄스"],
    "리하르트 슈트라우스": ["슈트라우스"]
};

// 240+ direct canonical Korean Wikipedia work titles across Baroque, Classical, Romantic, and 20th Century
const CANONICAL_WORK_MAP = [
    // === Bach ===
    [/air on the g string|g선상의 아리아/i, "G선상의 아리아", "바흐"],
    [/goldberg variations|골드베르크|골트베르크/i, "골트베르크 변주곡", "바흐"],
    [/brandenburg concerto|브란덴부르크/i, "브란덴부르크 협주곡", "바흐"],
    [/toccata and fugue|토카타와 푸가/i, "토카타와 푸가 라단조, BWV 565", "바흐"],
    [/st\.?\s*matthew passion|마태 수난곡/i, "마태 수난곡 (바흐)", "바흐"],
    [/st\.?\s*john passion|요한 수난곡/i, "요한 수난곡", "바흐"],
    [/mass in b minor|b단조 미사/i, "B단조 미사", "바흐"],
    [/well-tempered clavier|평균율/i, "평균율 클라비어곡집", "바흐"],
    [/art of fugue|푸가의 기법/i, "푸가의 기법", "바흐"],
    [/musical offering|음악의 헌정/i, "음악의 헌정", "바흐"],
    [/christmas oratorio|크리스마스 오라토리오/i, "크리스마스 오라토리오", "바흐"],
    [/italian concerto|이탈리아 협주곡/i, "이탈리아 협주곡", "바흐"],
    [/jesu,?\s*joy|예수,? 인간 소망의 기쁨/i, "예수, 인간 소망의 기쁨", "바흐"],
    [/cello suite|무반주 첼로 모음곡/i, "무반주 첼로 모음곡", "바흐"],
    [/double violin concerto|두 대의 바이올린을 위한 협주곡|bwv\s*1043/i, "두 대의 바이올린을 위한 협주곡 (바흐)", "바흐"],
    [/magnificat|마니피카트/i, "마니피카트 (바흐)", "바흐"],
    [/sheep may safely graze|양들은 평화롭게 풀을 뜯고/i, "양들은 평화롭게 풀을 뜯고", "바흐"],
    [/\bchaconne\b|샤콘느|bwv\s*1004/i, "무반주 바이올린을 위한 소나타와 파르티타", "바흐"],
    [/orchestral suite|관현악 모음곡/i, "관현악 모음곡 (바흐)", "바흐"],
    [/coffee cantata|커피 칸타타/i, "커피 칸타타", "바흐"],
    [/\bbwv\s*988\b/i, "골트베르크 변주곡", "바흐"],
    [/\bbwv\s*565\b/i, "토카타와 푸가 라단조, BWV 565", "바흐"],
    [/\bbwv\s*1068\b/i, "G선상의 아리아", "바흐"],
    [/\bbwv\s*1007\b/i, "무반주 첼로 모음곡", "바흐"],
    [/\bbwv\s*232\b/i, "B단조 미사", "바흐"],
    [/\bbwv\s*244\b/i, "마태 수난곡 (바흐)", "바흐"],
    [/\bbwv\s*245\b/i, "요한 수난곡", "바흐"],
    [/\bbwv\s*971\b/i, "이탈리아 협주곡", "바흐"],

    // === Vivaldi / Handel / Baroque ===
    [/four seasons|사계/i, "사계 (비발디)", "비발디"],
    [/l'estro armonico|조화의 영감/i, "조화의 영감", "비발디"],
    [/gloria.*rv\s*589|\brv\s*589\b/i, "글로리아 (비발디)", "비발디"],
    [/\brv\s*269\b|\brv\s*315\b|\brv\s*293\b|\brv\s*297\b/i, "사계 (비발디)", "비발디"],
    [/\bmessiah\b|메시아/i, "메시아 (헨델)", "헨델"],
    [/water music|수상 음악|수상음악/i, "수상 음악", "헨델"],
    [/royal fireworks|왕궁의 불꽃놀이/i, "왕궁의 불꽃놀이 음악", "헨델"],
    [/zadok the priest|사제 사독/i, "사제 사독", "헨델"],
    [/ombra mai fu|그리운 나무 그늘|헨델.*라르고|largo.*handel/i, "세르세", "헨델"],
    [/\bsarabande\b.*handel|헨델.*사라방드|hwv\s*437/i, "사라방드 (헨델)", "헨델"],
    [/\bcanon\b.*pachelbel|파헬벨.*캐논|canon in d|캐논 변주곡/i, "파헬벨의 카논", "파헬벨"],
    [/dido and aeneas|디도와 에네아스/i, "디도와 에네아스", "퍼셀"],
    [/albinoni.*adagio|알비노니.*아다지오|adagio in g minor/i, "아다지오 (알비노니)", "알비노니"],
    [/christmas concerto|크리스마스 협주곡/i, "크리스마스 협주곡", "코렐리"],
    [/stabat mater.*pergolesi|페르골레시.*스타바트/i, "스타바트 마테르 (페르골레시)", "페르골레시"],
    [/te deum.*charpentier|샤르팡티에.*테 데움/i, "테 데움 (샤르팡티에)", "샤르팡티에"],
    [/l'orfeo|오르페오/i, "오르페오 (몬테베르디)", "몬테베르디"],
    [/boccherini.*minuet|보케리니.*미뉴에트/i, "현악 오중주 (보케리니)", "보케리니"],

    // === Haydn / Mozart / Gluck ===
    [/surprise symphony|놀람 교향곡/i, "교향곡 94번 (하이든)", "하이든"],
    [/clock symphony|시계 교향곡/i, "교향곡 101번 (하이든)", "하이든"],
    [/london symphony|런던 교향곡/i, "교향곡 104번 (하이든)", "하이든"],
    [/farewell symphony|고별 교향곡/i, "교향곡 45번 (하이든)", "하이든"],
    [/military symphony|군대 교향곡|교향곡\s*100번.*군대/i, "교향곡 100번 (하이든)", "하이든"],
    [/drumroll symphony|큰북 연타/i, "교향곡 103번 (하이든)", "하이든"],
    [/emperor quartet|황제 사중주|황제 현악/i, "현악 사중주 62번 (하이든)", "하이든"],
    [/the creation|천지창조/i, "천지창조 (하이든)", "하이든"],
    [/trumpet concerto.*haydn|하이든.*트럼펫 협주곡/i, "트럼펫 협주곡 (하이든)", "하이든"],
    [/eine kleine nachtmusik|아이네 클라이네|\bk\.?\s*525\b|\bkv\.?\s*525\b/i, "아이네 클라이네 나흐트무지크", "모차르트"],
    [/\bjupiter\b.*mozart|모차르트.*주피터|\bk\.?\s*551\b|\bkv\.?\s*551\b/i, "교향곡 41번 (모차르트)", "모차르트"],
    [/magic flute|zauberfl[oö]te|마술피리|\bk\.?\s*620\b|\bkv\.?\s*620\b/i, "마술피리", "모차르트"],
    [/marriage of figaro|nozze di figaro|피가로의 결혼|\bk\.?\s*492\b|\bkv\.?\s*492\b/i, "피가로의 결혼", "모차르트"],
    [/don giovanni|돈 조반니|\bk\.?\s*527\b|\bkv\.?\s*527\b/i, "돈 조반니", "모차르트"],
    [/cos[iì] fan tutte|코지 판 투테|\bk\.?\s*588\b|\bkv\.?\s*588\b/i, "코지 판 투테", "모차르트"],
    [/turkish march|alla turca|터키 행진곡|\bk\.?\s*331\b|\bkv\.?\s*331\b/i, "피아노 소나타 11번 (모차르트)", "모차르트"],
    [/sinfonia concertante|\bk\.?\s*364\b|\bkv\.?\s*364\b/i, "바이올린과 비올라를 위한 신포니아 콘체르탄테 (모차르트)", "모차르트"],
    [/flute and harp|\bk\.?\s*299\b|\bkv\.?\s*299\b|플루트와 하프/i, "플루트와 하프를 위한 협주곡 (모차르트)", "모차르트"],
    [/clarinet concerto.*mozart|모차르트.*클라리넷 협주곡|\bk\.?\s*622\b|\bkv\.?\s*622\b/i, "클라리넷 협주곡 (모차르트)", "모차르트"],
    [/clarinet quintet.*mozart|모차르트.*클라리넷 오중주|\bk\.?\s*581\b|\bkv\.?\s*581\b/i, "클라리넷 오중주 (모차르트)", "모차르트"],
    [/ave verum corpus|아베 베룸 코르푸스|\bk\.?\s*618\b|\bkv\.?\s*618\b/i, "아베 베룸 코르푸스 (모차르트)", "모차르트"],
    [/coronation mass|대관식 미사|\bk\.?\s*317\b|\bkv\.?\s*317\b/i, "미사 다장조 K. 317 (모차르트)", "모차르트"],
    [/great mass in c minor|대미사|\bk\.?\s*427\b|\bkv\.?\s*427\b/i, "미사 다단조 K. 427 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*626\b/i, "레퀴엠 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*550\b/i, "교향곡 40번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*467\b/i, "피아노 협주곡 21번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*466\b/i, "피아노 협주곡 20번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*488\b/i, "피아노 협주곡 23번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*491\b/i, "피아노 협주곡 24번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*450\b/i, "피아노 협주곡 15번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*545\b/i, "피아노 소나타 16번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*310\b/i, "피아노 소나타 8번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*332\b/i, "피아노 소나타 12번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*183\b/i, "교향곡 25번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*504\b/i, "교향곡 38번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*543\b/i, "교향곡 39번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*216\b/i, "바이올린 협주곡 3번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*218\b/i, "바이올린 협주곡 4번 (모차르트)", "모차르트"],
    [/\bkv?\.?\s*219\b/i, "바이올린 협주곡 5번 (모차르트)", "모차르트"],
    [/dance of the blessed spirits|정령들의 춤|orfeo ed euridice/i, "오르페오와 에우리디체", "글루크"],

    // === Beethoven ===
    [/f[uü]r elise|엘리제를 위하여|\bwoo\s*59\b/i, "엘리제를 위하여", "베토벤"],
    [/\beroica\b|영웅.*교향곡|교향곡\s*3.*영웅|\bop\.?\s*55\b/i, "교향곡 3번 (베토벤)", "베토벤"],
    [/\bpastoral\b|전원.*교향곡|\bop\.?\s*68\b/i, "교향곡 6번 (베토벤)", "베토벤"],
    [/\bmoonlight\b|월광|\bop\.?\s*27[- ]?(?:no\.?\s*)?2\b/i, "피아노 소나타 14번 (베토벤)", "베토벤"],
    [/\bemperor\b.*(?:concerto|beethoven)|황제.*협주곡|\bop\.?\s*73\b/i, "피아노 협주곡 5번 (베토벤)", "베토벤"],
    [/\bappassionata\b|열정.*소나타|\bop\.?\s*57\b/i, "피아노 소나타 23번 (베토벤)", "베토벤"],
    [/\bwaldstein\b|발트슈타인|\bop\.?\s*53\b/i, "피아노 소나타 21번 (베토벤)", "베토벤"],
    [/\btempest\b.*sonata|템페스트.*소나타|\bop\.?\s*31[- ]?(?:no\.?\s*)?2\b/i, "피아노 소나타 17번 (베토벤)", "베토벤"],
    [/les adieux|고별 소나타|\bop\.?\s*81a\b/i, "피아노 소나타 26번 (베토벤)", "베토벤"],
    [/hammerklavier|함머클라비어|\bop\.?\s*106\b/i, "피아노 소나타 29번 (베토벤)", "베토벤"],
    [/\bkreutzer\b|크로이처|\bop\.?\s*47\b/i, "바이올린 소나타 9번 (베토벤)", "베토벤"],
    [/spring\s+sonata|봄\s*소나타|\bop\.?\s*24\b/i, "바이올린 소나타 5번 (베토벤)", "베토벤"],
    [/triple concerto|삼중 협주곡|\bop\.?\s*56\b/i, "삼중 협주곡 (베토벤)", "베토벤"],
    [/\barchduke\b|대공 삼중주|\bop\.?\s*97\b/i, "피아노 삼중주 7번 (베토벤)", "베토벤"],
    [/diabelli variations|디아벨리 변주곡|\bop\.?\s*120\b/i, "디아벨리 변주곡", "베토벤"],
    [/missa solemnis|장엄 미사|\bop\.?\s*123\b/i, "장엄미사", "베토벤"],
    [/fidelio|피델리오/i, "피델리오", "베토벤"],
    [/egmont|에그몬트/i, "에그몬트 (베토벤)", "베토벤"],
    [/coriolan|코리올란/i, "코리올란 서곡", "베토벤"],
    [/\bchoral\b.*symphony|합창.*교향곡|\bop\.?\s*125\b/i, "교향곡 9번 (베토벤)", "베토벤"],
    [/\bop\.?\s*67\b|운명\s*교향곡|교향곡\s*5번.*운명/i, "교향곡 5번 (베토벤)", "베토벤"],
    [/\bop\.?\s*92\b/i, "교향곡 7번 (베토벤)", "베토벤"],
    [/\bop\.?\s*93\b/i, "교향곡 8번 (베토벤)", "베토벤"],
    [/\bop\.?\s*60\b/i, "교향곡 4번 (베토벤)", "베토벤"],
    [/\bop\.?\s*61\b/i, "바이올린 협주곡 (베토벤)", "베토벤"],
    [/\bop\.?\s*58\b/i, "피아노 협주곡 4번 (베토벤)", "베토벤"],
    [/\bop\.?\s*37\b/i, "피아노 협주곡 3번 (베토벤)", "베토벤"],
    [/\bop\.?\s*19\b/i, "피아노 협주곡 2번 (베토벤)", "베토벤"],
    [/\bop\.?\s*15\b/i, "피아노 협주곡 1번 (베토벤)", "베토벤"],
    [/\bop\.?\s*131\b/i, "현악 사중주 14번 (베토벤)", "베토벤"],
    [/\bop\.?\s*132\b/i, "현악 사중주 15번 (베토벤)", "베토벤"],
    [/\bop\.?\s*135\b/i, "현악 사중주 16번 (베토벤)", "베토벤"],
    [/\bop\.?\s*69\b.*beethoven|베토벤.*첼로 소나타\s*3/i, "첼로 소나타 3번 (베토벤)", "베토벤"],
    [/\bop\.?\s*111\b/i, "피아노 소나타 32번 (베토벤)", "베토벤"],
    [/\bop\.?\s*110\b/i, "피아노 소나타 31번 (베토벤)", "베토벤"],
    [/\bop\.?\s*109\b/i, "피아노 소나타 30번 (베토벤)", "베토벤"],

    // === Schubert / Mendelssohn / Schumann ===
    [/\bunfinished\b|미완성.*교향곡|교향곡\s*8번.*미완성|\bd\.?\s*759\b/i, "교향곡 8번 (슈베르트)", "슈베르트"],
    [/winterreise|겨울 나그네|\bd\.?\s*911\b/i, "겨울 나그네", "슈베르트"],
    [/sch[oö]ne m[uü]llerin|아름다운 물방앗간 아가씨/i, "아름다운 물방앗간 아가씨", "슈베르트"],
    [/schwanengesang|백조의 노래/i, "백조의 노래", "슈베르트"],
    [/erlkonig|erlk[oö]nig|마왕/i, "마왕 (가곡)", "슈베르트"],
    [/death and the maiden|죽음과 소녀|\bd\.?\s*810\b/i, "현악 사중주 14번 (슈베르트)", "슈베르트"],
    [/\btrout\b|송어.*오중주|\bd\.?\s*667\b/i, "피아노 오중주 (슈베르트)", "슈베르트"],
    [/\barpeggione\b|아르페지오네|\bd\.?\s*821\b/i, "아르페지오네 소나타", "슈베르트"],
    [/\brosamunde\b|로자문데/i, "로자문데", "슈베르트"],
    [/wanderer fantasy|방랑자 환상곡|\bd\.?\s*760\b/i, "방랑자 환상곡", "슈베르트"],
    [/\bd\.?\s*944\b|great.*schubert|더 그레이트/i, "교향곡 9번 (슈베르트)", "슈베르트"],
    [/\bd\.?\s*956\b|현악\s*오중주/i, "현악 오중주 (슈베르트)", "슈베르트"],
    [/\bmoments?\s*musicaux\b|\bmusical\s*moments?\b|악흥의\s*순간|\bd\.?\s*780\b/i, "악흥의 순간", "슈베르트"],
    [/\bsongs?\s+without\s+words\b|\blieder\s+ohne\s+worte\b|무언가/i, "무언가 (멘델스존)", "멘델스존"],
    [/\bscenes?\s+from\s+childhood\b|\bkinderszenen\b|어린이\s*정경/i, "어린이 정경", "슈만"],
    [/midsummer night's dream|한여름 밤의 꿈/i, "한여름 밤의 꿈 (멘델스존)", "멘델스존"],
    [/hebrides|fingal's cave|핑갈의 동굴/i, "핑갈의 동굴", "멘델스존"],
    [/songs without words|무언가/i, "무언가 (멘델스존)", "멘델스존"],
    [/italian symphony|이탈리아 교향곡/i, "교향곡 4번 (멘델스존)", "멘델스존"],
    [/scottish symphony|스코틀랜드 교향곡/i, "교향곡 3번 (멘델스존)", "멘델스존"],
    [/reformation symphony|종교개혁 교향곡/i, "교향곡 5번 (멘델스존)", "멘델스존"],
    [/elijah|엘리야/i, "엘리야 (멘델스존)", "멘델스존"],
    [/kinderszenen|어린이의 정경|tr[aä]umerei|트로이메라이/i, "어린이 정경", "슈만"],
    [/\bcarnaval\b|사육제.*슈만/i, "사육제 (슈만)", "슈만"],
    [/kreisleriana|크라이슬레리아나/i, "크라이슬레리아나", "슈만"],
    [/dichterliebe|시인의 사랑/i, "시인의 사랑", "슈만"],
    [/rhenish symphony|라인 교향곡/i, "교향곡 3번 (슈만)", "슈만"],
    [/spring symphony|봄 교향곡/i, "교향곡 1번 (슈만)", "슈만"],
    [/fantasiest[uü]cke|환상소곡집/i, "환상소곡집", "슈만"],
    [/arabeske|아라베스크.*슈만/i, "아라베스크 (슈만)", "슈만"],

    // === Chopin / Liszt / Brahms ===
    [/fantasie[- ]?impromptu|즉흥환상곡|\bop\.?\s*66\b/i, "환상 즉흥곡", "쇼팽"],
    [/\braindrop\b|빗방울.*전주곡|\bop\.?\s*28[-,\s]*(?:no\.?\s*)?15\b/i, "전주곡 Op. 28, 15번 (쇼팽)", "쇼팽"],
    [/\brevolutionary\b.*(?:etude|[eé]tude)|혁명.*연습곡|\bop\.?\s*10[-,\s]*(?:no\.?\s*)?12\b/i, "연습곡 Op. 10, 12번 (쇼팽)", "쇼팽"],
    [/\bheroic polonaise\b|영웅 폴로네이즈|\bop\.?\s*53\b.*chopin/i, "폴로네이즈 Op. 53 (쇼팽)", "쇼팽"],
    [/minute waltz|강아지 왈츠|\bop\.?\s*64[-,\s]*(?:no\.?\s*)?1\b/i, "왈츠 Op. 64 (쇼팽)", "쇼팽"],
    [/winter wind|겨울바람|\bop\.?\s*25[-,\s]*(?:no\.?\s*)?11\b/i, "연습곡 Op. 25, 11번 (쇼팽)", "쇼팽"],
    [/tristesse|이별의 곡|\bop\.?\s*10[-,\s]*(?:no\.?\s*)?3\b/i, "연습곡 Op. 10, 3번 (쇼팽)", "쇼팽"],
    [/\bbarcarolle\b.*chopin|쇼팽.*뱃노래|\bop\.?\s*60\b.*chopin/i, "뱃노래 (쇼팽)", "쇼팽"],
    [/\bberceuse\b.*chopin|쇼팽.*자장가/i, "자장가 (쇼팽)", "쇼팽"],
    [/andante spianato|안단테 스피아나토/i, "안단테 스피아나토와 화려한 대폴로네이즈", "쇼팽"],
    [/\bop\.?\s*9[-,\s]*(?:no\.?\s*)?2\b|\bop\.?\s*9\b.*chopin/i, "녹턴, Op. 9 (쇼팽)", "쇼팽"],
    [/nocturne.*(?:cis[- ]?moll|c[- ]?sharp minor|op\.?\s*posth)|야상곡\s*20번|녹턴\s*20번/i, "녹턴 20번 (쇼팽)", "쇼팽"],
    [/\bop\.?\s*27\b.*chopin/i, "녹턴, Op. 27 (쇼팽)", "쇼팽"],
    [/\bop\.?\s*23\b.*chopin|발라드\s*1번/i, "발라드 1번 (쇼팽)", "쇼팽"],
    [/\bop\.?\s*38\b.*chopin|발라드\s*2번/i, "발라드 2번 (쇼팽)", "쇼팽"],
    [/\bop\.?\s*47\b.*chopin|발라드\s*3번/i, "발라드 3번 (쇼팽)", "쇼팽"],
    [/\bop\.?\s*52\b.*chopin|발라드\s*4번/i, "발라드 4번 (쇼팽)", "쇼팽"],
    [/\bla campanella\b|라 캄파넬라/i, "파가니니에 의한 대연습곡", "리스트"],
    [/\bliebestraum\b|사랑의 꿈/i, "사랑의 꿈", "리스트"],
    [/hungarian rhapsody|헝가리 광시곡/i, "헝가리 광시곡", "리스트"],
    [/les pr[eé]ludes|전주곡.*리스트/i, "전주곡 (리스트)", "리스트"],
    [/mephisto waltz|메피스토 왈츠/i, "메피스토 왈츠", "리스트"],
    [/\btotentanz\b|죽음의 무도.*리스트/i, "죽음의 무도 (리스트)", "리스트"],
    [/un sospiro|탄식.*리스트/i, "세 개의 연주회용 연습곡 (리스트)", "리스트"],
    [/ann[eé]es de p[eè]lerinage|순례의 해/i, "순례의 해", "리스트"],
    [/german requiem|독일 레퀴엠/i, "독일 레퀴엠", "브람스"],
    [/hungarian dance|헝가리 무곡/i, "헝가리 무곡", "브람스"],
    [/academic festival|대학 축전 서곡/i, "대학 축전 서곡", "브람스"],
    [/tragic overture|비극적 서곡/i, "비극적 서곡 (브람스)", "브람스"],
    [/haydn variations|하이든 주제에 의한 변주곡/i, "하이든 주제에 의한 변주곡", "브람스"],
    [/double concerto.*brahms|브람스.*이중 협주곡|이중 협주곡.*바이올린|\bop\.?\s*102\b/i, "이중 협주곡 (브람스)", "브람스"],
    [/alto rhapsody|알토 랩소디/i, "알토 랩소디", "브람스"],
    [/brahms.*lullaby|브람스.*자장가|wiegenlied/i, "자장가 (브람스)", "브람스"],

    // === Tchaikovsky / Dvořák / Mahler / Bruckner ===
    [/swan lake|백조의 호수/i, "백조의 호수", "차이콥스키"],
    [/nutcracker|호두까기 인형/i, "호두까기 인형", "차이콥스키"],
    [/sleeping beauty|잠자는 숲속의 미녀/i, "잠자는 숲속의 미녀 (발레)", "차이콥스키"],
    [/1812 overture|1812년 서곡/i, "1812년 서곡", "차이콥스키"],
    [/romeo and juliet.*tchaikovsky|로미오와 줄리엣.*차이콥스키/i, "로미오와 줄리엣 (차이콥스키)", "차이콥스키"],
    [/marche slave|슬라브 행진곡/i, "슬라브 행진곡", "차이콥스키"],
    [/capriccio italien|이탈리아 기상곡/i, "이탈리아 기상곡", "차이콥스키"],
    [/serenade for strings.*tchaikovsky|차이콥스키.*현을 위한 세레나데/i, "현을 위한 세레나데 (차이콥스키)", "차이콥스키"],
    [/rococo variations|로코코 주제에 의한 변주곡/i, "로코코 주제에 의한 변주곡", "차이콥스키"],
    [/eugene onegin|예브게니 오네긴/i, "예브게니 오네긴 (오페라)", "차이콥스키"],
    [/\bnew world\b|신세계/i, "교향곡 9번 (드보르자크)", "드보르자크"],
    [/slavonic dance|슬라브 무곡/i, "슬라브 무곡", "드보르자크"],
    [/american quartet|아메리카 현악|\bop\.?\s*96\b/i, "현악 사중주 12번 (드보르자크)", "드보르자크"],
    [/rusalka|루살카/i, "루살카 (드보르자크)", "드보르자크"],
    [/carnival overture|카니발 서곡/i, "사육제 서곡 (드보르자크)", "드보르자크"],
    [/dumky|둠키/i, "피아노 삼중주 4번 (드보르자크)", "드보르자크"],
    [/\bhumoresque\b|유모레스크/i, "유모레스크 (드보르자크)", "드보르자크"],
    [/\bresurrection\b|부활.*교향곡|교향곡\s*2번.*부활/i, "교향곡 2번 (말러)", "말러"],
    [/\btitan\b.*mahler|거인.*교향곡/i, "교향곡 1번 (말러)", "말러"],
    [/symphony of a thousand|천인 교향곡/i, "교향곡 8번 (말러)", "말러"],
    [/das lied von der erde|대지의 노래/i, "대지의 노래", "말러"],
    [/kindertotenlieder|죽은 아이를 그리는 노래/i, "죽은 아이를 그리는 노래", "말러"],
    [/songs of a wayfarer|방랑하는 젊은이의 노래/i, "방랑하는 젊은이의 노래", "말러"],
    [/\badagietto\b|아다지에토/i, "교향곡 5번 (말러)", "말러"],
    [/romantic symphony.*bruckner|브루크너.*낭만적/i, "교향곡 4번 (브루크너)", "브루크너"],

    // === Berlioz / Paganini / Opera / French / Russian / Nordic / Spanish ===
    [/symphonie fantastique|환상 교향곡/i, "환상 교향곡", "베를리오즈"],
    [/harold in italy|이탈리아의 해롤드/i, "이탈리아의 해롤드", "베를리오즈"],
    [/roman carnival|로마의 사육제/i, "로마의 사육제", "베를리오즈"],
    [/24 caprices|24개의 카프리스|paganini.*caprice/i, "24개의 카프리스", "파가니니"],
    [/freisch[uü]tz|마탄의 사수/i, "마탄의 사수", "베버"],
    [/invitation to the dance|무도에의 권유/i, "무도에의 권유", "베버"],
    [/barber of seville|세비야의 이발사/i, "세비야의 이발사", "로시니"],
    [/william tell|윌리엄 텔/i, "빌헬름 텔 (오페라)", "로시니"],
    [/thieving magpie|도둑까치/i, "도둑까치", "로시니"],
    [/elisir d'amore|사랑의 묘약/i, "사랑의 묘약", "도니체티"],
    [/lucia di lammermoor|람메르무어의 루치아/i, "람메르무어의 루치아", "도니체티"],
    [/\bnorma\b|노르마/i, "노르마 (오페라)", "벨리니"],
    [/la sonnambula|몽유병 여인/i, "몽유병 여인", "벨리니"],
    [/la traviata|라 트라비아타/i, "라 트라비아타", "베르디"],
    [/\brigoletto\b|리골레토/i, "리골레토", "베르디"],
    [/il trovatore|일 트로바토레/i, "일 트로바토레", "베르디"],
    [/\baida\b|아이다/i, "아이다", "베르디"],
    [/\bnabucco\b|나부코/i, "나부코", "베르디"],
    [/\botello\b|오텔로/i, "오텔로 (베르디)", "베르디"],
    [/tristan und isolde|트리스탄과 이졸데/i, "트리스탄과 이졸데", "바그너"],
    [/tannh[aä]user|탄호이저/i, "탄호이저 (오페라)", "바그너"],
    [/lohengrin|로엔그린/i, "로엔그린 (오페라)", "바그너"],
    [/parsifal|파르지팔/i, "파르지팔", "바그너"],
    [/meistersinger|뉘른베르크의 명가수/i, "뉘른베르크의 명가수", "바그너"],
    [/flying dutchman|방황하는 네덜란드인/i, "방황하는 네덜란드인", "바그너"],
    [/ride of the valkyries|발키리의 기행|die walk[uü]re|발퀴레/i, "발퀴레", "바그너"],
    [/\bturandot\b|투란도트/i, "투란도트", "푸치니"],
    [/la boh[eè]me|라 보엠/i, "라 보엠", "푸치니"],
    [/\btosca\b|토스카/i, "토스카", "푸치니"],
    [/madama butterfly|나비부인|나비 부인/i, "나비 부인", "푸치니"],
    [/o mio babbino caro|오 나의 사랑하는 아버지|gianni schicchi/i, "잔니 스키키", "푸치니"],
    [/\bcarmen\b|카르멘/i, "카르멘", "비제"],
    [/l'arl[eé]sienne|아를의 여인/i, "아를의 여인 (비제)", "비제"],
    [/pearl fishers|진주조개잡이/i, "진주조개잡이", "비제"],
    [/\bfausto?\b.*gounod|파우스트.*구노/i, "파우스트 (구노)", "구노"],
    [/can-?can|orpheus in the underworld|천국과 지옥/i, "지옥의 오르페우스", "오펜바흐"],
    [/tales of hoffmann|호프만의 이야기/i, "호프만의 이야기", "오펜바흐"],
    [/la vie parisienne|파리의 생활/i, "파리의 생활", "오펜바흐"],
    [/m[eé]ditation.*tha[iï]s|타이스의 명상곡/i, "타이스 (오페라)", "마스네"],
    [/danse macabre|죽음의 무도.*생상스/i, "죽음의 무도 (생상스)", "생상스"],
    [/carnival of the animals|동물의 사육제/i, "동물의 사육제", "생상스"],
    [/organ symphony|오르간 교향곡/i, "교향곡 3번 (생상스)", "생상스"],
    [/introduction and rondo capriccioso|서주와 론도 카프리치오소/i, "서주와 론도 카프리치오소", "생상스"],
    [/\bhavanaise\b|하바네즈/i, "하바네즈 (생상스)", "생상스"],
    [/samson and delilah|samson et dalila|bacchanale.*saint-sa|삼손과 데릴라/i, "삼손과 데릴라 (오페라)", "생상스"],
    [/\bpavane\b.*faur|포레.*파반느/i, "파반느 (포레)", "포레"],
    [/\bsicilienne\b.*faur|포레.*시실리엔느/i, "시실리엔느 (포레)", "포레"],
    [/panis angelicus|생명의 양식/i, "생명의 양식 (프랑크)", "프랑크"],
    [/\bmoldau\b|vltava|몰다우|나의 조국|m[aá] vlast/i, "나의 조국 (스메타나)", "스메타나"],
    [/bartered bride|팔려간 신부/i, "팔려간 신부", "스메타나"],
    [/peer gynt|페르 귄트/i, "페르 귄트", "그리그"],
    [/holberg suite|홀베르그 모음곡/i, "홀베르그 모음곡", "그리그"],
    [/\bfinlandia\b|핀란디아/i, "핀란디아", "시벨리우스"],
    [/valse triste|슬픈 왈츠/i, "슬픈 왈츠", "시벨리우스"],
    [/swan of tuonela|투오넬라의 백조/i, "투오넬라의 백조", "시벨리우스"],
    [/karelia suite|카렐리아 모음곡/i, "카렐리아 모음곡", "시벨리우스"],
    [/enigma variations|에니그마 변주곡/i, "수수께끼 변주곡", "엘가"],
    [/pomp and circumstance|위풍당당/i, "위풍당당 행진곡", "엘가"],
    [/salut d'amour|사랑의 인사/i, "사랑의 인사", "엘가"],
    [/blue danube|아름답고 푸른 도나우/i, "아름답고 푸른 도나우", "슈트라우스"],
    [/radetzky march|라데츠키/i, "라데츠키 행진곡", "슈트라우스"],
    [/fledermaus|박쥐.*서곡/i, "박쥐 (오페레타)", "슈트라우스"],
    [/emperor waltz|황제 왈츠/i, "황제 왈츠", "슈트라우스"],
    [/voices of spring|봄의 소리/i, "봄의 소리", "슈트라우스"],
    [/also sprach zarathustra|차라투스트라/i, "차라투스트라는 이렇게 말했다 (교향시)", "리하르트 슈트라우스"],
    [/don juan|돈 후안/i, "돈 후안 (교향시)", "리하르트 슈트라우스"],
    [/till eulenspiegel|틸 오일렌슈피겔/i, "틸 오일렌슈피겔의 유쾌한 장난", "리하르트 슈트라우스"],
    [/ein heldenleben|영웅의 생애/i, "영웅의 생애", "리하르트 슈트라우스"],
    [/alpine symphony|알프스 교향곡/i, "알프스 교향곡", "리하르트 슈트라우스"],
    [/four last songs|네 개의 마지막 노래/i, "네 개의 마지막 노래", "리하르트 슈트라우스"],
    [/rosenkavalier|장미의 기사/i, "장미의 기사", "리하르트 슈트라우스"],
    [/pictures at an exhibition|전람회의 그림/i, "전람회의 그림", "무소륵스키"],
    [/night on bald mountain|민둥산의 하룻밤/i, "민둥산의 하룻밤", "무소륵스키"],
    [/scheherazade|세헤라자데|셰에라자데/i, "세헤라자데", "림스키코르사코프"],
    [/flight of the bumblebee|왕벌의 비행/i, "왕벌의 비행", "림스키코르사코프"],
    [/capriccio espagnol|스페인 기상곡/i, "스페인 기상곡", "림스키코르사코프"],
    [/polovtsian dances|폴로베츠인의 춤|prince igor/i, "이고르 공 (오페라)", "보로딘"],
    [/steppes of central asia|중앙아시아의 초원/i, "중앙아시아의 초원에서", "보로딘"],
    [/zigeunerweisen|치고이너바이젠/i, "치고이너바이젠", "사라사테"],
    [/scottish fantasy|스코틀랜드 환상곡/i, "스코틀랜드 환상곡", "브루흐"],
    [/kol nidrei|콜 니드라이/i, "콜 니드라이", "브루흐"],
    [/symphonie espagnole|스페인 교향곡/i, "스페인 교향곡", "랄로"],
    [/concierto de aranjuez|아랑후에즈 협주곡|아란후에스/i, "아랑후에스 협주곡", "로드리고"],
    [/suite espa[nñ]ola|asturias|스페인 모음곡/i, "스페인 모음곡", "알베니스"],
    [/goyescas|고예스카스/i, "고예스카스", "그라나도스"],
    [/recuerdos de la alhambra|알함브라 궁전의 추억/i, "알함브라 궁전의 추억", "타레가"],
    [/gymnop[eé]die|짐노페디/i, "짐노페디", "사티"],
    [/gnossienne|그노시엔느/i, "그노시엔느", "사티"],
    [/cavalleria rusticana|카발레리아 루스티카나/i, "카발레리아 루스티카나", "마스카니"],
    [/pagliacci|팔리아치/i, "팔리아치", "레온카발로"],
    [/dance of the hours|시간의 춤/i, "라 조콘다 (오페라)", "폰키엘리"],

    // === 20th Century & Modern ===
    [/rhapsody on a theme of paganini|파가니니 주제/i, "파가니니 주제에 의한 광시곡", "라흐마니노프"],
    [/\bvocalise\b|보칼리제/i, "보칼리제", "라흐마니노프"],
    [/symphonic dances|교향적 무곡/i, "교향적 무곡 (라흐마니노프)", "라흐마니노프"],
    [/isle of the dead|죽음의 섬/i, "죽음의 섬 (라흐마니노프)", "라흐마니노프"],
    [/\bbolero\b|bol[eé]ro|볼레로/i, "볼레로 (라벨)", "라벨"],
    [/pavane.*dead princess|pavane pour une infante|죽은 왕녀/i, "죽은 왕녀를 위한 파반느", "라벨"],
    [/la valse|라 발스/i, "라 발스", "라벨"],
    [/daphnis et chlo[eé]|다프니스와 클로에/i, "다프니스와 클로에", "라벨"],
    [/gaspard de la nuit|밤의 가스파르/i, "밤의 가스파르", "라벨"],
    [/tombeau de couperin|쿠프랭의 무덤/i, "쿠프랭의 무덤", "라벨"],
    [/mother goose|ma m[eè]re l'oye|어미 거위/i, "어미 거위", "라벨"],
    [/\btzigane\b|치간/i, "치간 (라벨)", "라벨"],
    [/\bla mer\b|교향시\s*바다/i, "바다 (드뷔시)", "드뷔시"],
    [/clair de lune|달빛|suite bergamasque/i, "베르가마스크 모음곡", "드뷔시"],
    [/afternoon of a faun|목신의 오후/i, "목신의 오후에의 전주곡", "드뷔시"],
    [/\barabesque\b.*debussy|드뷔시.*아라베스크/i, "두 개의 아라베스크", "드뷔시"],
    [/children's corner|어린이의 세계/i, "어린이의 세계", "드뷔시"],
    [/la fille aux cheveux de lin|아마빛 머리의 소녀/i, "전주곡 (드뷔시)", "드뷔시"],
    [/poem of ecstasy|법열의 시/i, "법열의 시", "스크랴빈"],
    [/rite of spring|봄의 제전/i, "봄의 제전", "스트라빈스키"],
    [/\bfirebird\b|불새/i, "불새 (발레)", "스트라빈스키"],
    [/petrushka|페트루시카/i, "페트루시카 (발레)", "스트라빈스키"],
    [/romeo and juliet.*prokofiev|로미오와 줄리엣.*프로코피예프/i, "로미오와 줄리엣 (프로코피예프)", "프로코피예프"],
    [/peter and the wolf|피터와 늑대/i, "피터와 늑대", "프로코피예프"],
    [/classical symphony|고전 교향곡/i, "교향곡 1번 (프로코피예프)", "프로코피예프"],
    [/alexander nevsky|알렉산드르 넵스키/i, "알렉산드르 넵스키 (칸타타)", "프로코피예프"],
    [/leningrad symphony|레닌그라드 교향곡/i, "교향곡 7번 (쇼스타코비치)", "쇼스타코비치"],
    [/festive overture|축전 서곡/i, "축전 서곡 (쇼스타코비치)", "쇼스타코비치"],
    [/jazz suite|재즈 모음곡|waltz no\.?\s*2.*shostakovich/i, "재즈 모음곡", "쇼스타코비치"],
    [/concerto for orchestra|관현악을 위한 협주곡/i, "관현악을 위한 협주곡 (버르토크)", "바르톡"],
    [/romanian folk dances|루마니아 민속 무곡/i, "루마니아 민속 무곡", "바르톡"],
    [/the planets|planets:\s*(?:mars|venus|mercury|jupiter|saturn|uranus|neptune)|행성/i, "행성 (모음곡)", "홀스트"],
    [/lark ascending|종달새의 비상/i, "종달새의 비상", "본 윌리엄스"],
    [/greensleeves|그린슬리브스/i, "푸른 소매", "본 윌리엄스"],
    [/rhapsody in blue|랩소디 인 블루/i, "랩소디 인 블루", "거슈윈"],
    [/american in paris|파리의 미국인/i, "파리의 미국인", "거슈윈"],
    [/porgy and bess|포기와 베스/i, "포기와 베스", "거슈윈"],
    [/adagio for strings|현을 위한 아다지오/i, "현을 위한 아다지오", "바버"],
    [/appalachian spring|애팔래치아의 봄/i, "애팔래치아의 봄", "코플런드"],
    [/fanfare for the common man|보통 사람을 위한 팡파르/i, "보통 사람을 위한 팡파르", "코플런드"],
    [/west side story|웨스트 사이드 스토리/i, "웨스트 사이드 스토리", "번스타인"],
    [/candide|캔디드/i, "캔디드 (오페레타)", "번스타인"],
    [/carmina burana|카르미나 부라나/i, "카르미나 부라나", "오르프"],
    [/pines of rome|로마의 소나무/i, "로마의 소나무", "레스피기"],
    [/fountains of rome|로마의 분수/i, "로마의 분수", "레스피기"],
    [/sabre dance|칼의 춤|gayane|가야네/i, "가야네", "하차투리안"],
    [/spartacus|스파르타쿠스/i, "스파르타쿠스 (발레)", "하차투리안"],
    [/\blibertango\b|리베르탱고/i, "리베르탱고", "피아졸라"],
    [/\boblivion\b|오블리비온/i, "오블리비온 (피아졸라)", "피아졸라"],
    [/adi[oó]s nonino|아디오스 노니노/i, "아디오스 노니노", "피아졸라"],
    [/liebesfreud|사랑의 기쁨/i, "사랑의 기쁨", "크라이슬러"],
    [/liebesleid|사랑의 슬픔/i, "사랑의 슬픔", "크라이슬러"],
    [/sch[oö]n rosmarin|아름다운 로즈마린/i, "아름다운 로즈마린", "크라이슬러"],
    [/young person's guide|청소년을 위한 관현악 입문/i, "청소년을 위한 관현악 입문", "브리튼"],
    [/war requiem|전쟁 레퀴엠/i, "전쟁 레퀴엠", "브리튼"],
    [/quartet for the end of time|세상의 종말을 위한 사중주/i, "세상의 종말을 위한 사중주", "메시앙"],
    [/spiegel im spiegel|거울 속의 거울/i, "거울 속의 거울", "아르보 패르트"],
    [/\bfratres\b|프라트레스/i, "프라트레스", "아르보 패르트"],
    [/verkl[aä]rte nacht|정화된 밤/i, "정화된 밤", "쇤베르크"],
    [/pierrot lunaire|달에 홀린 피에로/i, "달에 홀린 피에로", "쇤베르크"],
    [/sorcerer's apprentice|apprenti sorcier|마법사의 제자/i, "마법사의 제자", "뒤카스"],
    [/islamey|이슬라메이/i, "이슬라메이", "발라키레프"],
    [/die tote stadt|죽음의 도시/i, "죽음의 도시", "코른골트"],
    [/\blakm[eé]\b|꽃의 이중창|종의 노래|라크메/i, "라크메", "들리브"],
    [/copp[eé]lia|코펠리아/i, "코펠리아", "들리브"]
];

const WORK_MAP = [
    [/piano concerto|pianoconcert|klavierkonzert|concerto pour piano|concerto per (?:pianoforte|fortepiano)/i, "피아노 협주곡"],
    [/violin concerto|vioolconcert|violinkonzert|concerto pour violon|concerto per violino/i, "바이올린 협주곡"],
    [/cello concerto|celloconcert|cellokonzert|concerto pour violoncelle|concerto per violoncello/i, "첼로 협주곡"],
    [/viola concerto|altvioolconcert|bratschenkonzert/i, "비올라 협주곡"],
    [/clarinet concerto|klarinetconcert|klarinettenkonzert|concerto per clarinetto/i, "클라리넷 협주곡"],
    [/oboe concerto|hoboconcert|oboenkonzert|concerto per oboe/i, "오보에 협주곡"],
    [/bassoon concerto|fagotconcert|fagottkonzert|concerto per fagotto/i, "바순 협주곡"],
    [/horn concerto|hoornconcert|hornkonzert|concerto per corno/i, "호른 협주곡"],
    [/trumpet concerto|trompetconcert|trompetenkonzert|concerto per tromba/i, "트럼펫 협주곡"],
    [/flute concerto|fluitconcert|fl[oö]tenkonzert|concerto per flauto/i, "플루트 협주곡"],
    [/harp concerto|concerto per arpa/i, "하프 협주곡"],
    [/guitar concerto|concerto per chitarra/i, "기타 협주곡"],
    [/lute concerto|concerto per liuto/i, "류트 협주곡"],
    [/organ concerto|orgelkonzert|concerto per organo/i, "오르간 협주곡"],
    [/concerto grosso/i, "합주 협주곡"],
    [/concerto|concert|konzert/i, "협주곡"],
    [/symphony|symphonie|sinfonie|symfonie/i, "교향곡"],
    [/piano sonata|pianosonate|klaviersonate|sonata per pianoforte/i, "피아노 소나타"],
    [/violin sonata|vioolsonate|violinsonate|sonata per violino/i, "바이올린 소나타"],
    [/cello sonata|cellosonate|sonata per violoncello/i, "첼로 소나타"],
    [/flute sonata|fluitsonate|fl[oö]tensonate/i, "플루트 소나타"],
    [/clarinet sonata|klarinetsonate|klarinettensonate/i, "클라리넷 소나타"],
    [/sonata|sonate/i, "소나타"],
    [/string quartet|strijkkwartet|streichquartett|quatuor [àa] cordes|quartetto per archi/i, "현악 사중주"],
    [/string quintet|strijkkwintet|streichquintett/i, "현악 오중주"],
    [/piano quartet|pianokwartet|klavierquartett|quatuor avec piano/i, "피아노 사중주"],
    [/piano quintet|pianokwintet|klavierquintett/i, "피아노 오중주"],
    [/piano trio|pianotrio|klaviertrio/i, "피아노 삼중주"],
    [/cello suite/i, "무반주 첼로 모음곡"],
    [/requiem/i, "레퀴엠"],
    [/nocturne/i, "야상곡"],
    [/ballade/i, "발라드"],
    [/scherzo/i, "스케르초"],
    [/etude|[eé]tude/i, "연습곡"],
    [/prelude|pr[eé]lude/i, "전주곡"],
    [/impromptu/i, "즉흥곡"],
    [/polonaise/i, "폴로네이즈"],
    [/mazurka/i, "마주르카"],
    [/waltz|valse/i, "왈츠"],
    [/serenade/i, "세레나데"],
    [/overture|ouvert[uü]re|ouverture/i, "서곡"],
    [/variations/i, "변주곡"],
    [/fantasi[ae]|fantasy/i, "환상곡"],
    [/rondo/i, "론도"],
    [/mass|missa/i, "미사"],
    [/cantata/i, "칸타타"],
    [/oratorio/i, "오라토리오"],
    [/partita/i, "파르티타"],
    [/toccata/i, "토카타"],
    [/fugue/i, "푸가"],
    [/suite/i, "모음곡"],
    [/rhapsody/i, "광시곡"]
];

const GENERIC_WORK_TYPES = new Set([
    "교향곡", "협주곡", "소나타", "피아노 협주곡", "바이올린 협주곡", "첼로 협주곡",
    "비올라 협주곡", "클라리넷 협주곡", "오보에 협주곡", "바순 협주곡", "호른 협주곡",
    "트럼펫 협주곡", "플루트 협주곡", "하프 협주곡", "기타 협주곡", "류트 협주곡", "오르간 협주곡",
    "합주 협주곡", "피아노 소나타", "바이올린 소나타", "첼로 소나타", "플루트 소나타",
    "클라리넷 소나타", "현악 사중주", "현악 오중주", "피아노 사중주", "피아노 오중주",
    "피아노 삼중주", "야상곡", "연습곡", "전주곡", "즉흥곡", "폴로네이즈", "마주르카",
    "왈츠", "스케르초", "미사", "칸타타", "오라토리오", "변주곡", "환상곡", "론도",
    "파르티타", "토카타", "푸가", "모음곡", "서곡"
]);

const BARE_GENERIC_WORK_TITLES = new Set([
    ...GENERIC_WORK_TYPES,
    "레퀴엠", "발라드", "광시곡", "세레나데", "녹턴", "에튀드", "프렐류드",
    "실내악", "관현악곡", "교향시", "가곡", "오페라", "발레", "아리아", "음악", "클래식 음악"
]);

const MUSIC_KEYWORDS = [
    "교향곡", "협주곡", "소나타", "작곡", "작품", "악장", "오페라", "변주곡",
    "모음곡", "서곡", "야상곡", "연습곡", "전주곡", "레퀴엠", "미사", "수난곡",
    "발레", "실내악", "현악", "피아노", "바이올린", "첼로", "초연", "작품번호",
    "조성", "Op.", "BWV", "K.", "RV", "D.", "Hob.", "HWV"
];

function cleanNoise(raw) {
    return String(raw || "")
        .replace(/\[[^\]]*\]/g, " ")
        .replace(/\((?:official|live|hd|4k|audio|video|remaster|full|complete|concert|mv|hq|lp|cd|stereo|mono)[^)]*\)/gi, " ")
        .replace(/\b(official|video|audio|live|hd|4k|uhd|remastered|remaster|full|complete|concert|mv|hq|stereo|mono|berlin philharmonic|berliner philharmoniker|vienna philharmonic|wiener philharmoniker|deutsche grammophon|warner classics|decca|medici\.tv|hr-sinfonieorchester|karajan|abbado|kleiber|dudamel|rattle|solti|b[oö]hm|argerich|yo-yo ma)\b/gi, " ")
        .replace(/[|·•—–_]+/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function stripOpusTokens(str) {
    return String(str || "").replace(/\bop\.?\s*(?:posth\.?\s*)?\d+[a-z]?(?:[-,\s]*(?:no\.?|nr\.?|#)?\s*\d+)?\b/gi, " ");
}

export function detectComposer(text, { allowWorkInference = true } = {}) {
    const raw = String(text || "");
    if (!raw.trim()) return null;
    const foldedLower = foldAccents(raw).toLowerCase();
    // Avoid false hits like "플레이리스트" -> "리스트", "오펜바흐" -> "바흐"
    const scrubbedKo = raw
        .replace(/(?:플레이|체크|트랙|블랙|화이트|재생|추천|위시|버킷)\s*리스트/g, " ")
        .replace(/오펜바흐/g, " __OFFENBACH__ ");
    const scrubbedEn = foldedLower
        .replace(/\boffenbach\b/g, " __offenbach__ ")
        .replace(/\bplaylist\b/g, " ");

    if (/오펜바흐/.test(raw) || /\boffenbach\b/i.test(foldedLower)) {
        const off = COMPOSER_KO_MAP.find(([, cKo]) => cKo === "오펜바흐");
        if (off) return { en: off[0], ko: off[1], fullKo: off[2] };
    }

    for (const [en, ko, fullKo] of COMPOSER_KO_MAP) {
        if (ko === "오펜바흐") continue;
        const enHit = en && new RegExp(`(?<![a-z])${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "i").test(scrubbedEn);
        const koHit = ko && (scrubbedKo.includes(ko) || (fullKo && scrubbedKo.includes(fullKo)));
        if (enHit || koHit) {
            return { en, ko, fullKo };
        }
    }

    if (allowWorkInference) {
        // Never infer composer from bare "Op. N" numbers — require distinctive work names or unique BWV/K./RV/D. prefixes!
        const withoutOp = stripOpusTokens(raw);
        for (const [re, , ko] of CANONICAL_WORK_MAP) {
            if (re.test(withoutOp)) {
                const match = COMPOSER_KO_MAP.find(([, cKo]) => cKo === ko);
                if (match) return { en: match[0], ko: match[1], fullKo: match[2] };
            }
        }
    }
    return null;
}

export function detectCanonicalWork(text, composer, hasExplicitUnlistedComposer = false) {
    if (hasExplicitUnlistedComposer) return null;
    if (/path[eé]tique|비창/i.test(text)) {
        if (composer?.ko === "베토벤" || /sonata|소나타|op\.?\s*13/i.test(text)) return "피아노 소나타 8번 (베토벤)";
        if (composer?.ko === "차이콥스키" || /symphon|교향곡|op\.?\s*74/i.test(text)) return "교향곡 6번 (차이콥스키)";
    }
    const withoutOp = stripOpusTokens(text);
    for (const [re, wikiTitle, hintKo] of CANONICAL_WORK_MAP) {
        if (!re.test(text)) continue;
        if (composer) {
            if (composer.ko === hintKo) return wikiTitle;
        } else if (re.test(withoutOp)) {
            // Without an identified composer, only accept non-Opus canonical matches
            return wikiTitle;
        }
    }
    return null;
}

function detectWork(text) {
    for (const [re, ko] of WORK_MAP) {
        if (re.test(text) || text.includes(ko)) {
            return ko;
        }
    }
    return null;
}

const ROMAN_TO_NUM = {
    i: "1", ii: "2", iii: "3", iv: "4", v: "5",
    vi: "6", vii: "7", viii: "8", ix: "9", x: "10",
    xi: "11", xii: "12", xiii: "13", xiv: "14", xv: "15"
};

export function detectNumber(text) {
    // Strip movement tail first so "Symphony: II. Andante" doesn't treat movement II as No. 2
    const raw = stripMovementFromWorkTitle(String(text || ""));
    const workEnMatch = raw.match(/\b(?:symphony|symphonie|sinfonie|symfonie|concerto|konzert|concert|sonata|sonate|quartet|kwartet|quartett|quintet|kwintet|quintett|ballade|trio|scherzo|nocturne|etude|[eé]tude|prelude|pr[eé]lude|polonaise|waltz|valse|impromptu|rhapsody|suite)\s+(?:(?:in\s+[a-g][^\d,;:]{0,18}\s+)?(?:no\.?|nr\.?|#)\s*(\d{1,3})|(?:no\.?|nr\.?)\s*([ivx]{1,4})\b|(\d{1,3})\b)/i);
    if (workEnMatch) {
        if (workEnMatch[1]) return workEnMatch[1];
        if (workEnMatch[2] && ROMAN_TO_NUM[workEnMatch[2].toLowerCase()]) return ROMAN_TO_NUM[workEnMatch[2].toLowerCase()];
        if (workEnMatch[3]) return workEnMatch[3];
    }
    // Ordinal before genre: "5th Symphony", "3rd Piano Concerto"
    const ordinalMatch = raw.match(/\b(\d{1,2})(?:st|nd|rd|th)\s+(?:piano\s+|violin\s+|cello\s+|string\s+)?(?:symphony|concerto|sonata|quartet)\b/i);
    if (ordinalMatch) return ordinalMatch[1];

    const workKoMatch = raw.match(/(?:교향곡|협주곡|소나타|사중주|오중주|삼중주|발라드|스케르초|야상곡|녹턴|연습곡|전주곡|폴로네즈|폴로네이즈|왈츠|즉흥곡|광시곡|모음곡)\s*(?:제\s*)?(\d{1,3})\s*번/);
    if (workKoMatch) return workKoMatch[1];

    const stripped = raw.replace(/\bop\.?\s*\d+\s*(?:no\.?|nr\.?|#)\s*\d+/gi, " ");
    const koMatch = stripped.match(/(\d{1,3})\s*번/);
    if (koMatch) return koMatch[1];
    const enMatch = stripped.match(/\b(?:no\.?|nr\.?|#)\s*(\d{1,3})\b/i);
    if (enMatch) return enMatch[1];
    return null;
}

export function detectCatalogue(text) {
    const patterns = [
        /\b(BWV\s*\d+[a-z]?)\b/i,
        /\b(HWV\s*\d+[a-z]?)\b/i,
        /\b(Hob\.?\s*[IVX]+\s*[:/]\s*\d+[a-z]?)\b/i,
        /\b(KV?\.?\s*\d+[a-z]?)\b/i,
        /\b(RV\s*\d+[a-z]?)\b/i,
        /\b(TWV\s*\d+:[A-Za-z]?\d+)\b/i,
        /\b(Sz\.?\s*\d+)\b/i,
        /\b(TrV\s*\d+[a-z]?)\b/i,
        /\b(Wq\.?\s*\d+)\b/i,
        /\b(FP\s*\d+)\b/i,
        /\b(D\.?\s*\d+[a-z]?)\b/i,
        /\b(S\.?\s*\d+[a-z]?)\b/i,
        /\b(L\.?\s*\d+)\b/i,
        /\b(B\.?\s*\d{2,3})\b/,
        /\b(WoO\s*\d+)\b/i,
        /\b(Op\.?\s*(?:posth\.?\s*)?\d+[a-z]?(?:\s*(?:No\.?|nr\.?|#)\s*\d+)?)\b/i
    ];
    for (const re of patterns) {
        const m = String(text || "").match(re);
        if (m) return m[1].replace(/\s+/g, " ").trim();
    }
    return null;
}

const DOT_PLACEHOLDER = "\uE000";

export function splitSummaryAndFull(rawExtract, summaryMax = 185, fullMax = 720) {
    const cleaned = String(rawExtract || "")
        .replace(/={2,}\s*([^=]+?)\s*={2,}/g, "\n")
        .replace(/\.{3}\s*$/g, "")
        .replace(/\n{2,}/g, "\n")
        .replace(/[ \t]+/g, " ")
        .trim();
    if (!cleaned) return { summary: "", fullText: "" };

    // Protect musical abbreviations & single-letter initials from sentence splitting
    const flat = cleaned
        .replace(/\n+/g, " ")
        .replace(/\b(op|no|nr|kv|k|bwv|rv|hwv|hob|sz|twv|trv|wq|fp|woo|posth|st|mr|mrs|dr|prof|jr|sr|ca|cf|approx|trans|arr|ed|vol|etc)\./gi, `$1${DOT_PLACEHOLDER}`)
        .replace(/\b([A-ZÀ-Ý])\./g, `$1${DOT_PLACEHOLDER}`)
        .trim();

    const rawSentences = flat.match(/[^.!?]+(?:다\.|니다\.|[.!?])/g) || [flat];
    const sentences = rawSentences.map((s) => s.replaceAll(DOT_PLACEHOLDER, ".").trim()).filter(Boolean);

    let summary = "";
    for (const s of sentences) {
        const next = (summary + " " + s).trim();
        if (next.length <= summaryMax || !summary) {
            summary = next;
        } else {
            break;
        }
    }
    if (summary.length > summaryMax + 55) {
        summary = summary.slice(0, summaryMax).trim() + "…";
    }

    let fullText = "";
    for (const s of sentences) {
        const next = (fullText + " " + s).trim();
        if (next.length <= fullMax || !fullText) {
            fullText = next;
        } else {
            break;
        }
    }
    if (fullText.length > fullMax + 55) {
        fullText = fullText.slice(0, fullMax).trim() + "…";
    }

    return { summary, fullText };
}

function isComposerBioTitle(title, composer) {
    const t = String(title || "").trim();
    if (!t) return false;
    if (ALL_COMPOSER_BIO_TITLES.has(t)) return true;
    if (!composer) return false;
    if (t === composer.ko || t === composer.fullKo) return true;
    if (!t.includes("(") && !/(교향곡|협주곡|소나타|사중주|오중주|삼중주|변주곡|모음곡|서곡|오페라|야상곡|연습곡|전주곡|즉흥곡|레퀴엠|미사|수난곡|칸타타|오라토리오|환상곡|광시곡|무곡|행진곡|왈츠|아리아)/.test(t)) {
        if (t.includes(composer.ko) && t.split(/\s+/).length <= 3) return true;
    }
    return false;
}

const KO_KEY_MAP = [
    [/(?:올림\s*다|C\s*[♯#])\s*장조/i, "C#:major"],
    [/(?:올림\s*다|C\s*[♯#])\s*단조/i, "C#:minor"],
    [/(?:내림\s*라|D\s*[♭b]|D\s*플랫)\s*장조/i, "Db:major"],
    [/(?:내림\s*마|E\s*[♭b]|E\s*플랫)\s*장조/i, "Eb:major"],
    [/(?:내림\s*마|E\s*[♭b]|E\s*플랫)\s*단조/i, "Eb:minor"],
    [/(?:올림\s*바|F\s*[♯#])\s*장조/i, "F#:major"],
    [/(?:올림\s*바|F\s*[♯#])\s*단조/i, "F#:minor"],
    [/(?:내림\s*사|G\s*[♭b]|G\s*플랫)\s*장조/i, "Gb:major"],
    [/(?:내림\s*가|A\s*[♭b]|A\s*플랫)\s*장조/i, "Ab:major"],
    [/(?:내림\s*나|B\s*[♭b]|B\s*플랫)\s*장조/i, "Bb:major"],
    [/(?:내림\s*나|B\s*[♭b]|B\s*플랫)\s*단조/i, "Bb:minor"],
    [/(?:다|C)\s*장조/i, "C:major"],
    [/(?:다|C)\s*단조/i, "C:minor"],
    [/(?:라|D)\s*장조/i, "D:major"],
    [/(?:라|D)\s*단조/i, "D:minor"],
    [/(?:마|E)\s*장조/i, "E:major"],
    [/(?:마|E)\s*단조/i, "E:minor"],
    [/(?:바|F)\s*장조/i, "F:major"],
    [/(?:바|F)\s*단조/i, "F:minor"],
    [/(?:사|G)\s*장조/i, "G:major"],
    [/(?:사|G)\s*단조/i, "G:minor"],
    [/(?:가|A)\s*장조/i, "A:major"],
    [/(?:가|A)\s*단조/i, "A:minor"],
    [/(?:나|B)\s*장조/i, "B:major"],
    [/(?:나|B)\s*단조/i, "B:minor"]
];

const IT_NOTE_TO_EN = {
    do: "C", re: "D", mi: "E", fa: "F", sol: "G", la: "A", si: "B"
};

export function detectMusicalKey(text) {
    const s = String(text || "");
    if (!s) return null;
    for (const [re, code] of KO_KEY_MAP) {
        if (re.test(s)) return code;
    }
    // English: "G major", "E-flat major", "C-sharp minor"
    const en = s.match(/\b([A-G])(?:-|\s)?(sharp|flat)?\s+(major|minor)\b/i);
    if (en) {
        const acc = en[2] ? (en[2].toLowerCase() === "sharp" ? "#" : "b") : "";
        return `${en[1].toUpperCase()}${acc}:${en[3].toLowerCase()}`;
    }
    // German: "G-Dur", "c-moll", "Es-Dur", "cis-moll", "B-Dur", "h-moll"
    const de = s.match(/(?:^|[\s,(])(Cis|Dis|Fis|Gis|Ais|Des|Es|Ges|As|B|H|[A-G])-(Dur|Moll)\b/i);
    if (de) {
        const rawNote = de[1].toLowerCase();
        const mode = de[2].toLowerCase() === "dur" ? "major" : "minor";
        const map = {
            cis: "C#", dis: "D#", fis: "F#", gis: "G#", ais: "A#",
            des: "Db", es: "Eb", ges: "Gb", as: "Ab", b: "Bb", h: "B",
            c: "C", d: "D", e: "E", f: "F", g: "G", a: "A"
        };
        if (map[rawNote]) return `${map[rawNote]}:${mode}`;
    }
    // Italian: "in Si bemolle maggiore", "in Sol maggiore", "in Do minore"
    const it = s.match(/\bin\s+(do|re|mi|fa|sol|la|si)(?:\s+(diesis|bemolle))?\s+(maggiore|minore)\b/i);
    if (it) {
        const note = IT_NOTE_TO_EN[it[1].toLowerCase()];
        const acc = it[2] ? (it[2].toLowerCase() === "diesis" ? "#" : "b") : "";
        const mode = it[3].toLowerCase() === "maggiore" ? "major" : "minor";
        return `${note}${acc}:${mode}`;
    }
    return null;
}

export function doesWorkMatchIdentifiers(rawArticle, { work, num, catalogue, key } = {}) {
    if (!rawArticle) return false;
    const title = String(rawArticle.title || "").trim();
    const lead = `${title} ${String(rawArticle.extract || "").slice(0, 180)}`;

    // 1) Major genre mismatch guard (e.g. query "서곡" must not accept "교향곡 1번")
    if (work) {
        const majorGenres = ["교향곡", "협주곡", "소나타", "서곡", "사중주", "오페라", "발레"];
        for (const g of majorGenres) {
            if (g !== work && title.includes(g) && !work.includes(g)) {
                return false;
            }
        }
    }

    // 2) Work number conflict guard (e.g. query "교향곡 7번" must not accept "교향곡 4번")
    if (num) {
        const titleNum = title.match(/(\d{1,3})번/);
        if (titleNum && titleNum[1] !== String(num)) {
            return false;
        }
    }

    // 3) Catalogue number conflict guard (Hob. XVI:2 vs Hob. XVI/52; K. 454 vs K. 331; BWV 988 vs BWV 565)
    if (catalogue) {
        const hobMatch = String(catalogue).match(/^Hob\.?\s*([IVX]+)\s*[:/]\s*(\d+[a-z]?)/i);
        if (hobMatch) {
            const wantRom = hobMatch[1].toUpperCase();
            const wantNum = hobMatch[2].toLowerCase();
            const hobRe = /Hob\.?\s*([IVX]+)\s*[:/]\s*(\d+[a-z]?)/gi;
            const found = [];
            let hm;
            while ((hm = hobRe.exec(lead)) !== null) {
                found.push(`${hm[1].toUpperCase()}:${hm[2].toLowerCase()}`);
            }
            if (found.length > 0 && !found.includes(`${wantRom}:${wantNum}`)) {
                return false;
            }
        } else {
            const catMatch = String(catalogue).match(/^(BWV|HWV|RV|KV?|D|Op)\.?[\s:]*(\d{1,4})/i);
            if (catMatch) {
                const prefix = catMatch[1].toUpperCase().replace(/^KV$/, "K");
                const wantNum = catMatch[2];
                const prefixRe = prefix === "K"
                    ? /\bKV?\.?\s*(\d{1,4})\b/gi
                    : new RegExp(`\\b${prefix}\\.?\\s*(\\d{1,4})\\b`, "gi");
                // Check title first; only check lead if no range like "RV 269~297"
                const targetText = prefixRe.test(title) ? title : lead;
                prefixRe.lastIndex = 0;
                const foundNums = [];
                let m;
                while ((m = prefixRe.exec(targetText)) !== null) {
                    foundNums.push(m[1]);
                }
                if (foundNums.length > 0 && !foundNums.includes(wantNum)) {
                    // Allow opus range like "Op. 27" when article covers a collection
                    const hasRange = /[-–~]\s*\d+/.test(targetText);
                    if (!hasRange) return false;
                }
            }
        }
    }

    // 4) Musical key conflict guard (e.g. "Klavierkonzert G-Dur" must not accept "다장조" or "가장조")
    if (key) {
        const candKey = detectMusicalKey(lead);
        if (candKey && candKey !== key) {
            return false;
        }
    }
    return true;
}

export function doesWorkMatchComposer(rawArticle, composer) {
    if (!composer || !rawArticle) return true;
    const title = String(rawArticle.title || "").trim();
    const firstSentence = String(rawArticle.extract || "").split(/(?<=[.!?다])\s+/)[0] || "";
    const candidates = [
        composer.ko,
        composer.fullKo,
        composer.en,
        ...(COMPOSER_KO_ALIASES[composer.ko] || [])
    ].filter(Boolean);

    const matchesTarget = (text) => {
        const tFold = foldAccents(text).toLowerCase();
        for (const c of candidates) {
            if (/[가-힣]/.test(c)) {
                if (text.includes(c)) return true;
                const lastKo = c.split(/\s+/).slice(-1)[0];
                if (lastKo && lastKo.length >= 2 && text.includes(lastKo)) return true;
            } else if (tFold.includes(foldAccents(c).toLowerCase())) {
                return true;
            }
        }
        return false;
    };

    // 1) If article title explicitly names a composer in parentheses, e.g. "(베토벤)", it MUST match our composer!
    const parenMatch = title.match(/\(([^)]+)\)\s*$/);
    if (parenMatch) {
        const paren = parenMatch[1].trim();
        if (matchesTarget(paren)) return true;
        // Reject if parenthetical tag is another known composer (e.g. "(베토벤)" when looking for Haydn)
        for (const [, koName, fullKoName] of COMPOSER_KO_MAP) {
            if (paren === koName || paren === fullKoName || paren.includes(koName)) {
                return false;
            }
        }
    }

    // 2) Only check title + first sentence so incidental mentions (e.g. "하이든의 수하에서 배운 베토벤") never fool us!
    const lead = `${title} ${firstSentence}`;
    return matchesTarget(lead);
}

function scoreWorkResult(item, { composer, work, num, catalogue }) {
    const title = String(item.title || "").trim();
    const snippet = String(item.snippet || "").replace(/<[^>]+>/g, "");
    const combined = `${title} ${snippet}`;
    let score = 0;

    if (/동음이의|목록|분류|음반 목록|작품 목록|디스코그래피/.test(title)) score -= 60;
    if (BARE_GENERIC_WORK_TITLES.has(title) || BARE_INSTRUMENT_TITLES.has(title) || /(?:형식|\(음악\)|\(악곡\))$/.test(title)) score -= 60;
    if (isComposerBioTitle(title, composer)) score -= 55;

    for (const kw of MUSIC_KEYWORDS) {
        if (combined.includes(kw)) score += 2;
    }
    if (composer) {
        const aliases = [composer.ko, ...(COMPOSER_KO_ALIASES[composer.ko] || [])];
        if (aliases.some((a) => title.includes(`(${a})`) || title.includes(a))) score += 16;
        else if (aliases.some((a) => snippet.includes(a))) score += 9;
        else score -= 18;
    }
    if (work) {
        if (title.includes(work)) score += 20;
        else if (snippet.includes(work)) score += 9;
        const majorGenres = ["교향곡", "협주곡", "소나타", "서곡", "사중주", "오페라", "발레"];
        for (const g of majorGenres) {
            if (g !== work && title.includes(g) && !work.includes(g)) {
                score -= 22;
                break;
            }
        }
    }
    if (catalogue) {
        const catNum = (catalogue.match(/\d+/) || [])[0];
        if (catNum && title.includes(catNum)) score += 14;
        if (combined.toLowerCase().includes(catalogue.toLowerCase())) score += 18;
    }
    if (num) {
        if (title.includes(`${num}번`)) score += 18;
        else if (snippet.includes(`${num}번`)) score += 5;
        const otherNum = title.match(/(\d{1,3})번/);
        if (work && otherNum && otherNum[1] !== num) score -= 26;
    }
    return score;
}

const UA = "ClairClassicalPlayer/1.0 (https://clair-classical-player.vercel.app)";

async function wikiSearch(query) {
    const url = `https://ko.wikipedia.org/w/api.php?action=query&list=search&srlimit=6&utf8=1&format=json&srsearch=${encodeURIComponent(query)}`;
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return [];
    const d = await r.json();
    return d?.query?.search || [];
}

async function wikiFullIntro(title) {
    const url = `https://ko.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|info|pageprops&exchars=780&explaintext=1&piprop=thumbnail&pithumbsize=320&inprop=url&ppprop=disambiguation&redirects=1&format=json&titles=${encodeURIComponent(title)}`;
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) return null;
    const d = await r.json();
    const pages = Object.values(d?.query?.pages || {});
    if (!pages.length) return null;
    const p = pages[0];
    if (p.missing !== undefined) return null;
    if (p.pageprops && p.pageprops.disambiguation !== undefined) return null;
    if (!p.extract || p.extract.trim().length < 25) return null;
    return {
        title: p.title,
        extract: p.extract,
        thumbnailUrl: p.thumbnail?.source || "",
        sourceUrl: p.fullurl || `https://ko.wikipedia.org/wiki/${encodeURIComponent((p.title || "").replace(/ /g, "_"))}`
    };
}

const CANONICAL_PERFORMER_WIKI = {
    "조성진": "조성진 (피아니스트)",
    "이차크 펄만": "이츠하크 펄먼",
    "안네조피 무터": "안네 소피 무터",
    "스비아토슬라프 리히터": "스뱌토슬라프 리흐테르",
    "에밀 길렐스": "예밀 길렐스",
    "머리 페라이어": "머리 퍼라이아",
    "다닐 트리포노프": "다니일 트리포노프",
    "다비트 오이스트라흐": "다비드 오이스트라흐",
    "야닌 얀센": "자닌 얀선",
    "파블로 카잘스": "파블로 카살스",
    "로스트로포비치": "므스티슬라프 로스트로포비치",
    "칼 뵘": "카를 뵘",
    "오토 클렘페러": "오토 클렘퍼러",
    "블라디미르 아슈케나지": "블라디미르 아시케나지"
};

const CANONICAL_ORCHESTRA_WIKI = {
    "베를린 필하모닉": "베를린 필하모니 관현악단",
    "빈 필하모닉": "빈 필하모니 관현악단",
    "로열 콘세르트허바우": "콘세르트헤바우 관현악단",
    "런던 심포니": "런던 교향악단",
    "시카고 심포니": "시카고 교향악단",
    "드레스덴 슈타츠카펠레": "드레스덴 국립 관현악단",
    "바이에른 방송교향악단": "바이에른 방송 교향악단",
    "NHK 심포니": "NHK 교향악단",
    "클리블랜드 오케스트라": "클리블랜드 관현악단",
    "보스턴 심포니": "보스턴 교향악단",
    "필라델피아 오케스트라": "필라델피아 관현악단",
    "LA 필하모닉": "로스앤젤레스 필하모닉",
    "샌프란시스코 심포니": "샌프란시스코 교향악단",
    "라이프치히 게반트하우스": "라이프치히 게반트하우스 관현악단",
    "프랑크푸르트 방송교향악단": "프랑크푸르트 방송 교향악단",
    "파리 오케스트라": "파리 관현악단",
    "산타 체칠리아 오케스트라": "산타 체칠리아 국립음악원 관현악단",
    "체코 필하모닉": "체코 필하모니 관현악단",
    "필하모니아 오케스트라": "필하모니아 관현악단",
    "BBC 심포니": "BBC 교향악단",
    "이스라엘 필하모닉": "이스라엘 필하모니 관현악단",
    "KBS 교향악단": "KBS교향악단"
};

// Performers known not to have Korean Wikipedia articles yet — fall through cleanly to EN Wikipedia + Korean auto-translation
const NO_KO_WIKI_PERFORMERS = new Set(["레이 첸", "막심 벤게로프", "루제로 리치", "크로노스 콰르텟"]);

const EXTRA_PERFORMERS = [
    { re: /furtw[aä]ngler|푸르트벵글러/i, wiki: "빌헬름 푸르트벵글러", role: "지휘자" },
    { re: /toscanini|토스카니니/i, wiki: "아르투로 토스카니니", role: "지휘자" },
    { re: /bruno walter|브루노 발터/i, wiki: "브루노 발터", role: "지휘자" },
    { re: /karl b[oö]hm|칼 뵘|카를 뵘/i, wiki: "카를 뵘", role: "지휘자" },
    { re: /georg solti|\bsolti\b|솔티/i, wiki: "게오르그 솔티", role: "지휘자" },
    { re: /gardiner|가디너/i, wiki: "존 엘리엇 가디너", role: "지휘자" },
    { re: /klemperer|클렘페러|클렘퍼러/i, wiki: "오토 클렘퍼러", role: "지휘자" },
    { re: /ormandy|오르만디/i, wiki: "유진 오르만디", role: "지휘자" },
    { re: /zubin mehta|주빈 메타/i, wiki: "주빈 메타", role: "지휘자" },
    { re: /fritz reiner|\breiner\b|프리츠 라이너/i, wiki: "프리츠 라이너", role: "지휘자" },
    { re: /\bszell\b|조지\s*셀/i, wiki: "조지 셀", role: "지휘자" },
    { re: /celibidache|첼리비다케/i, wiki: "세르지우 첼리비다케", role: "지휘자" },
    { re: /antal dor[aá]ti|안탈 도라티/i, wiki: "안탈 도라티", role: "지휘자" },
    { re: /g[uü]nter wand|귄터 반트/i, wiki: "귄터 반트", role: "지휘자" },
    { re: /koussevitzky|쿠세비츠키/i, wiki: "세르게이 쿠세비츠키", role: "지휘자" },
    { re: /christopher hogwood|호그우드/i, wiki: "크리스토퍼 호그우드", role: "지휘자" },
    { re: /harnoncourt|아르농쿠르/i, wiki: "니콜라우스 아르농쿠르", role: "지휘자" },
    { re: /haitink|하이팅크/i, wiki: "베르나르트 하이팅크", role: "지휘자" },
    { re: /seiji ozawa|오자와 세이지/i, wiki: "오자와 세이지", role: "지휘자" },
    { re: /lorin maazel|로린 마젤/i, wiki: "로린 마젤", role: "지휘자" },
    { re: /mariss jansons|마리스 얀손스/i, wiki: "마리스 얀손스", role: "지휘자" },
    { re: /paavo j[aä]rvi|파보 예르비/i, wiki: "파보 예르비", role: "지휘자" },
    { re: /yannick n[eé]zet-s[eé]guin|네제세갱/i, wiki: "야닉 네제세갱", role: "지휘자" },
    { re: /antonio pappano|안토니오 파파노/i, wiki: "안토니오 파파노", role: "지휘자" },
    { re: /maria callas|마리아 칼라스/i, wiki: "마리아 칼라스", role: "연주자" },
    { re: /menuhin|메뉴인/i, wiki: "예후디 메뉴인", role: "연주자" },
    { re: /jordi savall|조르디 사발/i, wiki: "조르디 사발", role: "연주자" },
    { re: /kempff|빌헬름 켐프/i, wiki: "빌헬름 켐프", role: "연주자" },
    { re: /brendel|브렌델/i, wiki: "알프레트 브렌델", role: "연주자" },
    { re: /ashkenazy|아슈케나지|아시케나지/i, wiki: "블라디미르 아시케나지", role: "연주자" },
    { re: /kissin|키신/i, wiki: "예브게니 키신", role: "연주자" },
    { re: /kremer|기돈 크레머/i, wiki: "기돈 크레머", role: "연주자" },
    { re: /tebaldi|테발디/i, wiki: "레나타 테발디", role: "연주자" },
    { re: /fischer-dieskau|피셔-디스카우|피셔디스카우/i, wiki: "디트리히 피셔디스카우", role: "연주자" },
    { re: /jacqueline du pr[eé]|재클린 뒤 프레|뒤 프레/i, wiki: "재클린 뒤 프레", role: "연주자" },
    { re: /pavarotti|파바로티/i, wiki: "루치아노 파바로티", role: "연주자" },
    { re: /pl[aá]cido domingo|플라시도 도밍고/i, wiki: "플라시도 도밍고", role: "연주자" },
    { re: /maurizio pollini|폴리니/i, wiki: "마우리치오 폴리니", role: "연주자" },
    { re: /michelangeli|미켈란젤리/i, wiki: "아르투로 베네데티 미켈란젤리", role: "연주자" },
    { re: /andr[aá]s schiff|안드라스 쉬프/i, wiki: "안드라스 쉬프", role: "연주자" },
    { re: /mitsuko uchida|미츠코 우치다|우치다 미쓰코/i, wiki: "우치다 미쓰코", role: "연주자" },
    { re: /grigory sokolov|소콜로프/i, wiki: "그리고리 소콜로프", role: "연주자" },
    { re: /mischa maisky|미샤 마이스키/i, wiki: "미샤 마이스키", role: "연주자" },
    { re: /sunwook kim|김선욱/i, wiki: "김선욱", role: "연주자" },
    { re: /dong-hyek lim|임동혁/i, wiki: "임동혁", role: "연주자" },
    { re: /kun-woo paik|백건우/i, wiki: "백건우", role: "연주자" },
    { re: /inmo yang|양인모/i, wiki: "양인모", role: "연주자" },
    { re: /han-na chang|장한나/i, wiki: "장한나", role: "연주자" }
];

const EXTRA_ORCHESTRAS = [
    { re: /berliner philharmoniker|berlin philharmonic|베를린 필|\bBPO\b/i, wiki: "베를린 필하모니 관현악단" },
    { re: /wiener philharmoniker|vienna philharmonic|빈 필|\bVPO\b/i, wiki: "빈 필하모니 관현악단" },
    { re: /wiener symphoniker|vienna symphony|빈 교향악단/i, wiki: "빈 교향악단" },
    { re: /concertgebouw|콘세르트허바우|콘세르트헤바우|\bRCO\b/i, wiki: "콘세르트헤바우 관현악단" },
    { re: /london symphony|\bLSO\b|런던 심포니|런던 교향악단/i, wiki: "런던 교향악단" },
    { re: /london philharmonic|\bLPO\b|런던 필하모닉/i, wiki: "런던 필하모닉 오케스트라" },
    { re: /chicago symphony|\bCSO\b|시카고 심포니|시카고 교향악단/i, wiki: "시카고 교향악단" },
    { re: /new york philharmonic|뉴욕 필/i, wiki: "뉴욕 필하모닉" },
    { re: /staatskapelle dresden|드레스덴 슈타츠카펠레|드레스덴 국립/i, wiki: "드레스덴 국립 관현악단" },
    { re: /staatskapelle berlin|베를린 슈타츠카펠레/i, wiki: "베를린 국립 관현악단" },
    { re: /bavarian radio|\bBRSO\b|symphonieorchester des bayerischen rundfunks|바이에른 방송/i, wiki: "바이에른 방송 교향악단" },
    { re: /hr-sinfonieorchester|frankfurt radio|프랑크푸르트 방송/i, wiki: "프랑크푸르트 방송 교향악단" },
    { re: /m[uü]nchner philharmoniker|munich philharmonic|뮌헨 필/i, wiki: "뮌헨 필하모니 관현악단" },
    { re: /royal philharmonic orchestra|로열 필/i, wiki: "로열 필하모니 관현악단" },
    { re: /boston symphony|보스턴 심포니|보스턴 교향악단/i, wiki: "보스턴 교향악단" },
    { re: /philadelphia orchestra|필라델피아 오케스트라|필라델피아 관현악단/i, wiki: "필라델피아 관현악단" },
    { re: /cleveland orchestra|클리블랜드 오케스트라|클리블랜드 관현악단|조지 셀 · 클리블랜드/i, wiki: "클리블랜드 관현악단" },
    { re: /los angeles philharmonic|\bla phil\b|la 필|로스앤젤레스 필/i, wiki: "로스앤젤레스 필하모닉" },
    { re: /san francisco symphony|샌프란시스코 심포니|샌프란시스코 교향악단/i, wiki: "샌프란시스코 교향악단" },
    { re: /gewandhaus|게반트하우스/i, wiki: "라이프치히 게반트하우스 관현악단" },
    { re: /orchestre de paris|파리 오케스트라|파리 관현악단/i, wiki: "파리 관현악단" },
    { re: /orchestre national de france|프랑스 국립 관현악단/i, wiki: "프랑스 국립 관현악단" },
    { re: /santa cecilia|산타 체칠리아/i, wiki: "산타 체칠리아 국립음악원 관현악단" },
    { re: /czech philharmonic|[čc]esk[aá] filharmonie|체코 필/i, wiki: "체코 필하모니 관현악단" },
    { re: /czech national symphony/i, wiki: "체코 국립 교향악단" },
    { re: /philharmonia orchestra|필하모니아 오케스트라|필하모니아 관현악단/i, wiki: "필하모니아 관현악단" },
    { re: /bbc symphony|bbc 심포니|bbc 교향악단/i, wiki: "BBC 교향악단" },
    { re: /israel philharmonic|이스라엘 필/i, wiki: "이스라엘 필하모니 관현악단" },
    { re: /seoul philharmonic|서울시향|서울시립교향악단/i, wiki: "서울시립교향악단" },
    { re: /kbs symphony|kbs 교향악단|kbs교향악단/i, wiki: "KBS교향악단" },
    { re: /korean national symphony|코리안심포니|국립심포니/i, wiki: "국립심포니오케스트라" },
    { re: /nhk symphony|nhk 심포니|nhk 교향악단/i, wiki: "NHK 교향악단" },
    { re: /nbc symphony|nbc 교향악단|토스카니니 · nbc/i, wiki: "NBC 교향악단" },
];

const BARE_INSTRUMENT_TITLES = new Set([
    "피아노", "바이올린", "첼로", "비올라", "콘트라베이스", "플루트", "클라리넷",
    "오보에", "바순", "호른", "트럼펫", "트롬본", "튜바", "하프", "오르간", "기타",
    "하프시코드", "포르테피아노", "팀파니", "오케스트라", "관현악단", "교향악단"
]);

export function isValidMusicWikiExtract(raw, kind) {
    if (!raw || !raw.extract) return false;
    const title = String(raw.title || "").trim();
    const extract = String(raw.extract || "");
    if (/동음이의/.test(title) || /가리킨다|가리킬 수 있다|다음과 같은 뜻/.test(extract)) {
        return false;
    }
    if (kind === "work") {
        if (BARE_INSTRUMENT_TITLES.has(title) || BARE_GENERIC_WORK_TITLES.has(title) || /(?:형식|\(음악\)|\(악곡\)|\(영화\)|\(드라마\)|\(소설\)|\(만화\)|\(게임\))$/.test(title)) {
            return false;
        }
        if (!/(작곡|교향곡|협주곡|소나타|오페라|오페레타|발레|모음곡|변주곡|서곡|악장|실내악|현악|피아노|바이올린|첼로|관현악|합창|칸타타|오라토리오|미사|레퀴엠|수난곡|가곡|아리아|야상곡|녹턴|연습곡|전주곡|왈츠|행진곡|광시곡|환상곡|무곡|세레나데|작품번호|초연|음악|연주|기악|성악|탱고|재즈)/.test(`${title} ${extract}`)) {
            return false;
        }
        return true;
    }
    if (kind === "composer") {
        const hasMusicBio = /(작곡가|음악가|피아니스트|바이올리니스트|첼리스트|지휘자|오르가니스트|성악가|교향곡|협주곡|소나타|오페라|실내악|관현악|클래식|바로크|낭만주의|음악|재즈|비브라폰)/.test(`${title} ${extract}`);
        if (!hasMusicBio) return false;
        return true;
    }
    if (kind === "orchestra") {
        if (/(작품상|시상식|영화|배우|아카데미상|대학교|학교)/.test(title)) return false;
        return /(관현악단|교향악단|오케스트라|필하모닉|필하모니|슈타츠카펠레|앙상블|합주단|사중주단|삼중주단|합창단|카펠레|고음악|바로크 음악)/.test(`${title} ${extract}`);
    }
    if (kind === "performer" || kind === "soloist" || kind === "conductor") {
        if (/(작품상|시상식|영화|드라마|소설|만화)/.test(title)) return false;
        const hasPerformerBio = /(피아니스트|바이올리니스트|첼리스트|비올리스트|플루티스트|클라리네티스트|오보이스트|지휘자|성악가|소프라노|메조소프라노|카운터테너|테너|바리톤|베이스|음악가|연주자|기타리스트|오르가니스트|하프시코디스트|하피스트|클래식|실내악|관현악|교향악단)/.test(`${title} ${extract}`);
        if (!hasPerformerBio) return false;
        return true;
    }
    return true;
}

export function detectPerformer(text, rolePreference = "any") {
    const raw = String(text || "");
    if (!raw.trim()) return null;
    const folded = foldAccents(raw);

    const catalogPool = rolePreference === "soloist"
        ? soloists
        : rolePreference === "conductor"
            ? conductors
            : [...soloists, ...conductors];

    for (const p of catalogPool) {
        const ko = p.nameKo || "";
        const en = foldAccents(p.nameEn || "").toLowerCase();
        const qt = foldAccents(p.queryTerm || "").toLowerCase();
        const lastEn = qt.split(/\s+/).slice(-1)[0];
        const hitKo = ko && raw.includes(ko);
        const hitFull = en && new RegExp(`(?<![a-z])${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "i").test(folded);
        const hitQt = qt && new RegExp(`(?<![a-z])${qt.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "i").test(folded);
        const hitLast = lastEn && lastEn.length >= 6 && new RegExp(`(?<![a-z])${lastEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`, "i").test(folded);
        if (hitKo || hitFull || hitQt || hitLast) {
            if (NO_KO_WIKI_PERFORMERS.has(ko)) continue;
            const role = rolePreference === "conductor"
                ? "지휘자"
                : rolePreference === "soloist"
                    ? "연주자"
                    : (p.category === "CONDUCTOR" ? "지휘자" : "연주자");
            return {
                wiki: CANONICAL_PERFORMER_WIKI[ko] || ko,
                label: ko,
                role
            };
        }
    }

    for (const p of EXTRA_PERFORMERS) {
        if (rolePreference === "conductor" && p.role !== "지휘자") continue;
        if (rolePreference === "soloist" && p.role === "지휘자") continue;
        if (p.re.test(raw) || p.re.test(folded)) {
            return {
                wiki: p.wiki,
                label: p.wiki,
                role: rolePreference === "conductor" ? "지휘자" : (p.role === "지휘자" ? "지휘자" : "연주자")
            };
        }
    }
    return null;
}

export function detectOrchestra(text) {
    const raw = String(text || "");
    if (!raw.trim()) return null;
    const folded = foldAccents(raw);
    for (const o of EXTRA_ORCHESTRAS) {
        if (o.re.test(raw) || o.re.test(folded)) {
            return { wiki: o.wiki, label: o.wiki };
        }
    }
    const lower = folded.toLowerCase();
    for (const o of orchestras) {
        if ((o.nameKo && raw.includes(o.nameKo)) || (o.queryTerm && lower.includes(foldAccents(o.queryTerm).toLowerCase()))) {
            return { wiki: CANONICAL_ORCHESTRA_WIKI[o.nameKo] || o.nameKo, label: o.nameKo };
        }
    }
    return null;
}

function isPlaceholderOrNonComposerCreator(raw) {
    const s = String(raw || "").trim();
    if (!s) return true;
    if (/^(?:archive\s*classic|classic\s*archive|internet\s*archive|musopen.*|various\s*artists?|unknown|public\s*domain|uso\s*live.*|dso\s*live.*)$/i.test(s)) {
        return true;
    }
    if (detectOrchestra(s) && !detectComposer(s, { allowWorkInference: false })) {
        return true;
    }
    if (detectPerformer(s) && !detectComposer(s, { allowWorkInference: false })) {
        return true;
    }
    return false;
}

function formatWikiSection(raw, kind, roleLabel = "") {
    if (!raw || !raw.extract) return null;
    const { summary, fullText } = splitSummaryAndFull(raw.extract, 185, 720);
    if (!summary) return null;
    return {
        kind,
        role: roleLabel || undefined,
        title: raw.title,
        summary,
        fullText: fullText.length > summary.length + 20 ? fullText : "",
        thumbnailUrl: raw.thumbnailUrl || "",
        sourceName: raw.sourceName || "한국어 위키백과",
        sourceUrl: raw.sourceUrl || ""
    };
}

function extractCleanPerformerCandidate(rawPerformer) {
    const first = String(rawPerformer || "")
        .split(/\s*[,;/·|]\s*|\s+[-–]\s+/)[0]
        .replace(/\([^)]*\)/g, "")
        .replace(/\b(?:지휘|협연|피아노|바이올린|첼로|소프라노|테너|바리톤)\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
    if (!first || first.length < 2 || first.length > 44) return "";
    if (/(orchestra|symphony|philharmonic|quartet|quintet|ensemble|choir|chorus|studio|records|classics|official|channel|live|concert|medici|warner|decca|grammophon|archive|musopen|various)/i.test(first)) {
        return "";
    }
    if (/[가-힣]/.test(first)) {
        return first.split(/\s+/).length <= 3 ? first : "";
    }
    const words = first.split(/\s+/);
    if (words.length < 2 || words.length > 4) return "";
    return first;
}

function extractCleanOrchestraCandidate(rawChannel) {
    const segments = String(rawChannel || "")
        .split(/\s*[,;/·|]\s*|\s+[–—-]\s+/)
        .map((s) => s.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim())
        .filter(Boolean);

    for (const seg of segments) {
        if (seg.length < 5 || seg.length > 74) continue;
        if (/(orchestra|symphony|philharmonic|philharmoniker|symphoniker|quartet|quintet|trio|ensemble|consort|staatskapelle|concertgebouw|orchester|orchestre|academy of|accademia|kammerphilharmonie|kammerorchester|sinfonieorchester|symphonieorchester|barockorchester|sinfonietta|sinfonia|camerata|capella|cappella|collegium|tonhalle|filarmonica|filharmonia|choir|chorus|virtuosi|solisti|soloists|solisten|tafelmusik|concentus|giardino|florissants)/i.test(seg)) {
            return seg;
        }
    }
    return "";
}

async function fetchPerformerWiki(detected, rawPerformer = "", defaultRole = "연주자", sectionKind = "performer") {
    let res = null;
    const role = detected?.role || defaultRole;
    if (detected) {
        res = await wikiFullIntro(detected.wiki);
        if (res && !isValidMusicWikiExtract(res, sectionKind)) res = null;
        if (!res) {
            const hits = await wikiSearch(`${detected.wiki} ${role}`);
            for (const h of hits.slice(0, 3)) {
                const candidate = await wikiFullIntro(h.title);
                if (isValidMusicWikiExtract(candidate, sectionKind) && h.title.includes(detected.label.split(" ").slice(-1)[0])) {
                    res = candidate;
                    break;
                }
            }
        }
    }
    if (!res) {
        const candidateName = extractCleanPerformerCandidate(rawPerformer);
        if (candidateName) {
            if (/[가-힣]/.test(candidateName)) {
                const directKo = await wikiFullIntro(candidateName);
                if (directKo && isValidMusicWikiExtract(directKo, sectionKind)) {
                    res = directKo;
                }
            }
            if (!res) {
                const enRes = await resolveEntityViaEnglishWiki(candidateName, "performer");
                if (enRes.koTitle) {
                    const koRaw = await wikiFullIntro(enRes.koTitle);
                    if (koRaw && isValidMusicWikiExtract(koRaw, sectionKind)) res = koRaw;
                } else if (enRes.enFallback) {
                    const tr = await translateEnToKo(enRes.enFallback.extract);
                    res = {
                        ...enRes.enFallback,
                        extract: tr.text,
                        sourceName: tr.translated ? "영어 위키백과 · 자동번역" : "영어 위키백과"
                    };
                } else {
                    const euRes = await resolveEntityViaEuropeanWiki(candidateName, "performer");
                    if (euRes.koTitle) {
                        const koRaw = await wikiFullIntro(euRes.koTitle);
                        if (koRaw && isValidMusicWikiExtract(koRaw, sectionKind)) res = koRaw;
                    } else if (euRes.euFallback) {
                        const tr = await translateToKo(euRes.euFallback.extract, euRes.euFallback.lang);
                        res = {
                            ...euRes.euFallback,
                            extract: tr.text,
                            sourceName: tr.translated ? `${euRes.euFallback.sourceName} · 자동번역` : euRes.euFallback.sourceName
                        };
                    }
                }
            }
        }
    }
    return formatWikiSection(res, sectionKind, role);
}

async function fetchOrchestraWiki(detected, rawChannel = "") {
    let res = null;
    if (detected) {
        res = await wikiFullIntro(detected.wiki);
        if (res && !isValidMusicWikiExtract(res, "orchestra")) res = null;
        if (!res) {
            const hits = await wikiSearch(detected.wiki);
            for (const h of hits.slice(0, 3)) {
                if (/(교향악단|관현악단|필하모닉|필하모니|슈타츠카펠레|앙상블|합주단|사중주단|오케스트라)/.test(h.title)) {
                    const candidate = await wikiFullIntro(h.title);
                    if (isValidMusicWikiExtract(candidate, "orchestra")) {
                        res = candidate;
                        break;
                    }
                }
            }
        }
    }
    if (!res) {
        const orchName = extractCleanOrchestraCandidate(rawChannel);
        if (orchName) {
            const enRes = await resolveEntityViaEnglishWiki(orchName, "orchestra");
            if (enRes.koTitle) {
                const koRaw = await wikiFullIntro(enRes.koTitle);
                if (koRaw && isValidMusicWikiExtract(koRaw, "orchestra")) res = koRaw;
            } else if (enRes.enFallback) {
                const tr = await translateEnToKo(enRes.enFallback.extract);
                res = {
                    ...enRes.enFallback,
                    extract: tr.text,
                    sourceName: tr.translated ? "영어 위키백과 · 자동번역" : "영어 위키백과"
                };
            } else {
                const euRes = await resolveEntityViaEuropeanWiki(orchName, "orchestra");
                if (euRes.koTitle) {
                    const koRaw = await wikiFullIntro(euRes.koTitle);
                    if (koRaw && isValidMusicWikiExtract(koRaw, "orchestra")) res = koRaw;
                } else if (euRes.euFallback) {
                    const tr = await translateToKo(euRes.euFallback.extract, euRes.euFallback.lang);
                    res = {
                        ...euRes.euFallback,
                        extract: tr.text,
                        sourceName: tr.translated ? `${euRes.euFallback.sourceName} · 자동번역` : euRes.euFallback.sourceName
                    };
                }
            }
        }
    }
    return formatWikiSection(res, "orchestra", "오케스트라");
}

export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method === "OPTIONS") return res.status(204).end();

    // 하이브리드 클래식 용어 사전 모드: GET /api/wiki?mode=glossary&term=...
    if (String(req.query?.mode || "") === "glossary") {
        const term = String(req.query?.term || "").trim().slice(0, 48);
        if (!term) {
            return res.status(400).json({ found: false, error: "용어를 입력해 주세요." });
        }
        try {
            let entry = await wikiFullIntro(term);
            if (!entry) {
                const hits = await wikiSearch(`${term} 음악`);
                if (hits.length > 0) {
                    entry = await wikiFullIntro(hits[0].title);
                }
            }
            if (!entry || !entry.extract) {
                return res.status(200).json({ found: false, term });
            }
            const { summary } = splitSummaryAndFull(entry.extract, 190, 420);
            res.setHeader("Cache-Control", "s-maxage=604800, stale-while-revalidate=86400");
            return res.status(200).json({
                found: true,
                term,
                title: entry.title,
                summary,
                sourceUrl: entry.sourceUrl || ""
            });
        } catch (err) {
            return res.status(502).json({ found: false, error: err?.message || "위키백과 조회 실패" });
        }
    }

    const rawQ = String(req.query?.q || "").trim();
    const rawComposerInput = cleanComposerYears(String(req.query?.composer || "").trim());
    const rawComposer = isPlaceholderOrNonComposerCreator(rawComposerInput) ? "" : rawComposerInput;
    const rawWork = String(req.query?.work || "").trim();
    let rawSoloist = String(req.query?.soloist || "").trim();
    let rawConductor = String(req.query?.conductor || "").trim();
    const rawPerformer = String(req.query?.performer || "").trim();
    let rawChannel = String(req.query?.channel || "").trim();

    // Fallback credit extraction for cached/saved YouTube/Archive tracks that didn't pass separate soloist/conductor
    if (!rawSoloist && !rawConductor && (rawQ || rawPerformer)) {
        const fallbackCredits = extractYouTubeCredits(rawQ, `${rawChannel} ${rawPerformer}`.trim(), "");
        if (fallbackCredits.soloist) rawSoloist = fallbackCredits.soloist;
        if (fallbackCredits.conductor) rawConductor = fallbackCredits.conductor;
        if (!rawChannel && fallbackCredits.orchestra) rawChannel = fallbackCredits.orchestra;
    }
    // If legacy `performer` param was passed without soloist/conductor split, classify it according to detected role
    if (rawPerformer && !rawSoloist && !rawConductor) {
        const pHit = detectPerformer(rawPerformer);
        if (pHit?.role === "지휘자") rawConductor = rawPerformer;
        else rawSoloist = rawPerformer;
    }

    const combinedRaw = [rawComposer, rawWork, rawQ].filter(Boolean).join(" ").trim();
    const entityText = [rawSoloist, rawConductor, rawPerformer, rawChannel, rawComposerInput, rawWork, rawQ].filter(Boolean).join(" ").trim();

    if (!combinedRaw && !entityText) {
        return res.status(400).json({ found: false, error: "Missing query" });
    }

    const cleaned = cleanNoise(combinedRaw);
    const workSourceText = stripMovementFromWorkTitle(`${rawWork} ${cleaned}`.trim());

    // Respect explicit unlisted composers (e.g. Carulli, Farrenc, van Maldere) without hallucinating a catalog composer
    const explicitCatalogComposer = rawComposer ? detectComposer(rawComposer, { allowWorkInference: false }) : null;
    const hasExplicitUnlistedComposer = Boolean(rawComposer && !explicitCatalogComposer);
    const composer = explicitCatalogComposer || (hasExplicitUnlistedComposer ? null : detectComposer(combinedRaw, { allowWorkInference: true }));

    const canonicalTitle = detectCanonicalWork(combinedRaw, composer, hasExplicitUnlistedComposer);
    const work = detectWork(workSourceText);
    const num = detectNumber(`${rawWork} ${rawQ}`);
    const catalogue = detectCatalogue(`${rawWork} ${rawQ}`);
    const workKey = detectMusicalKey(`${rawWork} ${rawQ}`);

    const soloistHit = rawSoloist
        ? detectPerformer(rawSoloist, "soloist")
        : detectPerformer(`${rawPerformer} ${rawQ}`, "soloist");
    const conductorHit = rawConductor
        ? detectPerformer(rawConductor, "conductor")
        : detectPerformer(`${rawPerformer} ${rawQ}`, "conductor");
    // Ensure composer of the piece is not mistakenly matched as soloist/conductor from rawQ unless explicitly passed
    const safeSoloistHit = (!rawSoloist && composer && soloistHit && soloistHit.label === composer.ko) ? null : soloistHit;
    const safeConductorHit = (!rawConductor && composer && conductorHit && conductorHit.label === composer.ko) ? null : conductorHit;
    const orchestraHit = detectOrchestra(rawChannel) || detectOrchestra(`${rawComposerInput} ${rawPerformer} ${rawQ}`);

    try {
        const fetchPrimary = async () => {
            let best = null;
            let kind = "work";

            if (canonicalTitle) {
                best = await wikiFullIntro(canonicalTitle);
                if (best && !isValidMusicWikiExtract(best, "work")) best = null;
                if (best) kind = "work";
            }

            if (!best && work && composer && !hasExplicitUnlistedComposer) {
                best = num
                    ? await wikiFullIntro(`${work} ${num}번 (${composer.ko})`)
                    : await wikiFullIntro(`${work} (${composer.ko})`);
                if (best && (!isValidMusicWikiExtract(best, "work") || !doesWorkMatchComposer(best, composer) || !doesWorkMatchIdentifiers(best, { work, num, catalogue, key: workKey }))) {
                    best = null;
                }
                if (best) kind = "work";
            }

            if (!best && !hasExplicitUnlistedComposer) {
                const workQueries = [];
                if (canonicalTitle && composer) workQueries.push(`${canonicalTitle.replace(/\([^)]*\)/g, "").trim()} ${composer.ko}`);
                if (catalogue && composer) workQueries.push(`${composer.ko} ${catalogue}`);
                if (work && composer) workQueries.push(`${composer.ko} ${work}${num ? ` ${num}번` : ""}`);
                if (!work && !catalogue && composer && cleaned.length >= 3) {
                    workQueries.push(`${composer.ko} ${cleaned.slice(0, 45)}`);
                }
                if (!composer && work && !GENERIC_WORK_TYPES.has(work)) {
                    workQueries.push(`${work}${num ? ` ${num}번` : ""}`);
                }

                for (const q of workQueries.slice(0, 3)) {
                    const hits = await wikiSearch(q);
                    if (!hits.length) continue;
                    const ranked = hits
                        .map((h) => ({ h, s: scoreWorkResult(h, { composer, work, num, catalogue }) }))
                        .sort((a, b) => b.s - a.s);
                    for (const entry of ranked.slice(0, 2)) {
                        if (entry.s < 18) break;
                        const candidate = await wikiFullIntro(entry.h.title);
                        if (
                            candidate &&
                            isValidMusicWikiExtract(candidate, "work") &&
                            !isComposerBioTitle(candidate.title, composer) &&
                            doesWorkMatchComposer(candidate, composer) &&
                            doesWorkMatchIdentifiers(candidate, { work, num, catalogue, key: workKey })
                        ) {
                            best = candidate;
                            kind = "work";
                            break;
                        }
                    }
                    if (best) break;
                }
            }

            // 작곡가 없이 "Klavierkonzert G-Dur" 같은 일반 장르명만 있는 경우 다른 작곡가 작품 오매칭 방지
            const isBareGenericWithoutComposer = !composer && !rawComposer && (!work || GENERIC_WORK_TYPES.has(work)) && !catalogue;
            const effectiveComposer = composer || (rawComposer ? { ko: rawComposer, fullKo: rawComposer, en: rawComposer } : null);

            // 1차 구조화 검증: Wikidata 작곡가 QID(P86) 고정 검색 → 공식 위키백과 sitelinks(ko/en/de/fr/it) 직행!
            let wdPinnedCard = null;
            if (!best && !isBareGenericWithoutComposer && (rawComposer || composer?.en) && (rawWork || rawQ || catalogue)) {
                const wdPinned = await resolveWorkViaWikidataQid({
                    composer: rawComposer || composer?.en || "",
                    work: rawWork || rawQ,
                    catalogue: catalogue || ""
                });
                if (wdPinned) {
                    wdPinnedCard = wdPinned.card || null;
                    const sl = wdPinned.sitelinks || {};
                    if (sl.ko) {
                        const koDirect = await wikiFullIntro(sl.ko);
                        if (koDirect && isValidMusicWikiExtract(koDirect, "work")) {
                            best = koDirect;
                            kind = "work";
                        }
                    }
                    if (!best && sl.en) {
                        const enDirect = await enWikiFullIntro(sl.en);
                        if (enDirect) {
                            const tr = await translateToKo(enDirect.extract, "en");
                            best = {
                                ...enDirect,
                                extract: tr.text,
                                sourceName: tr.translated ? "영어 위키백과 · 자동번역" : "영어 위키백과"
                            };
                            kind = "work";
                        }
                    }
                    if (!best) {
                        for (const lang of ["de", "fr", "it"]) {
                            if (!sl[lang]) continue;
                            const euDirect = await langWikiFullIntro(lang, sl[lang]);
                            if (euDirect) {
                                const tr = await translateToKo(euDirect.extract, lang);
                                best = {
                                    ...euDirect,
                                    extract: tr.text,
                                    sourceName: tr.translated ? `${euDirect.sourceName} · 자동번역` : euDirect.sourceName
                                };
                                kind = "work";
                                break;
                            }
                        }
                    }
                }
            }

            // 한국어 위키백과 및 Wikidata sitelinks 미매칭 시 영어 위키백과 → langlinks(ko) 교차 연결 (또는 한국어 자동번역 폴백)
            let enFallback = null;
            if (!best && !isBareGenericWithoutComposer) {
                const enRes = await resolveViaEnglishWiki({
                    rawComposer: rawComposer || composer?.en || "",
                    rawWork: rawWork || rawQ,
                    rawQuery: rawQ
                });
                if (enRes.koTitle) {
                    const koFromEn = await wikiFullIntro(enRes.koTitle);
                    if (koFromEn && isValidMusicWikiExtract(koFromEn, enRes.kind)) {
                        const workOk = enRes.kind !== "work" || (
                            (!effectiveComposer || doesWorkMatchComposer(koFromEn, effectiveComposer)) &&
                            doesWorkMatchIdentifiers(koFromEn, { work, num, catalogue, key: workKey })
                        );
                        if (workOk) {
                            best = koFromEn;
                            kind = enRes.kind;
                        }
                    }
                } else if (enRes.enFallback) {
                    const fbOk = enRes.enFallback.kind !== "work" || (
                        (!effectiveComposer || doesWorkMatchComposer(enRes.enFallback, effectiveComposer)) &&
                        doesWorkMatchIdentifiers(enRes.enFallback, { work, num, catalogue, key: workKey })
                    );
                    if (fbOk) enFallback = enRes.enFallback;
                }
            }

            // 영어 위키에서도 못 찾았으면 독일어·프랑스어·이탈리아어 위키백과 교차 검색!
            let euFallback = null;
            if (!best && !isBareGenericWithoutComposer && (!enFallback || enFallback.kind !== "work")) {
                const euRes = await resolveViaEuropeanWiki({
                    rawComposer: rawComposer || composer?.en || "",
                    rawWork: rawWork || rawQ,
                    rawQuery: rawQ
                });
                if (euRes.koTitle) {
                    const koFromEu = await wikiFullIntro(euRes.koTitle);
                    if (koFromEu && isValidMusicWikiExtract(koFromEu, euRes.kind)) {
                        const workOk = euRes.kind !== "work" || (
                            (!effectiveComposer || doesWorkMatchComposer(koFromEu, effectiveComposer)) &&
                            doesWorkMatchIdentifiers(koFromEu, { work, num, catalogue, key: workKey })
                        );
                        if (workOk) {
                            best = koFromEu;
                            kind = euRes.kind;
                        }
                    }
                } else if (euRes.euFallback) {
                    const fbOk = euRes.euFallback.kind !== "work" || (
                        (!effectiveComposer || doesWorkMatchComposer(euRes.euFallback, effectiveComposer)) &&
                        doesWorkMatchIdentifiers(euRes.euFallback, { work, num, catalogue, key: workKey })
                    );
                    if (fbOk) euFallback = euRes.euFallback;
                }
            }

            // 영어/유럽어 위키에서 구체적인 작품(work) 해설을 찾았다면 작곡가 전기 폴백보다 작품 해설(자동번역)을 우선!
            const workFallback = (enFallback && enFallback.kind === "work")
                ? enFallback
                : (euFallback && euFallback.kind === "work" ? euFallback : null);
            if (!best && workFallback) {
                const tr = await translateToKo(workFallback.extract, workFallback.lang || "en");
                const baseName = workFallback.sourceName || "영어 위키백과";
                best = {
                    ...workFallback,
                    extract: tr.text,
                    sourceName: tr.translated ? `${baseName} · 자동번역` : baseName
                };
                kind = "work";
            }

            // 한국어/영어/유럽어 위키에 작품 문서가 없으면 Wikidata 구조화 작품 핵심 정보 카드 폴백!
            if (!best && !isBareGenericWithoutComposer && (rawWork || rawQ)) {
                if (wdPinnedCard) return wdPinnedCard;
                const wdWork = await lookupWikidataWork({
                    composer: rawComposer || composer?.en || "",
                    work: rawWork || rawQ,
                    catalogue: catalogue || ""
                });
                if (wdWork) return wdWork;
            }

            if (!best && composer) {
                best = await wikiFullIntro(composer.fullKo) || await wikiFullIntro(composer.ko);
                if (best) kind = "composer";
            }

            const finalFallback = enFallback || euFallback;
            if (!best && finalFallback) {
                const tr = await translateToKo(finalFallback.extract, finalFallback.lang || "en");
                const baseName = finalFallback.sourceName || "영어 위키백과";
                best = {
                    ...finalFallback,
                    extract: tr.text,
                    sourceName: tr.translated ? `${baseName} · 자동번역` : baseName
                };
                kind = finalFallback.kind || "work";
            }

            return formatWikiSection(best, kind);
        };

        const fetchComposerSection = async () => {
            if (composer) {
                const raw = await wikiFullIntro(composer.fullKo) || await wikiFullIntro(composer.ko);
                if (raw && isValidMusicWikiExtract(raw, "composer")) {
                    return formatWikiSection(raw, "composer");
                }
            }
            if (rawComposer && rawComposer.length >= 3) {
                const enRes = await resolveViaEnglishWiki({ rawComposer, rawWork: "", rawQuery: "" });
                if (enRes.koTitle) {
                    const koRaw = await wikiFullIntro(enRes.koTitle);
                    if (koRaw && isValidMusicWikiExtract(koRaw, "composer")) {
                        return formatWikiSection(koRaw, "composer");
                    }
                } else if (enRes.enFallback) {
                    const tr = await translateEnToKo(enRes.enFallback.extract);
                    return formatWikiSection({
                        ...enRes.enFallback,
                        extract: tr.text,
                        sourceName: tr.translated ? "영어 위키백과 · 자동번역" : "영어 위키백과"
                    }, "composer");
                } else {
                    const euRes = await resolveViaEuropeanWiki({ rawComposer, rawWork: "", rawQuery: "" });
                    if (euRes.koTitle) {
                        const koRaw = await wikiFullIntro(euRes.koTitle);
                        if (koRaw && isValidMusicWikiExtract(koRaw, "composer")) {
                            return formatWikiSection(koRaw, "composer");
                        }
                    } else if (euRes.euFallback) {
                        const tr = await translateToKo(euRes.euFallback.extract, euRes.euFallback.lang);
                        return formatWikiSection({
                            ...euRes.euFallback,
                            extract: tr.text,
                            sourceName: tr.translated ? `${euRes.euFallback.sourceName} · 자동번역` : euRes.euFallback.sourceName
                        }, "composer");
                    }
                }
            }
            return null;
        };

        const [primary, composerSection, soloistSection, conductorSection, orchestraSection, musicbrainz] = await Promise.all([
            fetchPrimary(),
            fetchComposerSection(),
            (safeSoloistHit || rawSoloist)
                ? fetchPerformerWiki(safeSoloistHit, rawSoloist, "연주자", "soloist")
                : Promise.resolve(null),
            (safeConductorHit || rawConductor)
                ? fetchPerformerWiki(safeConductorHit, rawConductor, "지휘자", "conductor")
                : Promise.resolve(null),
            (orchestraHit || rawChannel)
                ? fetchOrchestraWiki(orchestraHit, rawChannel)
                : Promise.resolve(null),
            lookupMusicBrainzWork({
                composer: rawComposer || composer?.en || "",
                work: rawWork || rawQ,
                catalogue: catalogue || ""
            })
        ]);

        // Strict deduplication by article title across all 5 tabs
        const seenTitles = new Set();
        const claim = (sec) => {
            if (!sec || !sec.title || !sec.summary) return null;
            if (seenTitles.has(sec.title)) return null;
            seenTitles.add(sec.title);
            return sec;
        };

        const dedupedPrimary = claim(primary);
        const dedupedComposer = claim(composerSection);
        const dedupedSoloist = claim(soloistSection);
        const dedupedConductor = claim(conductorSection);
        const dedupedOrchestra = claim(orchestraSection);
        const legacyPerformer = dedupedSoloist || dedupedConductor || null;

        if (!dedupedPrimary && !dedupedComposer && !dedupedSoloist && !dedupedConductor && !dedupedOrchestra && !musicbrainz) {
            res.setHeader("Cache-Control", "public, s-maxage=3600");
            return res.status(200).json({ found: false });
        }

        const lead = dedupedPrimary || dedupedComposer || dedupedSoloist || dedupedConductor || dedupedOrchestra;
        res.setHeader("Cache-Control", "public, s-maxage=604800, stale-while-revalidate=2592000");
        return res.status(200).json({
            found: Boolean(lead),
            kind: lead?.kind || "work",
            title: lead?.title || musicbrainz?.title || "",
            summary: lead?.summary || "",
            fullText: lead?.fullText || "",
            thumbnailUrl: lead?.thumbnailUrl || "",
            sourceName: lead?.sourceName || "한국어 위키백과",
            sourceUrl: lead?.sourceUrl || musicbrainz?.sourceUrl || "",
            primary: dedupedPrimary,
            composer: dedupedComposer,
            soloist: dedupedSoloist,
            conductor: dedupedConductor,
            performer: legacyPerformer,
            orchestra: dedupedOrchestra,
            musicbrainz: musicbrainz || null
        });
    } catch (err) {
        res.setHeader("Cache-Control", "no-store");
        return res.status(502).json({ found: false, error: String(err) });
    }
}
