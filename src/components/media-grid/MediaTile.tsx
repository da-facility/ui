import {memo, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode} from 'react';
import {useLinkComponent} from '@astryxdesign/core/Link';
import {useMessages} from '../../i18n';
import './media-tile.css';

/** An image that isn't there: being made, or failed. */
export type MediaTileState = 'pending' | 'failed';

/** Two short lines over the bottom of a tile, such as the file name and a headline with its author. */
export type MediaTileCaption = {
  /** The first line, such as the file name. */
  title: string;
  /** The second line, such as the headline or description and the author. */
  text?: string;
  /**
   * Parts of either line to mark, such as the words a search found, as `[start, end)` ranges of that line's text
   * (UTF-16 offsets, in order, not overlapping): drawn underlined, as `<mark>`.
   */
  marks?: {title?: ReadonlyArray<readonly [number, number]>; text?: ReadonlyArray<readonly [number, number]>};
};

/** A caption line's text with its marked ranges as `<mark>`. */
function marked(line: string, ranges: ReadonlyArray<readonly [number, number]> | undefined, offset = 0) {
  if (!ranges?.length) return line;
  const out: ReactNode[] = [];
  let at = 0;
  for (const [from, to] of ranges) {
    const start = from - offset;
    const end = to - offset;
    if (start < at || end <= start || end > line.length) continue;
    if (start > at) out.push(line.slice(at, start));
    out.push(<mark key={from} className="media-tile__term">{line.slice(start, end)}</mark>);
    at = end;
  }
  if (at < line.length) out.push(line.slice(at));
  return out;
}

/**
 * A caption line. With a mark that doesn't start it, the line is cut around the mark when it doesn't fit: what
 * stands before the mark gives way first (cut at its start, "…"), then the end of the line, so the marked part (the
 * word a search found) is always seen. A line that fits reads whole.
 */
function CaptionLine({className, line, ranges}: {className: string; line: string; ranges: ReadonlyArray<readonly [number, number]> | undefined}) {
  const first = ranges?.find(([start, end]) => start >= 0 && end > start && end <= line.length);
  if (!first || first[0] === 0) return <span className={className}>{marked(line, ranges)}</span>;
  // The space before the mark stays a space where the lead's end meets it.
  const lead = line.slice(0, first[0]).replace(/\s$/, '\u00a0');
  return <span className={`${className} media-tile__caption-cut`}>
    <span className="media-tile__caption-lead"><bdi>{lead}</bdi></span>
    <span className="media-tile__caption-rest">{marked(line.slice(first[0]), ranges, first[0])}</span>
  </span>;
}

export type MediaTileProps = {
  /**
   * The image, usually a small rendition such as a 512px thumbnail. Without
   * it (and without `state`) the tile is an empty well, as while its page loads.
   */
  src?: string;
  /**
   * Why there is no image yet, for an item that exists: `pending` while it is
   * being made (a quiet well that says so in small words, where the tile is wide enough), `failed` when it can't be (the well with a
   * broken-image mark). The tile stays a link and selectable, and screen
   * readers hear the state after `alt`. Ignored when `src` is set.
   */
  state?: MediaTileState;
  /** Text for the image, such as a photo's headline, caption or file name. */
  alt: string;
  /** The image's intrinsic size, so the browser can reserve space; the tile is 3:2 either way. */
  width?: number;
  height?: number;
  /** A CSS colour shown until the image arrives, such as the photo's dominant colour. */
  placeholder?: string;
  /** Where the tile leads, such as the viewer's route for this photo. Goes through Astryx's `LinkProvider`. */
  href: string;
  /** Whether the tile is selected: a ring around it and a filled tick. */
  isSelected?: boolean;
  /**
   * Makes the tile selectable: a circle in its corner toggles it, as do Space
   * on the focused tile and a long press on touch screens. Called with the
   * new state and whether Shift was held, for range selection.
   */
  onSelectedChange?: (isSelected: boolean, options: {isRange: boolean}) => void;
  /** Shows the selection circle on touch screens before a tile is selected, as when something already is. */
  isSelecting?: boolean;
  /** Called when the link is followed by click or Enter, before the link navigates. */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** Tab order of the link; grids give one tile 0 and the rest -1. */
  tabIndex?: number;
};

/** One image in a grid: a 3:2 tile that is a link and, optionally, selectable. */
export function MediaTile({src, state, alt, width, height, placeholder, href, isSelected = false, onSelectedChange, isSelecting, onClick, tabIndex}: MediaTileProps) {
  const toggle = onSelectedChange && ((_: number, isRange: boolean) => onSelectedChange(!isSelected, {isRange}));
  return <Tile
    index={0}
    src={src}
    state={state}
    alt={alt}
    width={width}
    height={height}
    placeholder={placeholder}
    href={href}
    isSelected={isSelected}
    isSelectable={Boolean(onSelectedChange)}
    isSelecting={isSelecting}
    tabIndex={tabIndex}
    onToggle={toggle}
    onOpen={onClick && ((_, event) => onClick(event))}
    onKeyDown={toggle && ((_, event) => {
      if (event.key !== ' ' || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      toggle(0, event.shiftKey);
    })}
  />;
}

type TileProps = Omit<MediaTileProps, 'onSelectedChange' | 'onClick'> & {
  index: number;
  /** Its place in a grid of rows (absolute, in pixels); without it the tile is a 3:2 cell. */
  place?: CSSProperties;
  caption?: MediaTileCaption;
  /** Its position in the whole set, from 1, and the set's size (-1: unknown), for screen readers. */
  position?: number;
  setSize?: number;
  isSelectable: boolean;
  onToggle?: (index: number, isRange: boolean) => void;
  onOpen?: (index: number, event: MouseEvent<HTMLAnchorElement>) => void;
  onKeyDown?: (index: number, event: KeyboardEvent<HTMLAnchorElement>) => void;
};

const LONG_PRESS = 500;

/**
 * A thumbnail that didn't arrive is asked for again when the window comes back (focus, the tab shown again) or the
 * network reports itself (`online`), only while its tile is on the screen, at most this many times, each at least the
 * pause after the last (never in a loop): a gallery of thousands asks again only for what is seen.
 */
export const TILE_RETRY_PAUSES = [5_000, 30_000, 120_000];

function onScreen(element: Element | null) {
  if (!element) return false;
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.right > 0 && box.top < window.innerHeight && box.left < window.innerWidth;
}

/**
 * The tile itself, shared by `MediaTile` and `MediaGrid`. Handlers take the
 * tile's index, so a grid passes the same functions to every tile and only
 * tiles whose own props change re-render.
 */
/**
 * A tile placed at a shape other than its photo's (a panorama past the rows'
 * widest tile, a sliver past the narrowest): the photo is shown whole inside
 * it, never cropped.
 */
function fitsInside(width: number | undefined, height: number | undefined, place: CSSProperties | undefined) {
  if (!width || !height || typeof place?.width !== 'number' || typeof place.height !== 'number' || place.height <= 0) return false;
  return Math.abs(width / height - place.width / place.height) / (width / height) > 0.04;
}

export const Tile = memo(function Tile({src, state, alt, width, height, placeholder, href, index, place, caption, position, setSize, isSelected, isSelectable, isSelecting, tabIndex, onToggle, onOpen, onKeyDown}: TileProps) {
  const t = useMessages();
  const Link = useLinkComponent();
  const press = useRef<{timer: number; x: number; y: number; fired: boolean} | null>(null);
  // An image that exists but didn't load: a calm empty tile while it may be asked for again, then the broken mark,
  // until another address comes.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  const [tries, setTries] = useState({src: undefined as string | undefined, count: 0, at: 0});
  const triesNow = tries.src === src ? tries.count : 0;
  const box = useRef<HTMLDivElement>(null);
  const broken = Boolean(src) && brokenSrc === src;
  const mayRetry = broken && triesNow < TILE_RETRY_PAUSES.length;
  useEffect(() => {
    if (!mayRetry) return;
    const failedAt = Date.now();
    const again = () => {
      if (document.visibilityState === 'hidden' || navigator.onLine === false || !onScreen(box.current)) return;
      if (Date.now() - Math.max(failedAt, tries.at) < TILE_RETRY_PAUSES[triesNow]!) return;
      setTries({src, count: triesNow + 1, at: Date.now()});
      setBrokenSrc(null);
    };
    window.addEventListener('focus', again);
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => {
      window.removeEventListener('focus', again);
      window.removeEventListener('online', again);
      document.removeEventListener('visibilitychange', again);
    };
  }, [mayRetry, src, triesNow, tries.at]);

  if (!src && !state) return <div className="media-tile" data-index={index} data-loading="true" aria-hidden="true" style={place} />;
  const listItem = position === undefined ? undefined : {role: 'listitem', 'aria-posinset': position, 'aria-setsize': setSize ?? -1};
  const notLoaded = broken;
  const missing = notLoaded ? 'failed' : src ? undefined : state;

  // A long press on a touch screen selects instead of opening.
  function pointerDown(event: PointerEvent<HTMLAnchorElement>) {
    if (!isSelectable || event.pointerType !== 'touch') return;
    const state = {x: event.clientX, y: event.clientY, fired: false, timer: 0};
    state.timer = window.setTimeout(() => {
      state.fired = true;
      onToggle?.(index, false);
    }, LONG_PRESS);
    press.current = state;
  }
  function pointerMove(event: PointerEvent<HTMLAnchorElement>) {
    const state = press.current;
    if (state && !state.fired && Math.hypot(event.clientX - state.x, event.clientY - state.y) > 10) cancelPress();
  }
  function cancelPress() {
    if (press.current && !press.current.fired) {
      clearTimeout(press.current.timer);
      press.current = null;
    }
  }
  function click(event: MouseEvent<HTMLAnchorElement>) {
    if (press.current?.fired) {
      event.preventDefault();
      press.current = null;
      return;
    }
    press.current = null;
    if (isSelectable && event.shiftKey) {
      event.preventDefault();
      onToggle?.(index, true);
      return;
    }
    onOpen?.(index, event);
  }

  return <div ref={box} className="media-tile" data-index={index} data-retrying={mayRetry || undefined} data-selected={isSelected || undefined} data-selecting={isSelecting || undefined} data-state={missing} data-narrow={typeof place?.width === 'number' && place.width < 96 ? true : undefined} data-fit={fitsInside(width, height, place) ? 'contain' : undefined} style={placeholder && src ? {...place, '--da-media-tile-placeholder': placeholder} as CSSProperties : place} {...listItem}>
    <Link
      className="media-tile__link"
      href={href}
      tabIndex={tabIndex}
      draggable={false}
      onClick={click}
      onKeyDown={onKeyDown && ((event: KeyboardEvent<HTMLAnchorElement>) => onKeyDown(index, event))}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={cancelPress}
      onPointerCancel={cancelPress}
      onContextMenu={(event: MouseEvent) => { if (press.current?.fired) event.preventDefault(); }}
    >
      {missing
        ? <span className="media-tile__state">
            {missing === 'failed' && <svg className="media-tile__mark" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 15V5a1 1 0 0 1 1-1h10M20 9v10a1 1 0 0 1-1 1H9" />
              <path d="m4 15 4-4 3 3M14 14l2-2 4 4" />
              <path d="M3 3l18 18" />
            </svg>}
            {/* Being made: the words, quiet, where the tile has room (screen readers hear them with the name below). */}
            {missing === 'pending' && <span className="media-tile__label" aria-hidden="true">{t('@da-facility.mediaTile.pending')}</span>}
            <span className="media-tile__visually-hidden">{alt}, {t(notLoaded ? '@da-facility.mediaTile.notLoaded' : missing === 'failed' ? '@da-facility.mediaTile.failed' : '@da-facility.mediaTile.pending')}</span>
          </span>
        : <img key={triesNow} className="media-tile__image" src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" draggable={false} onError={() => setBrokenSrc(src ?? null)} />}
      {caption && <span className="media-tile__caption" aria-hidden="true">
        <CaptionLine className="media-tile__caption-title" line={caption.title} ranges={caption.marks?.title} />
        {caption.text && <CaptionLine className="media-tile__caption-text" line={caption.text} ranges={caption.marks?.text} />}
      </span>}
      {isSelected && <span className="media-tile__visually-hidden">, {t('@da-facility.mediaTile.selected')}</span>}
    </Link>
    {isSelectable && <label className="media-tile__select">
      <input
        type="checkbox"
        className="media-tile__checkbox"
        tabIndex={-1}
        checked={Boolean(isSelected)}
        aria-label={t('@da-facility.mediaTile.select', {name: alt})}
        onChange={() => {}}
        onClick={event => onToggle?.(index, event.shiftKey)}
      />
      <span className="media-tile__circle" aria-hidden="true" />
    </label>}
  </div>;
});
