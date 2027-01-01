import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { composers as CATALOG_COMPOSERS } from "../api/_catalogData.js";

import { extractYouTubeChapters, formatChapterTime } from "../api/_chapters.js";
import { extractYouTubeCredits } from "../api/_credits.js";
import { splitClassicalTitle } from "../api/nowplaying.js";
import {
    foldAccents,
    cleanComposerYears,
    stripMovementFromWorkTitle,
    normalizeForeignWorkForEnSearch,
    cleanForeignWorkTitle,
    isClassicalEnCandidate,
    verifyEntityEnCandidate,
    pickEuropeanWikiLangs
} from "../api/_enWiki.js";
import { buildMusicBrainzQuery, formatMusicBrainzWork, lookupMusicBrainzWork } from "../api/_musicbrainz.js";
import {
    formatWikidataKey,
    buildWikidataQueries,
    buildWikidataSummary,
    resolveComposerQid,
    resolveWorkViaWikidataQid,
    lookupWikidataWork
} from "../api/_wikidata.js";
import { translateToKo, translateEnToKo } from "../api/_translate.js";
import {
    detectComposer,
    detectCanonicalWork,
    detectNumber,
    detectCatalogue,
    detectPerformer,
    detectOrchestra,
    splitSummaryAndFull,
    detectMusicalKey,
    doesWorkMatchComposer,
    doesWorkMatchIdentifiers,
    isValidMusicWikiExtract
} from "../api/wiki.js";
import syncHandler from "../api/sync.js";
import { RADIO_STATIONS, FEATURED_ARCHIVE_ALBUMS } from "../public/audioSources.js";
import { MOOD_CURATIONS, CLASSICAL_GLOSSARY, STUDY_COURSES } from "../public/studyData.js";
import {
    BEGINNER_ROADMAP,
    BEGINNER_FAQS,
    TITLE_DECODER_EXAMPLES,
    LEARN_QUIZ_QUESTIONS,
    HISTORY_ERAS,
    BASICS_CARDS,
    ORCHESTRA_SECTIONS,
    COMPOSER_LINEAGES
} from "../public/learnData.js";
import { renderGlossaryHighlightedHtml } from "../public/modules/glossary.js";
import {
    createSyncPatchSnapshot,
    restoreSyncPatchSnapshot,
    postSyncPatch
} from "../public/modules/sync.js";

test("extractYouTubeChapters parses leading and trailing movement timestamps", () => {
    const desc = [
        "Recorded live in Berlin",
        "00:00 I. Allegro con brio",
        "12:34 - II. Adagio molto",
        "1:02:15 IV. Finale",
        "https://example.com 05:00 skip url"
    ].join("\n");
    const chapters = extractYouTubeChapters(desc, 4000);
    assert.equal(chapters.length, 3);
    assert.deepEqual(chapters.map((c) => c.seconds), [0, 754, 3735]);
    assert.equal(chapters[2].timeLabel, "1:02:15");
    assert.equal(formatChapterTime(65), "01:05");

    const trailing = "I. Allegro (0:00)\nII. Andante (08:30)\nIII. Rondo (15:10)";
    const tr = extractYouTubeChapters(trailing, 1200);
    assert.equal(tr.length, 3);
    assert.equal(tr[1].label, "II. Andante");
    assert.equal(tr[1].seconds, 510);
});

test("extractYouTubeChapters filters out-of-range, single, and clock-time lines", () => {
    assert.deepEqual(extractYouTubeChapters("20:00 CET Live stream\n12:00 AM", 3600), []);
    assert.deepEqual(extractYouTubeChapters("00:00 Only one movement", 600), []);
    const over = extractYouTubeChapters("00:00 First\n05:00 Second\n99:00 Too long", 600);
    assert.equal(over.length, 2);
});

test("extractYouTubeCredits extracts rich credits and prevents composer-as-conductor false positives", () => {
    const credits = extractYouTubeCredits(
        "Beethoven: Symphony No. 9",
        "Classical Hall",
        "Performed by Berliner Philharmoniker conducted by Herbert von Karajan."
    );
    assert.match(credits.orchestra, /베를린/);
    assert.match(credits.conductor, /카라얀/);

    const labeled = extractYouTubeCredits(
        "Sublime Choral Masterpiece in C Major",
        "Concert Hall",
        "Overview text...\n" + "x".repeat(700) + "\nOrchestra: Accademia Nazionale di Santa Cecilia\nConductor: Antonio Pappano\nPiano: Beatrice Rana"
    );
    assert.match(labeled.orchestra, /산타 체칠리아/);
    assert.equal(labeled.conductor, "안토니오 파파노");
    assert.equal(labeled.soloist, "Beatrice Rana");
    assert.notEqual(labeled.soloist, "임윤찬");
    assert.notEqual(labeled.soloist, "조성진");
    assert.notEqual(labeled.soloist, "요요 마");

    // Composer in title header ("Leonard Bernstein: ...") must NOT be misclassified as conductor
    const bernsteinComp = extractYouTubeCredits(
        "Leonard Bernstein: West Side Story - Symphonic Dances | Gustavo Dudamel · Berliner Philharmoniker",
        "Berliner Philharmoniker",
        ""
    );
    assert.match(bernsteinComp.composerHint, /번스타인|Bernstein/);
    assert.match(bernsteinComp.conductor, /두다멜/);
    assert.match(bernsteinComp.orchestra, /베를린/);

    // Inline delimiter & phrase credits in YouTube title
    const inlineTitle = extractYouTubeCredits(
        "Chopin: Piano Concerto No. 1 | Seong-Jin Cho · Gianandrea Noseda · London Symphony Orchestra",
        "London Symphony Orchestra",
        ""
    );
    assert.equal(inlineTitle.soloist, "조성진");
    assert.equal(inlineTitle.conductor, "지아난드레아 노세다");
    assert.match(inlineTitle.orchestra, /런던/);
});

test("splitClassicalTitle handles Venice, NPO, MPR, All Classical, and mixed colon+dash formats", () => {
    const venice = splitClassicalTitle("Ludwig van Beethoven - Piano Concerto No. 5 (Rudolf Buchbinder, pianoforte; Wiener Philharmoniker, cond. Zubin Mehta)");
    assert.equal(venice.composer, "Ludwig van Beethoven");
    assert.equal(venice.work, "Piano Concerto No. 5");
    assert.match(venice.soloists, /Rudolf Buchbinder/);
    assert.ok(!venice.soloists.includes("Philharmoniker"));
    assert.match(venice.orchestra, /Wiener Philharmoniker/);
    assert.equal(venice.conductor, "Zubin Mehta");

    // Venice dash-inside-parentheses + trailing ", direttore" must NOT break work or produce "ettore)"
    const veniceDash = splitClassicalTitle("Wolfgang Amadeus Mozart (1756-1791) - Concerto per pianoforte e orchestra in si bemolle No.15 KV450 (Robert Levin, fortepiano - The Academy of Ancient Music - Christopher Hogwood, direttore)");
    assert.equal(veniceDash.composer, "Wolfgang Amadeus Mozart");
    assert.equal(veniceDash.work, "Concerto per pianoforte e orchestra in si bemolle No.15 KV450");
    assert.equal(veniceDash.soloists, "Robert Levin (fortepiano)");
    assert.equal(veniceDash.orchestra, "The Academy of Ancient Music");
    assert.equal(veniceDash.conductor, "Christopher Hogwood");

    // Venice UTF-8 mojibake repair + multiple parentheticals
    const veniceMojibake = splitClassicalTitle("Maurice Ravel (1875-1937) - 'LÃ\u00a0-bas, vers l'Ã©glise' per flauto e arpa (Trascr.) (Andrea Manco, flauto - Stefania Scapin, arpa) {+info: veniceclassicradio.eu}");
    assert.equal(veniceMojibake.composer, "Maurice Ravel");
    assert.match(veniceMojibake.work, /Là-bas, vers l'église/);
    assert.equal(veniceMojibake.soloists, "Andrea Manco (flauto), Stefania Scapin (arpa)");

    // NPO Klassiek Dutch movement-label & "o.l.v." conductor + quoted cue title
    const npo = splitClassicalTitle('Johannes Brahms - Pianokwartet nr.1, op.25 in g kl.t. - deel II, "Intermezzo. Allegro ma non troppo - Trio. Animato" - Skride Piano Quartet');
    assert.equal(npo.composer, "Johannes Brahms");
    assert.match(npo.work, /deel II.*Trio\. Animato/);
    assert.equal(npo.soloists, "");
    assert.equal(npo.orchestra, "Skride Piano Quartet");

    const npoOlv = splitClassicalTitle('Hans Zimmer - The Holiday - "Maestro" - The Hollywood Studio Orchestra o.l.v. Hans Zimmer');
    assert.equal(npoOlv.composer, "Hans Zimmer");
    assert.equal(npoOlv.work, 'The Holiday - "Maestro"');
    assert.equal(npoOlv.soloists, "");
    assert.equal(npoOlv.orchestra, "The Hollywood Studio Orchestra");
    assert.equal(npoOlv.conductor, "Hans Zimmer");

    // Mixed "Composer: Work - Performer, instrument; Orchestra"
    const mixed = splitClassicalTitle("Wolfgang Amadeus Mozart: Piano Concerto No. 21, K. 467 - Murray Perahia, piano; English Chamber Orchestra");
    assert.equal(mixed.composer, "Wolfgang Amadeus Mozart");
    assert.equal(mixed.work, "Piano Concerto No. 21, K. 467");
    assert.equal(mixed.soloists, "Murray Perahia (piano)");
    assert.equal(mixed.orchestra, "English Chamber Orchestra");

    // MPR unspaced "Work: Movement-Composer"
    const mpr = splitClassicalTitle("The Planets: Jupiter-Gustav Holst");
    assert.equal(mpr.composer, "Gustav Holst");
    assert.equal(mpr.work, "The Planets: Jupiter");

    // All Classical "Lastname, Firstname"
    const allClassical = splitClassicalTitle("Locke, Joe - Her Sanctuary (2012)");
    assert.equal(allClassical.composer, "Joe Locke");
    assert.equal(allClassical.work, "Her Sanctuary (2012)");

    // Work title containing "Orchester" / "Orchestra" must NEVER be misclassified as an orchestra credit
    const stamitz = splitClassicalTitle("Carl Stamitz - Konzert für Bratsche und Orchester A-Dur");
    assert.equal(stamitz.composer, "Carl Stamitz");
    assert.equal(stamitz.work, "Konzert für Bratsche und Orchester A-Dur");
    assert.equal(stamitz.orchestra, "");

    const bumper = splitClassicalTitle("Radio Swiss Classic");
    assert.equal(bumper.raw, "");
});

test("wiki entity detection blocks bare Op. hallucinations, generic forms, and sentence truncation", () => {
    assert.equal(detectComposer("클래식 플레이리스트 모음"), null);
    assert.equal(detectComposer("오펜바흐 천국과 지옥")?.ko, "오펜바흐");
    assert.equal(detectComposer("Leonard Bernstein - West Side Story")?.ko, "번스타인");

    // Bare Op. number on an unlisted composer must NEVER hallucinate Beethoven/Brahms/Chopin
    assert.equal(detectComposer("Louise Farrenc - Symphony No. 3, Op. 68"), null);
    assert.equal(detectCanonicalWork("Louise Farrenc - Symphony No. 3, Op. 68", null, true), null);
    assert.equal(detectCanonicalWork("Symphony Op. 68", { ko: "베토벤" }, false), "교향곡 6번 (베토벤)");
    assert.equal(detectCanonicalWork("Moonlight Sonata", null, false), "피아노 소나타 14번 (베토벤)");

    assert.equal(detectNumber("Op. 27 No. 2 Piano Sonata No. 14 Moonlight"), "14");
    assert.equal(detectNumber("Op. 27 No. 2 Moonlight Sonata"), null);
    assert.equal(detectNumber("Symphony No. IV in E-flat major"), "4");
    assert.equal(detectNumber("5th Symphony in C minor"), "5");
    assert.equal(detectCatalogue("Piano Sonata Hob. XVI:52"), "Hob. XVI:52");

    // Sentence splitter must not cut off at "op." or initials like "J. S. Bach"
    const split = splitSummaryAndFull("페르디난도 카룰리는 J. S. Bach의 영향을 받아 Méthode complète, op. 241을 출판하였다. 이후 파리에서 활약했다.", 185, 720);
    assert.match(split.summary, /op\. 241을 출판하였다\./);

    assert.equal(detectPerformer("Chopin - Seong-Jin Cho")?.wiki, "조성진 (피아니스트)");
    assert.equal(detectPerformer("Anne-Sophie Mutter Brahms Concerto")?.wiki, "안네 소피 무터");
    assert.equal(detectPerformer("Antal Dorati", "conductor")?.wiki, "안탈 도라티");
    assert.equal(detectPerformer("Antal Dorati", "conductor")?.role, "지휘자");
    assert.equal(detectPerformer("Ray Chen Mendelssohn"), null);
    assert.equal(detectOrchestra("Santa Cecilia Orchestra")?.wiki, "산타 체칠리아 국립음악원 관현악단");
    assert.equal(detectOrchestra("Czech Philharmonic")?.wiki, "체코 필하모니 관현악단");
    assert.equal(detectOrchestra("Royal Concertgebouw")?.wiki, "콘세르트헤바우 관현악단");
    assert.equal(detectOrchestra("KBS 교향악단")?.wiki, "KBS교향악단");

    assert.equal(isValidMusicWikiExtract({ title: "조성진", extract: "조성진은 다음을 가리킨다." }, "performer"), false);
    assert.equal(isValidMusicWikiExtract({ title: "피아노", extract: "피아노는 건반 악기이다." }, "work"), false);
    assert.equal(isValidMusicWikiExtract({ title: "소나타", extract: "소나타는 고전 음악의 악곡 형식이다." }, "work"), false);
    assert.equal(isValidMusicWikiExtract({ title: "모음곡", extract: "모음곡은 여러 악장으로 이루어진 기악곡이다." }, "work"), false);
    assert.equal(isValidMusicWikiExtract({ title: "조성진 (피아니스트)", extract: "대한민국의 피아니스트이다." }, "performer"), true);
    assert.equal(isValidMusicWikiExtract({ title: "체코 필하모니 관현악단", extract: "체코의 대표적인 관현악단이다." }, "orchestra"), true);
    assert.equal(isValidMusicWikiExtract({ title: "아카데미 작품상", extract: "영화 시상식의 최우수 작품상이다." }, "orchestra"), false);
    assert.equal(isValidMusicWikiExtract({ title: "존 로크", extract: "영국의 철학자이자 정치사상가이다." }, "composer"), false);
    assert.equal(isValidMusicWikiExtract({ title: "존 로크 (드라마)", extract: "드라마에 등장하는 가공의 인물이다." }, "work"), false);

    // Work identifier conflict guards (catalogue number, work number, major genre, musical key, Hoboken)
    assert.equal(doesWorkMatchIdentifiers({ title: "교향곡 4번 (베토벤)", extract: "베토벤의 교향곡" }, { work: "교향곡", num: "7" }), false);
    assert.equal(doesWorkMatchIdentifiers({ title: "교향곡 7번 (베토벤)", extract: "베토벤의 교향곡" }, { work: "교향곡", num: "7" }), true);
    assert.equal(doesWorkMatchIdentifiers({ title: "피아노 소나타 11번 (모차르트)", extract: "모차르트의 K. 331 피아노 소나타" }, { work: "소나타", catalogue: "K. 454" }), false);
    assert.equal(doesWorkMatchIdentifiers({ title: "교향곡 1번 (슈베르트)", extract: "슈베르트의 교향곡" }, { work: "서곡", catalogue: "D. 556" }), false);
    assert.equal(doesWorkMatchIdentifiers({ title: "피아노 소나타 Hob. XVI/52", extract: "하이든의 피아노 소나타 Hob. XVI/52" }, { work: "소나타", catalogue: "Hob. XVI:2" }), false);
    assert.equal(detectMusicalKey("Klavierkonzert G-Dur"), "G:major");
    assert.equal(detectMusicalKey("피아노 협주곡 23번 가장조"), "A:major");
    assert.equal(doesWorkMatchIdentifiers({ title: "피아노 협주곡 23번 (모차르트)", extract: "피아노 협주곡 23번 가장조(K. 488)" }, { work: "피아노 협주곡", key: "G:major" }), false);

    // Composer mismatch guard: Beethoven article mentioning Haydn as teacher must NEVER match Haydn
    assert.equal(
        doesWorkMatchComposer(
            { title: "피아노 협주곡 1번 (베토벤)", extract: "《피아노 협주곡 1번 다장조》은 루트비히 판 베토벤에 의해 쓰인 피아노 협주곡이다. 하이든의 수하에서 배웠다." },
            { ko: "하이든", fullKo: "요제프 하이든", en: "Joseph Haydn" }
        ),
        false
    );
    assert.equal(detectCanonicalWork("Musical Moment No. 1-Franz Schubert", { ko: "슈베르트" }, false), "악흥의 순간");
    assert.equal(
        isClassicalEnCandidate({ title: "List of solo piano compositions by Joseph Haydn", snippet: "piano concertos by Haydn" }, "Joseph Haydn", "Klavierkonzert G-Dur", "work"),
        false
    );
});

test("glossary highlighter prevents 2-char Korean false positives and escapes HTML", () => {
    const htmlFalse = renderGlossaryHighlightedHtml("이 곡은 단조로운 분위기이고 화성시에서 초연된 음악장면이다.");
    assert.ok(!htmlFalse.includes("glossary-term"), `Unexpected highlight in: ${htmlFalse}`);

    const htmlTrue = renderGlossaryHighlightedHtml("베토벤의 단조는 강렬하며, 소나타 형식의 카덴차가 빛난다. <script>x</script>");
    assert.ok(htmlTrue.includes('data-term="단조"'));
    assert.ok(htmlTrue.includes('data-term="소나타 형식"'));
    assert.ok(htmlTrue.includes('data-term="카덴차"'));
    assert.ok(!htmlTrue.includes("<script>"));
    assert.ok(htmlTrue.includes("&lt;script&gt;"));

    const htmlDup = renderGlossaryHighlightedHtml("카덴차는 화려하다. 카덴차가 끝난다.");
    assert.equal((htmlDup.match(/data-term="카덴차"/g) || []).length, 1);
});

test("studyData references valid radio/archive IDs and uses 연주자 wording", () => {
    const radioIds = new Set(RADIO_STATIONS.map((r) => r.id));
    const albumIds = new Set(FEATURED_ARCHIVE_ALBUMS.map((a) => a.identifier));

    for (const m of MOOD_CURATIONS) {
        for (const r of m.radioIds) assert.ok(radioIds.has(r), `Missing radio: ${r}`);
        for (const a of m.albumIds) assert.ok(albumIds.has(a), `Missing album: ${a}`);
    }

    const seenItems = new Set();
    for (const c of STUDY_COURSES) {
        for (const it of c.items) {
            assert.ok(!seenItems.has(it.id), `Duplicate checklist item: ${it.id}`);
            seenItems.add(it.id);
            if (it.archiveId) assert.ok(albumIds.has(it.archiveId), `Missing course album: ${it.archiveId}`);
        }
    }

    for (const g of CLASSICAL_GLOSSARY) {
        assert.ok(!g.short.includes("독주자"), `Glossary term ${g.term} should use 연주자 instead of 독주자`);
    }

    assert.equal(BEGINNER_ROADMAP.length, 3);
    assert.ok(BEGINNER_FAQS.length >= 8);
    assert.ok(TITLE_DECODER_EXAMPLES.length >= 5);
    assert.ok(LEARN_QUIZ_QUESTIONS.length >= 15);
    assert.equal(HISTORY_ERAS.length, 5);
    assert.equal(BASICS_CARDS.length, 8);
    assert.ok(ORCHESTRA_SECTIONS.length >= 10);
    assert.equal(COMPOSER_LINEAGES.length, 4);
    for (const faq of BEGINNER_FAQS) {
        if (faq.listening?.archiveId) assert.ok(albumIds.has(faq.listening.archiveId), `Missing FAQ archive: ${faq.listening.archiveId}`);
    }
    for (const ex of TITLE_DECODER_EXAMPLES) {
        if (ex.listening?.archiveId) assert.ok(albumIds.has(ex.listening.archiveId), `Missing decoder archive: ${ex.listening.archiveId}`);
    }
    for (const q of LEARN_QUIZ_QUESTIONS) {
        assert.ok(q.answer >= 0 && q.answer < q.options.length, `Invalid quiz answer index: ${q.id}`);
        if (q.listening?.archiveId) assert.ok(albumIds.has(q.listening.archiveId), `Missing quiz archive: ${q.listening.archiveId}`);
    }
    for (const card of BASICS_CARDS) {
        if (card.listening?.archiveId) assert.ok(albumIds.has(card.listening.archiveId), `Missing basics archive: ${card.listening.archiveId}`);
    }
    for (const era of HISTORY_ERAS) {
        for (const l of era.listenings) {
            if (l.archiveId) assert.ok(albumIds.has(l.archiveId), `Missing era archive: ${l.archiveId}`);
        }
    }
    for (const sec of ORCHESTRA_SECTIONS) {
        if (sec.listening?.archiveId) assert.ok(albumIds.has(sec.listening.archiveId), `Missing orchestra archive: ${sec.listening.archiveId}`);
    }
});

test("sync snapshot rollback restores state cleanly on failed push", async () => {
    const state = {
        hiddenVideos: [{ videoId: "h1" }],
        favorites: [{ videoId: "f1" }],
        customArtists: [{ id: "c1" }],
        checklist: ["beet-3"]
    };
    const snap = createSyncPatchSnapshot(state);
    state.favorites.push({ videoId: "f2" });
    state.checklist.push("beet-5");

    const result = await postSyncPatch({
        nickname: "tester",
        patch: { favorites: [{ videoId: "f2" }] },
        fetchImpl: async () => ({
            ok: false,
            json: async () => ({ error: "서버 오류" })
        })
    });
    assert.equal(result.ok, false);
    restoreSyncPatchSnapshot(state, snap);
    assert.equal(state.favorites.length, 1);
    assert.deepEqual(state.checklist, ["beet-3"]);
});

test("enWiki cleaners normalize European work titles, fold accents, and reject wrong numbers or surname pages", () => {
    assert.equal(cleanComposerYears("Ferdinando Carulli (1770-1841)"), "Ferdinando Carulli");
    assert.equal(cleanComposerYears("Locke, Joe"), "Joe Locke");
    assert.equal(foldAccents("Antal Doráti"), "Antal Dorati");
    assert.equal(stripMovementFromWorkTitle("Czech Suite, Op. 39: Finale (Furiant)"), "Czech Suite, Op. 39");
    assert.equal(stripMovementFromWorkTitle("Adagio aus dem Klavierkonzert Nr. 21"), "Klavierkonzert Nr. 21");
    assert.equal(
        normalizeForeignWorkForEnSearch("Pianokwartet nr.1, op.25 in g kl.t. - deel II, \"Intermezzo\""),
        "Piano Quartet No. 1, op.25 in G minor"
    );
    assert.equal(
        normalizeForeignWorkForEnSearch("Nocturne cis-moll"),
        "Nocturne in C-sharp minor"
    );
    assert.equal(
        normalizeForeignWorkForEnSearch("Messe h-moll"),
        "Messe in B minor"
    );
    assert.equal(
        cleanForeignWorkTitle("'Trois divertissements' per chitarra in mi maggiore op.223"),
        "Trois divertissements"
    );
    assert.equal(
        isClassicalEnCandidate({ title: "Jean-Maurice Mourat", snippet: "edited Carulli Trois divertissements" }, "Ferdinando Carulli", "Trois divertissements", "work"),
        false
    );
    assert.equal(
        isClassicalEnCandidate({ title: "Czech Suite (Dvořák)", snippet: "Op. 39 by Antonín Dvořák" }, "Antonin Dvorak", "Czech Suite", "work", "Czech Suite, Op. 39"),
        true
    );
    assert.equal(
        isClassicalEnCandidate({ title: "Keyboard Sonata in D minor, K. 141", snippet: "sonata by Domenico Scarlatti" }, "Domenico Scarlatti", "Sonate", "work", "Sonate G-Dur K 454"),
        false
    );
    assert.equal(
        isClassicalEnCandidate({ title: "Dorati", snippet: "Dorati is a surname. Notable people include Antal Doráti, conductor" }, "Antal Dorati", "", "composer"),
        false
    );
    assert.equal(
        isClassicalEnCandidate({ title: "Ferdinando Carulli", snippet: "Italian composer and guitarist" }, "Ferdinando Carulli", "Trois divertissements", "composer"),
        true
    );
    // Homonym / first-name & orchestra distinctive-token verification
    assert.equal(
        isClassicalEnCandidate({ title: "John Locke", snippet: "English philosopher and physician" }, "Joe Locke", "Her Sanctuary", "composer"),
        false
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Iván Fischer", snippet: "Hungarian conductor and composer" }, "Julia Fischer", "performer"),
        false
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Julia Fischer", snippet: "German classical violinist and pianist" }, "Julia Fischer", "performer"),
        true
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Chamber orchestra", snippet: "A chamber orchestra is a small orchestra" }, "Oslo Chamber Soloists", "orchestra"),
        false
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Emerson String Quartet", snippet: "American string quartet" }, "Skride Piano Quartet", "orchestra"),
        false
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Konzert für Oboe und Orchester C-Dur KV 314", snippet: "oboe concerto by Mozart for orchestra" }, "Carl Stamitz - Konzert für Bratsche und Orchester A-Dur", "orchestra"),
        false
    );
    assert.equal(
        verifyEntityEnCandidate({ title: "Detroit Symphony Orchestra", snippet: "American orchestra based in Detroit" }, "Detroit Symphony Orchestra", "orchestra"),
        true
    );
});

test("musicbrainz helper builds clean query and degrades gracefully on 503", async () => {
    const q = buildMusicBrainzQuery({
        composer: "Ferdinando Carulli (1770-1841)",
        work: "'Trois divertissements' per chitarra in mi maggiore op.223"
    });
    assert.equal(q, "work:Trois divertissements AND artist:Carulli");

    const formatted = formatMusicBrainzWork({
        id: "abc-123",
        title: "Trois divertissements, Op. 223",
        type: "Divertimento",
        attributes: [{ type: "Key", value: "E major" }]
    });
    assert.equal(formatted.key, "E major");
    assert.match(formatted.sourceUrl, /musicbrainz\.org\/work\/abc-123/);

    const fallback = await lookupMusicBrainzWork(
        { composer: "Carulli", work: "UniqueTestWorkXYZ" },
        async () => ({ ok: false, status: 503 })
    );
    assert.equal(fallback, null);
});

test("translateEnToKo supports primary gtx, MyMemory fallback, and Korean skip", async () => {
    const koSkip = await translateEnToKo("베토벤의 대표적인 교향곡입니다.", async () => {
        throw new Error("should not call fetch");
    });
    assert.equal(koSkip.translated, false);

    const gtx = await translateEnToKo("Flemish violinist and composer.", async () => ([
        [["플랑드르의 바이올리니스트이자 작곡가입니다.", "Flemish violinist and composer."]]
    ]));
    assert.equal(gtx.translated, true);
    assert.match(gtx.text, /플랑드르/);

    let callIdx = 0;
    const mymem = await translateEnToKo("Unique fallback sentence for testing.", async () => {
        callIdx++;
        if (callIdx === 1) return null;
        return { responseData: { translatedText: "테스트용 대체 번역 문장입니다." } };
    });
    assert.equal(mymem.translated, true);
    assert.match(mymem.text, /대체 번역/);
});

test("api/sync isolates nickname profiles, migrates legacy data, and merges checklist", async () => {
    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevTok = process.env.UPSTASH_REDIS_REST_TOKEN;
    const prevFetch = global.fetch;

    process.env.UPSTASH_REDIS_REST_URL = "https://mock.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    const db = new Map();
    db.set("clair:user_data:v1", JSON.stringify({
        hiddenVideos: [],
        favorites: [{ videoId: "legacy-1", title: "Legacy" }],
        customArtists: []
    }));

    global.fetch = async (url, opts) => {
        const cmd = JSON.parse(opts.body);
        if (cmd[0] === "GET") return { ok: true, json: async () => ({ result: db.get(cmd[1]) || null }) };
        if (cmd[0] === "SET") { db.set(cmd[1], cmd[2]); return { ok: true, json: async () => ({ result: "OK" }) }; }
        if (cmd[0] === "DEL") { db.delete(cmd[1]); return { ok: true, json: async () => ({ result: 1 }) }; }
        throw new Error("Unexpected Redis cmd: " + cmd[0]);
    };

    const makeRes = () => ({
        statusCode: 200,
        body: null,
        setHeader() {},
        status(c) { this.statusCode = c; return this; },
        json(b) { this.body = b; return this; }
    });

    try {
        let res = makeRes();
        await syncHandler({ method: "POST", body: { action: "createOrLoad", nickname: "기호" } }, res);
        assert.equal(res.body.created, true);
        assert.equal(res.body.hasLegacyData, true);

        res = makeRes();
        await syncHandler({ method: "POST", body: { action: "migrateLegacy", nickname: "기호" } }, res);
        assert.equal(res.body.data.favorites.length, 1);

        res = makeRes();
        await syncHandler({ method: "POST", body: { nickname: "기호", checklist: ["beet-3", "beet-5"] } }, res);
        assert.deepEqual(res.body.data.checklist, ["beet-3", "beet-5"]);

        res = makeRes();
        await syncHandler({ method: "POST", body: { nickname: "기호", removedChecklistIds: ["beet-3"] } }, res);
        assert.deepEqual(res.body.data.checklist, ["beet-5"]);

        res = makeRes();
        await syncHandler({ method: "GET", query: { profile: "다른사람" } }, res);
        assert.equal(res.body.data.favorites.length, 0);
        assert.equal(res.body.data.checklist.length, 0);
    } finally {
        process.env.UPSTASH_REDIS_REST_URL = prevUrl;
        process.env.UPSTASH_REDIS_REST_TOKEN = prevTok;
        global.fetch = prevFetch;
    }
});

test("static integrity: HTML IDs, els.* refs, composer IDs, and module imports are 100% consistent", () => {
    const root = process.cwd();
    const html = fs.readFileSync(path.join(root, "public/index.html"), "utf8");
    const app = fs.readFileSync(path.join(root, "public/app.js"), "utf8");

    // 1. Every getElementById in app.js must exist in index.html
    for (const m of app.matchAll(/document\.getElementById\(["']([^"']+)["']\)/g)) {
        assert.ok(html.includes(`id="${m[1]}"`), `Missing HTML element id="${m[1]}" referenced in app.js`);
    }

    // 2. Every els.<prop> used in app.js must be declared in const els = { ... }
    const elsBlock = app.slice(app.indexOf("const els = {"), app.indexOf("};", app.indexOf("const els = {")) + 2);
    const definedEls = new Set([...elsBlock.matchAll(/^\s*(\w+)\s*:/gm)].map((x) => x[1]));
    for (const m of app.matchAll(/\bels\.(\w+)\b/g)) {
        assert.ok(definedEls.has(m[1]), `Undefined els.${m[1]} referenced in app.js`);
    }

    // 3. Every composer ID in studyData & learnData must exist in _catalogData.js
    const compIds = new Set(CATALOG_COMPOSERS.map((c) => c.id));
    for (const c of STUDY_COURSES) {
        for (const it of c.items) {
            if (it.composer) assert.ok(compIds.has(it.composer), `Unknown composer in studyData: ${it.composer}`);
        }
    }
    for (const era of HISTORY_ERAS) {
        for (const c of era.composers) {
            if (c.composer) assert.ok(compIds.has(c.composer), `Unknown composer in HISTORY_ERAS: ${c.composer}`);
        }
    }
    for (const tree of COMPOSER_LINEAGES) {
        for (const n of tree.nodes) {
            if (n.composer) assert.ok(compIds.has(n.composer), `Unknown composer in COMPOSER_LINEAGES: ${n.composer}`);
        }
    }

    // 4. Every relative ES module import in public/ must exist on disk
    for (const rel of ["public/app.js", "public/modules/learn.js", "public/modules/glossary.js", "public/modules/chapters.js", "public/modules/sync.js", "public/modules/utils.js"]) {
        const src = fs.readFileSync(path.join(root, rel), "utf8");
        const dir = path.dirname(path.join(root, rel));
        for (const imp of src.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
            const target = path.resolve(dir, imp[1].split("?")[0]);
            assert.ok(fs.existsSync(target), `Broken ES import in ${rel}: ${imp[1]}`);
        }
    }
});

test("European Wikipedia language priority and multilingual translateToKo", async () => {
    assert.equal(pickEuropeanWikiLangs("Klavierkonzert Nr. 21 in C-Dur")[0], "de");
    assert.equal(pickEuropeanWikiLangs("Quatuor avec piano en ut mineur")[0], "fr");
    assert.equal(pickEuropeanWikiLangs("Concerto per violino in mi maggiore")[0], "it");

    const deTr = await translateToKo("Gottlieb Wallisch ist ein österreichischer Pianist.", "de", async (url) => {
        assert.match(url, /sl=de/);
        return [[["고틀리프 발리슈는 오스트리아의 피아니스트입니다.", "Gottlieb Wallisch ist ein österreichischer Pianist."]]];
    });
    assert.equal(deTr.translated, true);
    assert.match(deTr.text, /피아니스트/);
});

test("Wikidata helper formats keys, builds Korean fact summary, and rejects wrong-composer items", async () => {
    assert.equal(formatWikidataKey("A major"), "A장조");
    assert.equal(formatWikidataKey("C-sharp minor"), "C♯단조");
    assert.equal(formatWikidataKey("E-flat major"), "E♭장조");

    const queries = buildWikidataQueries({
        composer: "Johann Christian Bach",
        work: "Rondo aus der Sinfonia Concertante A-Dur"
    });
    assert.ok(queries.length >= 1);
    assert.match(queries[0], /Sinfonia Concertante.*Bach/i);

    const built = buildWikidataSummary({
        composer: "요한 크리스티안 바흐",
        genre: "신포니아 콘체르탄테",
        key: "A장조",
        year: "1775년",
        instrumentation: ["바이올린", "첼로", "관현악"],
        catalogue: "W. C 34"
    });
    assert.match(built.summary, /요한 크리스티안 바흐의 신포니아 콘체르탄테 작품입니다\./);
    assert.match(built.summary, /작품번호 W\. C 34/);
    assert.match(built.summary, /조성 A장조/);
    assert.match(built.summary, /1775년 작곡/);

    // Mocked Wikidata lookup: must reject wrong composer (Mozart) and pick matching composer (J.C. Bach)
    const mockFetch = async (url) => {
        if (url.includes("list=search")) {
            return {
                query: {
                    search: [
                        { title: "Q100", snippet: "work by Mozart" },
                        { title: "Q200", snippet: "composition by Johann Christian Bach" }
                    ]
                }
            };
        }
        if (url.includes("props=labels|descriptions|claims")) {
            return {
                entities: {
                    Q100: {
                        labels: { en: { value: "Sinfonia Concertante in E-flat major" } },
                        descriptions: { en: { value: "work by Mozart" } },
                        claims: {
                            P31: [{ mainsnak: { datavalue: { value: { id: "Q207628" } } } }],
                            P86: [{ mainsnak: { datavalue: { value: { id: "Q254" } } } }],
                            P826: [{ mainsnak: { datavalue: { value: { id: "Q277" } } } }]
                        }
                    },
                    Q200: {
                        labels: { ko: { value: "신포니아 콘체르탄테 A장조" }, en: { value: "Sinfonia Concertante in A major" } },
                        descriptions: { en: { value: "composition by Johann Christian Bach" } },
                        claims: {
                            P31: [{ mainsnak: { datavalue: { value: { id: "Q105543609" } } } }],
                            P86: [{ mainsnak: { datavalue: { value: { id: "Q106641" } } } }],
                            P826: [{ mainsnak: { datavalue: { value: { id: "Q276" } } } }],
                            P571: [{ mainsnak: { datavalue: { value: { time: "+1775-00-00T00:00:00Z" } } } }]
                        }
                    }
                }
            };
        }
        if (url.includes("props=labels&")) {
            return {
                entities: {
                    Q254: { labels: { ko: { value: "모차르트" }, en: { value: "Wolfgang Amadeus Mozart" } } },
                    Q106641: { labels: { ko: { value: "요한 크리스티안 바흐" }, en: { value: "Johann Christian Bach" } } },
                    Q276: { labels: { en: { value: "A major" } } },
                    Q277: { labels: { en: { value: "E-flat major" } } },
                    Q207628: { labels: { en: { value: "musical composition" } } },
                    Q105543609: { labels: { ko: { value: "신포니아 콘체르탄테" }, en: { value: "sinfonia concertante" } } }
                }
            };
        }
        return null;
    };

    const res = await lookupWikidataWork(
        { composer: "Johann Christian Bach", work: "Rondo aus der Sinfonia Concertante A-Dur" },
        mockFetch
    );
    assert.ok(res);
    assert.equal(res.sourceName, "위키데이터");
    assert.equal(res.title, "신포니아 콘체르탄테 A장조");
    assert.match(res.summary, /요한 크리스티안 바흐/);
    assert.match(res.summary, /A장조/);
    assert.match(res.summary, /1775년 작곡/);

    // QID-pinned search must use haswbstatement:P86=Q7349 and return sitelinks directly
    assert.equal(await resolveComposerQid("Joseph Haydn"), "Q7349");
    const pinnedQueries = buildWikidataQueries({ composer: "Joseph Haydn", work: "Klavierkonzert G-Dur", composerQid: "Q7349" });
    assert.match(pinnedQueries[0], /haswbstatement:P86=Q7349/);
    const pinnedRes = await resolveWorkViaWikidataQid(
        { composer: "Joseph Haydn", work: "Klavierkonzert G-Dur" },
        async (url) => {
            if (url.includes("list=search")) {
                assert.match(decodeURIComponent(url), /haswbstatement:P86=Q7349/);
                return { query: { search: [{ title: "Q2991778", snippet: "keyboard concerto by Joseph Haydn" }] } };
            }
            if (url.includes("sitelinks")) {
                return {
                    entities: {
                        Q2991778: {
                            labels: { en: { value: "Keyboard Concerto in G major" } },
                            descriptions: { en: { value: "keyboard concerto by Joseph Haydn" } },
                            claims: {
                                P31: [{ mainsnak: { datavalue: { value: { id: "Q105543609" } } } }],
                                P86: [{ mainsnak: { datavalue: { value: { id: "Q7349" } } } }],
                                P826: [{ mainsnak: { datavalue: { value: { id: "Q275" } } } }]
                            },
                            sitelinks: { dewiki: { title: "Klavierkonzert Nr. 4 G-Dur (Joseph Haydn)" } }
                        }
                    }
                };
            }
            return {
                entities: {
                    Q7349: { labels: { ko: { value: "요제프 하이든" }, en: { value: "Joseph Haydn" } } },
                    Q275: { labels: { en: { value: "G major" } } },
                    Q105543609: { labels: { ko: { value: "협주곡" }, en: { value: "concerto" } } }
                }
            };
        }
    );
    assert.equal(pinnedRes?.qid, "Q2991778");
    assert.equal(pinnedRes?.sitelinks?.de, "Klavierkonzert Nr. 4 G-Dur (Joseph Haydn)");
});
