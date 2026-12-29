// Renders YouTube movement/chapter jump pills parsed from video description (0 extra API quota).
import { escapeHtml } from "./utils.js?v=1";

export function renderChaptersCard(cardEl, listEl, track, onSeek) {
    if (!cardEl || !listEl) return;
    const chapters = Array.isArray(track?.chapters) ? track.chapters : [];
    if (chapters.length < 2) {
        cardEl.hidden = true;
        listEl.innerHTML = "";
        return;
    }
    listEl.innerHTML = "";
    chapters.forEach((ch) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chapter-chip";
        btn.title = `${ch.timeLabel} 위치로 이동`;
        btn.innerHTML = `<span class="chapter-time">${escapeHtml(ch.timeLabel)}</span><span class="chapter-label">${escapeHtml(ch.label)}</span>`;
        btn.addEventListener("click", () => onSeek(Number(ch.seconds) || 0, ch));
        listEl.appendChild(btn);
    });
    cardEl.hidden = false;
}
