/** Shared motion constants aligned with DESIGN.md and review-animations STANDARDS.md. */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const TRANSITION_UI_ENTER = {
  duration: 0.2,
  ease: EASE_OUT,
} as const;

export const TRANSITION_UI_EXIT = {
  duration: 0.15,
  ease: EASE_OUT,
} as const;

export const TRANSITION_TAB = {
  duration: 0.16,
  ease: EASE_OUT,
} as const;

export const TRANSITION_MONTH = {
  duration: 0.18,
  ease: EASE_OUT,
} as const;

export const TRANSITION_PANEL_ENTER = {
  duration: 0.22,
  ease: EASE_OUT,
} as const;

export const TRANSITION_PANEL_EXIT = {
  duration: 0.16,
  ease: EASE_OUT,
} as const;

/** Lightweight tracker so keyboard-submitted task quick-adds skip entry motion. */
let lastQuickAddWasKeyboard = false;

export function markNextTaskAddSource(viaKeyboard: boolean): void {
  lastQuickAddWasKeyboard = viaKeyboard;
}

export function consumeLastTaskAddWasKeyboard(): boolean {
  const val = lastQuickAddWasKeyboard;
  lastQuickAddWasKeyboard = false;
  return val;
}
