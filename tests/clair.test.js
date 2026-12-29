import test from "node:test";
import assert from "node:assert/strict";

import { extractYouTubeChapters, formatChapterTime } from "../api/_chapters.js";
import { extractYouTubeCredits } from "../api/_credits.js";
import syncHandler from "../api/sync.js";
import { RADIO_STATIONS, FEATURED_ARCHIVE_ALBUMS } from "../public/audioSources.js";
import { MOOD_CURATIONS, CLASSICAL_GLOSSARY, STUDY_COURSES } from "../public/studyData.js";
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

test("extractYouTubeCredits extracts orchestra, conductor, and soloist from description", () => {
    const credits = extractYouTubeCredits(
        "Beethoven: Symphony No. 9",
        "Classical Hall",
        "Performed by Berliner Philharmoniker conducted by Herbert von Karajan."
    );
    assert.match(credits.orchestra, /베를린/);
    assert.match(credits.conductor, /카라얀/);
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
