import {useCallback, useEffect, useRef} from 'react';
import {Dialog as AstryxDialog, type DialogProps} from '@astryxdesign/core/Dialog';

export type {DialogProps};

/**
 * What the person does: once any of these happens while the dialog is open, the focus is theirs. A click without a
 * press (a screen reader's activation), a wheel's scroll, and any focus the watch didn't give (a script, an assistive
 * technology, a field's own autofocus) count too.
 */
const MOVES = ['keydown', 'pointerdown', 'input', 'click', 'wheel', 'focusin'] as const;

/**
 * How long after the opening a mark that comes later still takes the focus. A screen reader's virtual cursor and a
 * person only reading move no focus and send no event the page sees: past this a late field would pull them away from
 * where they read, so the watch ends.
 */
const LATE_FOCUS_MS = 10_000;

/** A field, as a box marked `data-autofocus` around one hands the focus to it. */
const FIELD = 'input:not([type="hidden"]):not(:disabled), textarea:not(:disabled), select:not(:disabled), [role="combobox"]:not([aria-disabled="true"])';

/**
 * What a mark gives the focus to: the marked element itself when it can take it (a field, a button, anything with a
 * `tabindex`), else, for a plain box around a field (such as `<div data-autofocus>` around a `TextInput` or a
 * `RadioList`), its checked radio or its first field.
 */
function autofocusTarget(mark: HTMLElement): HTMLElement | undefined {
  if (mark.matches(`${FIELD}, button, a[href], [tabindex]`)) return mark;
  const fields = [...mark.querySelectorAll<HTMLElement>(FIELD)].filter(usable);
  return fields.find(field => field.matches('input[type="radio"]:checked')) ?? fields[0];
}

/** Seen and reachable: drawn, not hidden from a screen reader, not inert, not taken out of the keyboard's order. */
function usable(element: HTMLElement) {
  return (
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === 'visible' &&
    !element.closest('[inert], [aria-hidden="true"]') &&
    !(element.matches(FIELD) && element.tabIndex < 0)
  );
}

/** The dialog's first usable mark: its own (not one of a closed dialog inside it), seen and reachable. */
function firstMark(dialog: HTMLDialogElement) {
  for (const mark of dialog.querySelectorAll<HTMLElement>('[data-autofocus]')) {
    if (mark.closest('dialog') !== dialog) continue;
    const target = autofocusTarget(mark);
    if (target && usable(target)) return target;
  }
  return undefined;
}

/**
 * A `[data-autofocus]` that comes after the dialog opened, such as a field drawn once a read has answered, takes the
 * focus as if it had been there at the opening, unless the person has acted first. Astryx focuses one only at the
 * opening, and a dialog still showing its skeleton then keeps the focus on itself, its title or a button.
 *
 * Watched with one `MutationObserver` on the dialog's own element while it is open; it stops at the first focus it
 * gives, at the person's first key, press, click, wheel or input anywhere in the page, at any focus it didn't give
 * itself, when the focus is somewhere the opening didn't put it, and `LATE_FOCUS_MS` (10 s) after the opening. Only a mark of its own that is seen and reachable
 * counts (not one in a closed dialog inside it, a hidden part, or under `inert` or `aria-hidden`). A field that never comes costs that observer only. It
 * also runs once at the opening, after Astryx, so a box marked `data-autofocus` there hands the focus to its field.
 */
function useLateAutofocus(box: {current: HTMLDialogElement | null}, isWatching: boolean) {
  useEffect(() => {
    const dialog = box.current;
    if (!isWatching || !dialog) return;
    // Astryx's own effect, in the child, has run: the opening has put the focus where it puts it.
    const opened = document.activeElement;
    // Where the focus may stand without anyone having moved it: where the opening put it, on the dialog, or nowhere
    // (its element was drawn anew). An element only a script can focus (tabindex -1, such as the dialog's title) too.
    const leftByOpening = (now: Element | null) =>
      !now || now === document.body || now === dialog || now === opened || (now instanceof HTMLElement && now.tabIndex < 0 && dialog.contains(now));
    let isDone = false;
    // While the watch itself gives the focus: the focus events that come with it are not the person's.
    let isPlacing = false;
    const observer = new MutationObserver(() => place());
    const timer = setTimeout(() => stop(), LATE_FOCUS_MS);
    const act = () => {
      if (!isPlacing) stop();
    };
    const stop = () => {
      if (isDone) return;
      isDone = true;
      clearTimeout(timer);
      observer.disconnect();
      for (const move of MOVES) document.removeEventListener(move, act, true);
    };
    const place = () => {
      if (isDone || !dialog.open) return;
      const now = document.activeElement;
      if (now instanceof HTMLElement && dialog.contains(now) && now.closest('[data-autofocus]')) return stop();
      if (!leftByOpening(now)) return stop();
      const target = firstMark(dialog);
      if (!target) return;
      isPlacing = true;
      try {
        target.focus();
      } finally {
        isPlacing = false;
      }
      // Taken (or handed on by the target, such as a box with a tabindex that gives it to its first choice): done.
      if (document.activeElement !== now) stop();
    };
    observer.observe(dialog, {subtree: true, childList: true, attributes: true, attributeFilter: ['data-autofocus', 'disabled', 'hidden', 'inert', 'class', 'style']});
    for (const move of MOVES) document.addEventListener(move, act, {capture: true, passive: true});
    place();
    return stop;
  }, [box, isWatching]);
}

/**
 * Astryx's `Dialog`, the same props and look, with one addition: the first `[data-autofocus]` that appears inside it
 * after it opened takes the focus, unless the person has already pressed, typed or moved the focus, within 10 seconds of the opening. A dialog whose
 * fields come after a read gets the same first focus as one whose fields are there at once.
 *
 * A plain box marked `data-autofocus` (such as `<div data-autofocus>` around a `TextInput` or a `RadioList`) gives the
 * focus to its checked radio or its first field, at the opening too. Mark a field that may come later that way, not
 * with Astryx's `hasAutoFocus`: that also sets React's `autoFocus`, which focuses the field whenever it mounts, also
 * after the person has acted.
 */
export function Dialog({ref, ...props}: DialogProps) {
  const box = useRef<HTMLDialogElement | null>(null);
  // The app's ref as Astryx would take it, a callback's cleanup included (React 19: called instead of `ref(null)`).
  const setRef = useCallback(
    (node: HTMLDialogElement | null) => {
      box.current = node;
      const cleanup = typeof ref === 'function' ? ref(node) : (ref && ((ref as {current: unknown}).current = node), undefined);
      return () => {
        box.current = null;
        if (typeof cleanup === 'function') cleanup();
        else if (typeof ref === 'function') ref(null);
        else if (ref) (ref as {current: unknown}).current = null;
      };
    },
    [ref],
  );
  useLateAutofocus(box, Boolean(props.isOpen) && !props.isInline);
  return <AstryxDialog {...props} ref={setRef} />;
}
