// Renders the 📚 배움 hub inside 내 보관함:
// ✨ 입문 | 🕰 시대 흐름 | 📘 제목·기초 | 🎼 악기 배치 | 🌳 계보도 | ✅ 명곡 정복
import {
    BEGINNER_ROADMAP,
    BEGINNER_FAQS,
    TITLE_DECODER_EXAMPLES,
    LEARN_QUIZ_QUESTIONS,
    HISTORY_ERAS,
    BASICS_CARDS,
    ORCHESTRA_FAMILIES,
    ORCHESTRA_SECTIONS,
    COMPOSER_LINEAGES
} from "../learnData.js?v=3";
import { escapeHtml, escapeAttr } from "./utils.js?v=1";
import { renderGlossaryHighlightedHtml } from "./glossary.js?v=1";

export const LEARN_SUBTABS = [
    { id: "start", label: "✨ 입문" },
    { id: "history", label: "🕰 시대 흐름" },
    { id: "basics", label: "📘 제목·기초" },
    { id: "orchestra", label: "🎼 악기 배치" },
    { id: "lineage", label: "🌳 계보도" },
    { id: "checklist", label: "✅ 명곡 정복" }
];

// Lightweight UI-only interactive state for the Learn hub
const uiState = {
    openFaqId: BEGINNER_FAQS[0]?.id || "",
    quizIndex: 0,
    quizSelected: null,
    quizCorrectCount: 0,
    quizAnsweredIds: new Set(),
    activeEraId: "baroque",
    showAllEras: false,
    decoderExampleId: TITLE_DECODER_EXAMPLES[0]?.id || "",
    decoderPartIdx: 0,
    openBasicsId: BASICS_CARDS[0]?.id || ""
};

export function renderLearnHub(container, state, callbacks) {
    container.innerHTML = "";
    const activeTab = state.learnTab || "start";

    const nav = document.createElement("div");
    nav.className = "learn-subnav";
    nav.setAttribute("role", "tablist");
    nav.setAttribute("aria-label", "클래식 배움 주제 선택");
    LEARN_SUBTABS.forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        const active = activeTab === tab.id;
        btn.className = `learn-subtab-btn${active ? " active" : ""}`;
        btn.setAttribute("aria-selected", String(active));
        btn.textContent = tab.label;
        btn.addEventListener("click", () => callbacks.onChangeLearnTab(tab.id));
        nav.appendChild(btn);
    });
    if (callbacks.onOpenGlossaryModal) {
        const dictBtn = document.createElement("button");
        dictBtn.type = "button";
        dictBtn.className = "learn-dict-btn";
        dictBtn.textContent = "📚 용어 사전";
        dictBtn.addEventListener("click", () => callbacks.onOpenGlossaryModal());
        nav.appendChild(dictBtn);
    }
    container.appendChild(nav);

    const body = document.createElement("div");
    body.className = "learn-body";
    container.appendChild(body);

    const rerender = () => renderLearnHub(container, state, callbacks);

    if (activeTab === "checklist") {
        callbacks.renderChecklist(body);
        return;
    }
    if (activeTab === "basics") {
        renderBasics(body, callbacks, rerender);
        bindGlossaryClicks(body, callbacks.onOpenGlossaryTerm);
        return;
    }
    if (activeTab === "orchestra") {
        renderOrchestraMap(body, state, callbacks);
        return;
    }
    if (activeTab === "lineage") {
        renderLineage(body, callbacks);
        return;
    }
    if (activeTab === "history") {
        renderHistory(body, callbacks, rerender);
        bindGlossaryClicks(body, callbacks.onOpenGlossaryTerm);
        return;
    }
    renderStartGuide(body, callbacks, rerender);
    bindGlossaryClicks(body, callbacks.onOpenGlossaryTerm);
}

function bindGlossaryClicks(root, onOpenTerm) {
    if (!onOpenTerm) return;
    root.addEventListener("click", (e) => {
        const btn = e.target.closest(".glossary-term");
        if (!btn) return;
        onOpenTerm(btn.dataset.term || "");
    });
}

function triggerListening(listening, callbacks) {
    if (!listening) return;
    if (listening.archiveId) {
        callbacks.onPlayArchive(listening.archiveId);
    } else {
        callbacks.onPlaySearch({ composer: listening.composer || "", q: listening.q || "" });
    }
}

// === 1. ✨ 입문 (3단계 로드맵 + 초보자 Q&A + 인터랙티브 퀴즈) ===
function renderStartGuide(root, callbacks, rerender) {
    // 1) 3-step roadmap
    const hero = document.createElement("section");
    hero.className = "learn-card learn-hero-card";
    hero.innerHTML = `
        <div class="learn-hero-top">
            <div>
                <span class="learn-kicker">5분 만에 감 잡는 클래식</span>
                <h4 class="learn-hero-title">어려운 이론 없이, 들으면서 쉽게 시작해 보세요</h4>
            </div>
        </div>
        <div class="learn-roadmap-grid">
            ${BEGINNER_ROADMAP.map((r) => `
                <button type="button" class="roadmap-step-card" data-jump-tab="${escapeAttr(r.targetTab)}">
                    <div class="roadmap-step-head">
                        <span class="roadmap-step-badge">STEP ${r.step}</span>
                        <span class="roadmap-step-icon">${escapeHtml(r.icon)}</span>
                    </div>
                    <strong class="roadmap-step-title">${escapeHtml(r.title)}</strong>
                    <p class="roadmap-step-desc">${escapeHtml(r.desc)}</p>
                    <span class="roadmap-step-cta">바로 보러 가기 →</span>
                </button>
            `).join("")}
        </div>
    `;
    hero.querySelectorAll("[data-jump-tab]").forEach((btn) => {
        btn.addEventListener("click", () => callbacks.onChangeLearnTab(btn.dataset.jumpTab));
    });
    root.appendChild(hero);

    // 2) Interactive Mini Quiz
    const qData = LEARN_QUIZ_QUESTIONS[uiState.quizIndex % LEARN_QUIZ_QUESTIONS.length];
    const isAnswered = uiState.quizSelected !== null;
    const isCorrect = uiState.quizSelected === qData.answer;

    const quizCard = document.createElement("section");
    quizCard.className = "learn-card learn-quiz-card";
    quizCard.innerHTML = `
        <div class="learn-section-head">
            <div>
                <span class="learn-kicker">재미로 풀어 보는 감상 퀴즈</span>
                <h4 class="learn-card-title">🎯 클래식 상식 퀴즈 (${uiState.quizIndex + 1} / ${LEARN_QUIZ_QUESTIONS.length})</h4>
            </div>
            <span class="quiz-score-pill">맞힌 문제 ${uiState.quizCorrectCount}</span>
        </div>
        <p class="quiz-question">${escapeHtml(qData.question)}</p>
        <div class="quiz-options">
            ${qData.options.map((opt, idx) => {
                let cls = "quiz-opt-btn";
                if (isAnswered) {
                    if (idx === qData.answer) cls += " is-correct";
                    else if (idx === uiState.quizSelected) cls += " is-wrong";
                }
                return `<button type="button" class="${cls}" data-quiz-opt="${idx}"${isAnswered ? " disabled" : ""}>${idx + 1}. ${escapeHtml(opt)}</button>`;
            }).join("")}
        </div>
        ${isAnswered ? `
            <div class="quiz-feedback ${isCorrect ? "ok" : "miss"}">
                <strong>${isCorrect ? "⭕ 정답입니다!" : "💡 아쉽지만 이렇게 기억해 보세요"}</strong>
                <p>${renderGlossaryHighlightedHtml(qData.explain)}</p>
                <div class="quiz-feedback-actions">
                    <button type="button" class="learn-chip is-archive" id="quizListenBtn">🏛 ${escapeHtml(qData.listening.label)} 듣기</button>
                    <button type="button" class="btn-primary btn-xs" id="quizNextBtn">다음 문제 →</button>
                </div>
            </div>
        ` : ""}
    `;
    quizCard.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const idx = Number(btn.dataset.quizOpt);
            uiState.quizSelected = idx;
            if (idx === qData.answer && !uiState.quizAnsweredIds.has(qData.id)) {
                uiState.quizCorrectCount++;
            }
            uiState.quizAnsweredIds.add(qData.id);
            rerender();
        });
    });
    quizCard.querySelector("#quizListenBtn")?.addEventListener("click", () => triggerListening(qData.listening, callbacks));
    quizCard.querySelector("#quizNextBtn")?.addEventListener("click", () => {
        uiState.quizIndex = (uiState.quizIndex + 1) % LEARN_QUIZ_QUESTIONS.length;
        uiState.quizSelected = null;
        rerender();
    });
    root.appendChild(quizCard);

    // 3) Beginner Q&A Accordion
    const faqCard = document.createElement("section");
    faqCard.className = "learn-card";
    faqCard.innerHTML = `
        <span class="learn-kicker">처음 들을 때 가장 궁금한 질문</span>
        <h4 class="learn-card-title">💬 초보자 Q&amp;A 5선</h4>
        <div class="learn-accordion-list"></div>
    `;
    const faqList = faqCard.querySelector(".learn-accordion-list");
    BEGINNER_FAQS.forEach((item) => {
        const isOpen = uiState.openFaqId === item.id;
        const row = document.createElement("div");
        row.className = `learn-acc-item${isOpen ? " open" : ""}`;
        row.innerHTML = `
            <button type="button" class="learn-acc-head" aria-expanded="${String(isOpen)}">
                <span>Q. ${escapeHtml(item.q)}</span>
                <span class="learn-acc-arrow">${isOpen ? "▴" : "▾"}</span>
            </button>
            <div class="learn-acc-body"${isOpen ? "" : " hidden"}>
                <p>${renderGlossaryHighlightedHtml(item.a)}</p>
                ${item.listening ? `<button type="button" class="learn-chip is-archive faq-listen-btn">🏛 ${escapeHtml(item.listening.label)}</button>` : ""}
            </div>
        `;
        row.querySelector(".learn-acc-head").addEventListener("click", () => {
            uiState.openFaqId = isOpen ? "" : item.id;
            rerender();
        });
        row.querySelector(".faq-listen-btn")?.addEventListener("click", () => triggerListening(item.listening, callbacks));
        faqList.appendChild(row);
    });
    root.appendChild(faqCard);
}

// === 2. 🕰 시대 흐름 (5시대 가로 네비게이션 + 한 줄 비유 + 3초 귀로 구분 팁) ===
function renderEraCard(era, idx, callbacks) {
    const card = document.createElement("article");
    card.className = "learn-card era-card";
    card.innerHTML = `
        <div class="era-head">
            <span class="era-index">${idx + 1}</span>
            <div class="era-head-text">
                <span class="era-period">${escapeHtml(era.period)}</span>
                <h4 class="era-title">${escapeHtml(era.title)}</h4>
                <p class="era-subtitle">${escapeHtml(era.subtitle)}</p>
            </div>
            <button type="button" class="btn-ghost btn-xs era-wiki-btn">위키 ↗</button>
        </div>
        ${era.analogy ? `<div class="era-analogy">🎨 <strong>한 줄 비유:</strong> ${escapeHtml(era.analogy)}</div>` : ""}
        ${era.earCue ? `<div class="era-earcue">👂 <strong>귀로 구분하는 3초 힌트:</strong> ${escapeHtml(era.earCue)}</div>` : ""}
        <div class="era-change"><strong>핵심 변화</strong> ${renderGlossaryHighlightedHtml(era.change)}</div>
        <ul class="learn-points">
            ${era.points.map((p) => `<li>${renderGlossaryHighlightedHtml(p)}</li>`).join("")}
        </ul>
        <div class="era-row">
            <span class="era-row-label">대표 작곡가</span>
            <div class="era-chips composers"></div>
        </div>
        <div class="era-row">
            <span class="era-row-label">바로 듣기</span>
            <div class="era-chips listenings"></div>
        </div>
    `;
    card.querySelector(".era-wiki-btn").addEventListener("click", () => {
        window.open(`https://ko.wikipedia.org/wiki/${encodeURIComponent(era.wikiQuery)}`, "_blank", "noopener,noreferrer");
    });

    const compWrap = card.querySelector(".era-chips.composers");
    era.composers.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "learn-chip";
        btn.textContent = c.nameKo;
        btn.addEventListener("click", () => callbacks.onPlaySearch({ composer: c.composer, q: c.q }));
        compWrap.appendChild(btn);
    });

    const listenWrap = card.querySelector(".era-chips.listenings");
    era.listenings.forEach((l) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `learn-chip${l.archiveId ? " is-archive" : ""}`;
        btn.textContent = l.archiveId ? `🏛 ${l.label}` : `▶ ${l.label}`;
        btn.addEventListener("click", () => triggerListening(l, callbacks));
        listenWrap.appendChild(btn);
    });
    return card;
}

function renderHistory(root, callbacks, rerender) {
    const stepBar = document.createElement("div");
    stepBar.className = "learn-card era-stepper-card";
    stepBar.innerHTML = `
        <div class="learn-section-head">
            <div>
                <span class="learn-kicker">한 시대씩 가볍게 넘겨 보세요</span>
                <h4 class="learn-card-title">🕰 서양 클래식 5대 시대 흐름</h4>
            </div>
            <button type="button" class="btn-ghost btn-xs" id="eraViewModeBtn">${uiState.showAllEras ? "한 시대씩 보기" : "5시대 한눈에 보기"}</button>
        </div>
        <div class="era-stepper-pills">
            ${HISTORY_ERAS.map((era, idx) => `
                <button type="button" class="era-pill-btn${!uiState.showAllEras && uiState.activeEraId === era.id ? " active" : ""}" data-era-id="${escapeAttr(era.id)}">
                    <span class="era-pill-num">${idx + 1}</span>
                    <span>${escapeHtml(era.title)}</span>
                </button>
            `).join("")}
        </div>
    `;
    stepBar.querySelector("#eraViewModeBtn").addEventListener("click", () => {
        uiState.showAllEras = !uiState.showAllEras;
        rerender();
    });
    stepBar.querySelectorAll("[data-era-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            uiState.activeEraId = btn.dataset.eraId;
            uiState.showAllEras = false;
            rerender();
        });
    });
    root.appendChild(stepBar);

    const timeline = document.createElement("div");
    timeline.className = "learn-timeline";
    if (uiState.showAllEras) {
        HISTORY_ERAS.forEach((era, idx) => timeline.appendChild(renderEraCard(era, idx, callbacks)));
    } else {
        const activeIdx = Math.max(0, HISTORY_ERAS.findIndex((e) => e.id === uiState.activeEraId));
        const era = HISTORY_ERAS[activeIdx];
        timeline.appendChild(renderEraCard(era, activeIdx, callbacks));

        const pager = document.createElement("div");
        pager.className = "era-pager";
        const prevEra = activeIdx > 0 ? HISTORY_ERAS[activeIdx - 1] : null;
        const nextEra = activeIdx < HISTORY_ERAS.length - 1 ? HISTORY_ERAS[activeIdx + 1] : null;
        pager.innerHTML = `
            <button type="button" class="btn-ghost btn-xs" id="eraPrevBtn"${prevEra ? "" : " disabled"}>← ${prevEra ? escapeHtml(prevEra.title) : "첫 시대"}</button>
            <span class="era-pager-pos">${activeIdx + 1} / ${HISTORY_ERAS.length}</span>
            <button type="button" class="btn-primary btn-xs" id="eraNextBtn"${nextEra ? "" : " disabled"}>${nextEra ? `${escapeHtml(nextEra.title)} →` : "마지막 시대"}</button>
        `;
        pager.querySelector("#eraPrevBtn")?.addEventListener("click", () => {
            if (!prevEra) return;
            uiState.activeEraId = prevEra.id;
            rerender();
        });
        pager.querySelector("#eraNextBtn")?.addEventListener("click", () => {
            if (!nextEra) return;
            uiState.activeEraId = nextEra.id;
            rerender();
        });
        timeline.appendChild(pager);
    }
    root.appendChild(timeline);
}

// === 3. 📘 제목·기초 (인터랙티브 제목 해부기 + 접고 펼치는 6대 기초 카드) ===
function renderBasics(root, callbacks, rerender) {
    // Interactive Title Decoder
    const activeEx = TITLE_DECODER_EXAMPLES.find((e) => e.id === uiState.decoderExampleId) || TITLE_DECODER_EXAMPLES[0];
    const partIdx = Math.min(uiState.decoderPartIdx, activeEx.parts.length - 1);
    const activePart = activeEx.parts[partIdx];

    const decoder = document.createElement("section");
    decoder.className = "learn-card decoder-card";
    decoder.innerHTML = `
        <div class="learn-section-head">
            <div>
                <span class="learn-kicker">단어를 눌러 뜻을 바로 확인하세요</span>
                <h4 class="learn-card-title">🔍 클래식 제목 해부기</h4>
            </div>
            <button type="button" class="learn-chip is-archive" id="decoderListenBtn">🏛 ${escapeHtml(activeEx.listening.label)}</button>
        </div>
        <div class="decoder-example-tabs">
            ${TITLE_DECODER_EXAMPLES.map((ex) => `
                <button type="button" class="decoder-ex-btn${ex.id === activeEx.id ? " active" : ""}" data-ex-id="${escapeAttr(ex.id)}">${escapeHtml(ex.label)}</button>
            `).join("")}
        </div>
        <div class="decoder-tokens" role="tablist" aria-label="제목 구성 요소 선택">
            ${activeEx.parts.map((p, idx) => `
                <button type="button" class="decoder-token${idx === partIdx ? " active" : ""}" data-part-idx="${idx}" style="--tok-color:${p.color}">
                    <small>${escapeHtml(p.role)}</small>
                    <strong>${escapeHtml(p.text)}</strong>
                </button>
            `).join("")}
        </div>
        <div class="decoder-explain" style="--tok-color:${activePart.color}">
            <span class="decoder-explain-badge">${escapeHtml(activePart.role)}</span>
            <strong>${escapeHtml(activePart.text)}</strong>
            <p>${renderGlossaryHighlightedHtml(activePart.explain)}</p>
        </div>
    `;
    decoder.querySelector("#decoderListenBtn")?.addEventListener("click", () => triggerListening(activeEx.listening, callbacks));
    decoder.querySelectorAll("[data-ex-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            uiState.decoderExampleId = btn.dataset.exId;
            uiState.decoderPartIdx = 0;
            rerender();
        });
    });
    decoder.querySelectorAll("[data-part-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
            uiState.decoderPartIdx = Number(btn.dataset.partIdx);
            rerender();
        });
    });
    root.appendChild(decoder);

    // Collapsible Basics Cards (no overwhelming wall of text!)
    const grid = document.createElement("div");
    grid.className = "learn-basics-list";
    BASICS_CARDS.forEach((cardData) => {
        const isOpen = uiState.openBasicsId === cardData.id;
        const card = document.createElement("article");
        card.className = `learn-card basics-acc-card${isOpen ? " open" : ""}`;
        const tableHtml = cardData.table
            ? `<div class="learn-table-wrap"><table class="learn-table">
                <thead><tr>${cardData.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead>
                <tbody>${cardData.table.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<strong>${escapeHtml(c)}</strong>` : renderGlossaryHighlightedHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody>
              </table></div>`
            : "";
        const pointsHtml = cardData.points
            ? `<ul class="learn-points">${cardData.points.map((p) => `<li>${renderGlossaryHighlightedHtml(p)}</li>`).join("")}</ul>`
            : "";
        card.innerHTML = `
            <button type="button" class="basics-acc-head" aria-expanded="${String(isOpen)}">
                <div class="basics-acc-head-text">
                    <h4 class="learn-card-title">${escapeHtml(cardData.icon)} ${escapeHtml(cardData.title)}</h4>
                    ${cardData.oneLiner ? `<p class="basics-oneliner">${escapeHtml(cardData.oneLiner)}</p>` : ""}
                </div>
                <span class="learn-acc-arrow">${isOpen ? "▴" : "▾"}</span>
            </button>
            <div class="basics-acc-body"${isOpen ? "" : " hidden"}>
                <p class="learn-card-summary">${renderGlossaryHighlightedHtml(cardData.summary)}</p>
                ${tableHtml}
                ${pointsHtml}
                ${cardData.tip ? `<div class="learn-tip">💡 ${renderGlossaryHighlightedHtml(cardData.tip)}</div>` : ""}
                ${cardData.listening ? `<div class="basics-listen-row"><button type="button" class="learn-chip is-archive basics-listen-btn">🏛 ${escapeHtml(cardData.listening.label)}</button></div>` : ""}
            </div>
        `;
        card.querySelector(".basics-acc-head").addEventListener("click", () => {
            uiState.openBasicsId = isOpen ? "" : cardData.id;
            rerender();
        });
        card.querySelector(".basics-listen-btn")?.addEventListener("click", () => triggerListening(cardData.listening, callbacks));
        grid.appendChild(card);
    });
    root.appendChild(grid);
}

// === 4. 🎼 악기 배치 (SVG 무대 + 모바일 원탭 칩 + 쉬운 별명) ===
function renderOrchestraMap(root, state, callbacks) {
    const selectedId = state.selectedOrchSectionId || "violin1";
    const selected = ORCHESTRA_SECTIONS.find((s) => s.id === selectedId) || ORCHESTRA_SECTIONS[0];
    const famMap = new Map(ORCHESTRA_FAMILIES.map((f) => [f.id, f]));

    const wrap = document.createElement("div");
    wrap.className = "orch-map-wrap";

    const legend = ORCHESTRA_FAMILIES.map(
        (f) => `<span class="orch-legend-item"><i style="background:${f.color}"></i>${escapeHtml(f.label)}</span>`
    ).join("");

    const shapesHtml = ORCHESTRA_SECTIONS.map((sec) => {
        const fam = famMap.get(sec.family) || ORCHESTRA_FAMILIES[0];
        const isSel = sec.id === selected.id;
        return `
            <g class="orch-zone${isSel ? " selected" : ""}" data-orch-id="${escapeAttr(sec.id)}" role="button" tabindex="0" aria-label="${escapeAttr(sec.name)}">
                <path d="${sec.path}" fill="${isSel ? fam.color : fam.bg}" stroke="${fam.color}" stroke-width="${isSel ? 3 : 1.5}" />
                <text x="${sec.lx}" y="${sec.ly}" text-anchor="middle" dominant-baseline="middle" fill="${isSel ? "#ffffff" : "#2b2520"}" font-size="${sec.id === "woodwinds" || sec.id === "percussion" || sec.id === "brass" || sec.id === "conductor" ? 11 : 10.5}" font-weight="700">${escapeHtml(sec.short || sec.name)}</text>
            </g>
        `;
    }).join("");

    const quickChipsHtml = ORCHESTRA_SECTIONS.map((sec) => {
        const isSel = sec.id === selected.id;
        return `<button type="button" class="orch-quick-chip${isSel ? " active" : ""}" data-orch-chip="${escapeAttr(sec.id)}">${escapeHtml(sec.short || sec.name)}</button>`;
    }).join("");

    const selFam = famMap.get(selected.family) || ORCHESTRA_FAMILIES[0];

    wrap.innerHTML = `
        <div class="learn-card orch-stage-card">
            <div class="orch-stage-head">
                <h4>🎼 오케스트라 악기 배치도</h4>
                <span class="orch-hint">무대 구역이나 아래 버튼을 눌러 소리를 들어 보세요</span>
            </div>
            <div class="orch-legend">${legend}</div>
            <svg viewBox="0 0 600 280" class="orch-svg" aria-label="오케스트라 무대 배치도">
                <rect x="10" y="10" width="580" height="260" rx="18" fill="#fbf8f3" stroke="#e0d6c7" />
                ${shapesHtml}
                <text x="300" y="264" text-anchor="middle" fill="#8b7d6d" font-size="11" font-weight="700">객석 방향 ▼</text>
            </svg>
            <div class="orch-quick-chips">${quickChipsHtml}</div>
        </div>
        <div class="learn-card orch-detail-card">
            <div class="orch-detail-head">
                <span class="orch-family-pill" style="background:${selFam.bg}; color:${selFam.color}; border-color:${selFam.color}40;">${escapeHtml(selFam.label)} · ${escapeHtml(selected.count)}</span>
                <h4>${escapeHtml(selected.name)}</h4>
                ${selected.nickname ? `<p class="orch-nickname">✨ ${escapeHtml(selected.nickname)}</p>` : ""}
            </div>
            <p class="orch-detail-text"><strong>무대 역할:</strong> ${escapeHtml(selected.role)}</p>
            <p class="orch-detail-text"><strong>소리 특징:</strong> ${escapeHtml(selected.sound)}</p>
            <div class="orch-detail-actions">
                <button type="button" class="course-play-btn is-archive" id="orchListenBtn">🏛 ${escapeHtml(selected.listening.label)} 듣기</button>
            </div>
        </div>
    `;

    wrap.querySelectorAll(".orch-zone").forEach((g) => {
        const activate = () => callbacks.onSelectOrchSection(g.dataset.orchId);
        g.addEventListener("click", activate);
        g.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                activate();
            }
        });
    });

    wrap.querySelectorAll("[data-orch-chip]").forEach((btn) => {
        btn.addEventListener("click", () => callbacks.onSelectOrchSection(btn.dataset.orchChip));
    });

    wrap.querySelector("#orchListenBtn")?.addEventListener("click", () => triggerListening(selected.listening, callbacks));

    root.appendChild(wrap);
}

// === 5. 🌳 계보도 ===
function renderLineage(root, callbacks) {
    const wrap = document.createElement("div");
    wrap.className = "lineage-list";
    COMPOSER_LINEAGES.forEach((tree) => {
        const card = document.createElement("article");
        card.className = "learn-card";
        card.innerHTML = `
            <span class="learn-kicker">작곡가를 누르면 대표곡이 바로 검색됩니다</span>
            <h4 class="learn-card-title">${escapeHtml(tree.title)}</h4>
            <p class="learn-card-summary">${escapeHtml(tree.desc)}</p>
            <div class="lineage-chain"></div>
        `;
        const chain = card.querySelector(".lineage-chain");
        tree.nodes.forEach((node, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "lineage-node";
            btn.innerHTML = `
                <span class="lineage-era">${escapeHtml(node.era)}</span>
                <strong class="lineage-name">${escapeHtml(node.nameKo)}</strong>
                <span class="lineage-note">${escapeHtml(node.note)}</span>
            `;
            btn.addEventListener("click", () => callbacks.onPlaySearch({ composer: node.composer, q: node.q }));
            chain.appendChild(btn);

            if (idx < tree.nodes.length - 1) {
                const arrow = document.createElement("span");
                arrow.className = "lineage-arrow";
                arrow.setAttribute("aria-hidden", "true");
                arrow.textContent = "→";
                chain.appendChild(arrow);
            }
        });
        wrap.appendChild(card);
    });
    root.appendChild(wrap);
}
