import { PT_HINT_STORAGE_KEY } from "@/domain/pt-hint";

/**
 * Whether this browser is done with the PT hint: it has been shown once, dismissed, or the visitor
 * switched locale. Storage can be blocked (private modes, strict settings): then the answer is
 * "no", and the hint shows again next visit, as spec §2.2 allows. Nothing breaks.
 */
export function isPtHintDone(): boolean {
  try {
    return localStorage.getItem(PT_HINT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function markPtHintDone(): void {
  try {
    localStorage.setItem(PT_HINT_STORAGE_KEY, "1");
  } catch {
    // Storage blocked: the hint comes back next visit, which the spec accepts.
  }
}
