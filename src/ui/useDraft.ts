/** Block-workspace drafts live in localStorage (small, per profile + level; never required for correctness). */
const key = (profileId: string, levelId: string) => `rako.draft.${profileId}.${levelId}`;
export function loadDraft(profileId: string, levelId: string): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(key(profileId, levelId));
    return raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
export function saveDraft(profileId: string, levelId: string, state: Record<string, unknown>) {
  try {
    localStorage.setItem(key(profileId, levelId), JSON.stringify(state));
  } catch {
    /* quota or blocked: drafts are best-effort */
  }
}
export function clearDraft(profileId: string, levelId: string) {
  try {
    localStorage.removeItem(key(profileId, levelId));
  } catch {
    /* ignore */
  }
}
