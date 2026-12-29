// Renders the 📚 배움 hub inside 내 보관함:
// 🕰 역사 | 📘 기초 | 🎼 악기 배치 (interactive SVG) | 🌳 계보도 | ✅ 명곡 정복
import {
    HISTORY_ERAS,
    BASICS_CARDS,
    ORCHESTRA_FAMILIES,
    ORCHESTRA_SECTIONS,
    COMPOSER_LINEAGES
} from "../learnData.js?v=1";
import { escapeHtml, escapeAttr } from "./utils.js?v=1";
import { renderGlossaryHighlightedHtml } from "./glossary.js?v=1";

export const LEARN_SUBTABS = [
    { id: "history", label: "🕰 역사" },
    { id: "basics", label: "📘 기초" },
    { id: "orchestra", label: "🎼 악기 배치" },
    { id: "lineage", label: "🌳 계보도" },
    { id: "checklist", label: "✅ 명곡 정복" }
];

export function renderLearnHub(container, state, callbacks) {
    container.innerHTML = "";

    const nav = document.createElement("div");
    nav.className = "learn-subnav";
    nav.setAttribute("role", "tablist");
    nav.setAttribute("aria-label", "클래식 배움 주제 선택");
    LEARN_SUBTABS.forEach((tab) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        const active = state.learnTab === tab.id;
        btn.className = `learn-subtab-btn${active ? " active" : ""}`;
        btn.setAttribute("aria-selected", String(active));
        btn.textContent = tab.label;
        btn.addEventListener("click", () => callbacks.onChangeLearnTab(tab.id));
        nav.appendChild(btn);
    });
    container.appendChild(nav);

    const body = document.createElement("div");
    body.className = "learn-body";
    container.appendChild(body);

    if (state.learnTab === "checklist") {
        callbacks.renderChecklist(body);
        return;
    }
    if (state.learnTab === "basics") {
        renderBasics(body);
        bindGlossaryClicks(body, callbacks.onOpenGlossaryTerm);
        return;
    }
    if (state.learnTab === "orchestra") {
        renderOrchestraMap(body, state, callbacks);
        return;
    }
    if (state.learnTab === "lineage") {
        renderLineage(body, callbacks);
        return;
    }
    renderHistory(body, callbacks);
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

function renderHistory(root, callbacks) {
    const timeline = document.createElement("div");
    timeline.className = "learn-timeline";
    HISTORY_ERAS.forEach((era, idx) => {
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
            btn.addEventListener("click", () => {
                if (l.archiveId) {
                    callbacks.onPlayArchive(l.archiveId);
                } else {
                    callbacks.onPlaySearch({ composer: "", q: l.q });
                }
            });
            listenWrap.appendChild(btn);
        });

        timeline.appendChild(card);
    });
    root.appendChild(timeline);
}

function renderBasics(root) {
    const grid = document.createElement("div");
    grid.className = "learn-basics-list";
    BASICS_CARDS.forEach((cardData) => {
        const card = document.createElement("article");
        card.className = "learn-card";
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
            <h4 class="learn-card-title">${escapeHtml(cardData.icon)} ${escapeHtml(cardData.title)}</h4>
            <p class="learn-card-summary">${renderGlossaryHighlightedHtml(cardData.summary)}</p>
            ${tableHtml}
            ${pointsHtml}
            ${cardData.tip ? `<div class="learn-tip">💡 ${renderGlossaryHighlightedHtml(cardData.tip)}</div>` : ""}
        `;
        grid.appendChild(card);
    });
    root.appendChild(grid);
}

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

    const selFam = famMap.get(selected.family) || ORCHESTRA_FAMILIES[0];

    wrap.innerHTML = `
        <div class="learn-card orch-stage-card">
            <div class="orch-stage-head">
                <h4>🎼 오케스트라 악기 배치도</h4>
                <span class="orch-hint">구역을 눌러 역할과 소리를 확인하세요</span>
            </div>
            <div class="orch-legend">${legend}</div>
            <svg viewBox="0 0 600 280" class="orch-svg" aria-label="오케스트라 무대 배치도">
                <rect x="10" y="10" width="580" height="260" rx="18" fill="#fbf8f3" stroke="#e0d6c7" />
                ${shapesHtml}
                <text x="300" y="264" text-anchor="middle" fill="#8b7d6d" font-size="11" font-weight="700">객석 방향 ▼</text>
            </svg>
        </div>
        <div class="learn-card orch-detail-card">
            <div class="orch-detail-head">
                <span class="orch-family-pill" style="background:${selFam.bg}; color:${selFam.color}; border-color:${selFam.color}40;">${escapeHtml(selFam.label)} · ${escapeHtml(selected.count)}</span>
                <h4>${escapeHtml(selected.name)}</h4>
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

    wrap.querySelector("#orchListenBtn")?.addEventListener("click", () => {
        const l = selected.listening;
        if (l.archiveId) {
            callbacks.onPlayArchive(l.archiveId);
        } else {
            callbacks.onPlaySearch({ composer: l.composer, q: l.q });
        }
    });

    root.appendChild(wrap);
}

function renderLineage(root, callbacks) {
    const wrap = document.createElement("div");
    wrap.className = "lineage-list";
    COMPOSER_LINEAGES.forEach((tree) => {
        const card = document.createElement("article");
        card.className = "learn-card";
        card.innerHTML = `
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
