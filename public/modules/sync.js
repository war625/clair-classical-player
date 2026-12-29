// Nickname-based Upstash Redis profile sync helper with explicit rollback on failure.

export function createSyncPatchSnapshot(state) {
    return {
        hiddenVideos: [...state.hiddenVideos],
        favorites: [...state.favorites],
        customArtists: [...state.customArtists],
        checklist: [...state.checklist]
    };
}

export function restoreSyncPatchSnapshot(state, snapshot) {
    if (!snapshot) return;
    state.hiddenVideos = snapshot.hiddenVideos;
    state.favorites = snapshot.favorites;
    state.customArtists = snapshot.customArtists;
    state.checklist = snapshot.checklist;
}

export async function postSyncPatch({ nickname, patch, fetchImpl = fetch }) {
    const res = await fetchImpl("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...patch, nickname })
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok || !payload.data) {
        return {
            ok: false,
            error: payload.error || "서버 저장에 실패했습니다. 잠시 후 다시 시도해 주세요."
        };
    }
    return { ok: true, data: payload.data };
}
