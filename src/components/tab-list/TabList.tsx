import {useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref} from 'react';
import {createPortal} from 'react-dom';
import {TabList as AstryxTabList, type TabListProps as AstryxTabListProps} from '@astryxdesign/core/TabList';
import './tab-list.css';

export interface TabListProps extends AstryxTabListProps {
  /**
   * One item, a `Tab`, held at the end of the row, outside the part that scrolls: while the other tabs are wider than
   * the row, they scroll under the row's fade and arrow, which end before it, and it stays in sight (such as a tab
   * with a number of things waiting). It is the last tab for the keyboard (the arrow keys and End reach it in order,
   * the row is still one stop of the Tab key) and, with `role="tablist"`, one of the tablist's tabs. Left unset, the
   * row is Astryx's as it was.
   */
  pinnedEnd?: ReactNode;
}

const useLayoutEffectOnClient = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Astryx's stops in a row: every tab and every tab menu's button. */
const STOP = '[data-tab-value],[data-tab-menu]';

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as {current: T | null}).current = value;
}

/**
 * Astryx's `TabList` with the same props, plus `pinnedEnd`: one item held at the row's end. The pinned item is drawn
 * in a box of its own after the scrolling strip, inside the row's element, so Astryx's keyboard handling and roving
 * tab stop take it as the row's last stop, its fade and its scrolling end before it, and the end arrow is moved to
 * stand before it (the box's width with one `ResizeObserver`, as `--da-tab-pinned-size`). Until that box exists (the
 * server's render, before the first layout) the item is the strip's last tab, so nothing is missing.
 */
export function TabList({pinnedEnd, ref, className, children, onFocus, ...props}: TabListProps) {
  const pinned = pinnedEnd !== undefined && pinnedEnd !== null && pinnedEnd !== false;
  const row = useRef<HTMLElement | null>(null);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const baseId = useId();
  const attach = useCallback(
    (el: HTMLElement | null) => {
      row.current = el;
      setRef(ref, el);
    },
    [ref],
  );

  // The pinned item's box: the row's last child, its width (with the row's gap) where the end arrow stops.
  useLayoutEffectOnClient(() => {
    const nav = row.current;
    if (!pinned || !nav) return;
    const box = document.createElement('div');
    box.className = 'da-tab-list__pinned';
    box.setAttribute('data-tab-pinned', '');
    nav.appendChild(box);
    const strip = nav.querySelector<HTMLElement>(':scope > .astryx-tab-strip');
    const measure = () => {
      const gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
      nav.style.setProperty('--da-tab-pinned-size', `${box.getBoundingClientRect().width + gap}px`);
      more();
    };
    // While the strip has more toward its end, a line at the box's start says so (`data-more`): with touch there is no
    // arrow, and the strip's end can fall in the gap between two tabs, with nothing cut under its fade.
    const more = () => {
      if (!strip) return;
      box.toggleAttribute('data-more', strip.scrollWidth - strip.clientWidth - Math.abs(strip.scrollLeft) > 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    if (strip) observer.observe(strip);
    strip?.addEventListener('scroll', more, {passive: true});
    setSlot(box);
    return () => {
      observer.disconnect();
      strip?.removeEventListener('scroll', more);
      box.remove();
      nav.style.removeProperty('--da-tab-pinned-size');
      setSlot(null);
    };
  }, [pinned]);

  // Under `role="tablist"` the role is on the strip: the pinned tab is one of its tabs through `aria-owns`.
  useLayoutEffectOnClient(() => {
    const strip = row.current?.querySelector<HTMLElement>(':scope > [role="tablist"]');
    if (!strip || !slot || props.role !== 'tablist') return;
    const tabs = [...slot.querySelectorAll<HTMLElement>('[role="tab"]')];
    tabs.forEach((tab, i) => {
      if (!tab.id) tab.id = `${baseId}-pinned-${i}`;
    });
    if (!tabs.length) return;
    strip.setAttribute('aria-owns', tabs.map(tab => tab.id).join(' '));
    return () => strip.removeAttribute('aria-owns');
  });

  // Astryx scrolls the strip to show a stop that gets the focus; the pinned one is always in sight, so the strip stays.
  const keepStrip = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      onFocus?.(e);
      const strip = row.current?.querySelector<HTMLElement>(':scope > .astryx-tab-strip');
      if (!slot || !strip || !slot.contains((e.target as HTMLElement).closest(STOP))) return;
      const left = strip.scrollLeft;
      queueMicrotask(() => {
        if (strip.scrollLeft !== left) strip.scrollTo({left, behavior: 'instant'});
      });
    },
    [onFocus, slot],
  );

  return (
    <AstryxTabList
      {...props}
      ref={attach}
      onFocus={keepStrip}
      className={[className, pinned ? 'da-tab-list--pinned' : undefined].filter(Boolean).join(' ') || undefined}>
      {children}
      {pinned ? (slot ? createPortal(pinnedEnd, slot) : pinnedEnd) : null}
    </AstryxTabList>
  );
}
