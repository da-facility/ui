# Da Facility UI

Layouts, templates and components for Da Facility apps, built on [Meta Astryx](https://astryx.atmeta.com). Astryx is a peer dependency. This package adds the pieces we reuse across repositories and re-exports the Astryx components app screens use, so apps import their UI from here alone (see "Astryx components").

| Export | Kind | What it is |
| --- | --- | --- |
| `SidebarLayout` | Layout | App shell with a fixed navigation rail on desktop and a drawer on mobile, opened from a floating button or a top bar. Built on `PageScroll` and `ScrollArea`. |
| `LoginSplit` | Template | Sign-in page with an email and password form beside a cover image. |
| `LoginPocketId` | Template | Blank sign-in page with only a Pocket ID button, and an optional title for expired or failed sign-ins. |
| `LoginEmailCode` | Template | Two-step sign-in: an email address, then a one-time code, with a resend cool-down and a lock after too many attempts. |
| `CodeInput` | Component | One-time sign-in code as a row of boxes over one real input, so paste and autofill work. |
| `DateField` | Component | A date, and optionally a time, typed in the locale's order or picked from a month calendar. |
| `TimeField` | Component | A time of day on its own, beside a `DateField`, that may stay empty. |
| `MediaGrid`, `MediaTile` | Component | An even grid of 3:2 image tiles, or whole images in rows of equal height with sections and captions, with selection, keyboard focus and paging, smooth with tens of thousands of items. |
| `MediaViewer` | Component | Full-window image viewer on a dark canvas: the image fitted, previous and next, zoom, and a side panel slot. |
| `PageHeader` | Component | The top of a page: breadcrumbs, title, meta line, actions, and a row for search and filter chips. |
| `PageTrail` | Component | Breadcrumbs on one line: the levels that don't fit go into a menu; on phones a back link and a list of every level above. |
| `MediaCard` | Component | Link card with a cover of up to three images, a title, meta lines and a dot for something new. |
| `SelectionBar` | Component | Bar shown while items are selected: the count, what can be done, actions and clear. |
| `StatusBar` | Component | Loud full-width bar that says which kind of site this is, such as staging. |
| `Assistant` | Component | Chat bar at the bottom of the screen that opens into a chat; the layout contracts around it. |
| `ProjectSelector` | Component | The current project, with a searchable menu for switching projects. |
| `UserMenu` | Component | Account avatar and name that opens a menu of account actions. |
| `PocketIdButton` | Component | Pocket ID's sign-in button: its logo and black pill, like the Apple and Google sign-in buttons. |
| `CycleButton` | Component | Button that steps through two to four states, such as light, dark and system theme. |
| `Toaster`, `toast` | Component | Sonner toasts in the Astryx theme. A toast can fly in from the element that showed it. |
| `PageScroll` | Component | Makes the document the page's scroller, with native bounce only while the page overflows. |
| `ScrollArea` | Component | Scroll box inside fixed chrome, with native bounce while it overflows and content fading under its edges. |

## Install

Install the package from npm with its peers:

```sh
bun add @da-facility/ui @astryxdesign/core @astryxdesign/theme-neutral @stylexjs/stylex
```

## Set up

Set up Astryx once, as its docs describe, and the components pick up the app's theme. Package styles load with the import, and no build plugin is needed.

```tsx
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';

createRoot(root).render(
  <Theme theme={neutralTheme} mode="light">
    <App />
  </Theme>,
);
```

Import the three stylesheets in that order: each one sits in a cascade layer (`reset`, `astryx-base`, `astryx-theme`), and the first import sets the layer order. If the app needs to control where package styles land, import `@da-facility/ui/style.css` explicitly.

## Astryx components

Apps import from this package, not from `@astryxdesign/core`:

```tsx
import {Button, PageHeader, TextInput, Theme} from '@da-facility/ui';
```

The Astryx components a screen needs are plain re-exports from the app's own copy of Astryx: `AlertDialog`, `Avatar`, `Badge`, `Banner`, `Breadcrumbs` and `BreadcrumbItem`, `Button`, `CheckboxInput`, `Dialog` (a wrapper, below) and `DialogHeader`, `DropdownMenu` with `DropdownMenuItem` and `DropdownMenuDivider`, `EmptyState`, `Field` with `FieldLabel` and `FieldStatus`, `Heading`, `Icon`, `IconButton`, `Lightbox`, `Link` and `LinkProvider`, `Pagination`, `RadioList` and `RadioListItem`, `SegmentedControl` and `SegmentedControlItem`, `Selector`, `SideNav` with `SideNavHeading`, `SideNavItem` and `SideNavSection`, `Skeleton`, `Spinner`, `Switch`, `Tab` and `TabList` (a wrapper, below), `Table` with its row, cell and header parts, `Text`, `TextArea`, `TextInput`, `Token`, `Tooltip`, `VisuallyHidden`, `Theme` and `useTheme`, and `InternationalizationProvider`, `useLocale` and `useTranslator`, each with its props type. They are the same components, so they work alongside anything still imported from Astryx, and each comes from its own Astryx entry point, so the app's bundler drops the ones it doesn't use.

The rule: **apps import from this package; a re-export becomes a wrapper only when we need to change behaviour.** A wrapper keeps the Astryx name and props, so apps don't change when one appears. To add a component apps need, re-export it in `src/astryx.ts`.

`Dialog` is a wrapper: Astryx's dialog with the same props, plus a late first focus. Astryx focuses a `[data-autofocus]` (such as a `TextInput` with `hasAutoFocus`) only if it is there when the dialog opens; the library's `Dialog` also gives the focus to the first `[data-autofocus]` that appears inside it later, such as a field drawn once a read has answered, unless the person has already pressed a key, pressed, clicked, scrolled with a wheel or typed anywhere, or the focus was moved from where the opening put it. Only a mark that is seen and reachable counts, not one in a closed dialog inside it, a hidden part, or under `inert` or `aria-hidden`. A plain box marked `data-autofocus` around a field (`<div data-autofocus><TextInput …/></div>`, or around a `RadioList`) gives the focus to its checked radio or its first field, at the opening too. Mark a field that may come later that way, not with `hasAutoFocus`, which also sets React's `autoFocus` and so focuses the field whenever it mounts, also after the person has acted. It watches with one `MutationObserver` on the dialog's own element while the dialog is open, and stops at the first focus it gives, or 10 seconds after the opening (a screen reader's virtual cursor and a person only reading send no event the page sees, so a field later than that doesn't pull them away). A dialog opened from a menu that hands the focus back to its trigger after the opening counts that as a moved focus. A field that never comes changes nothing (`/dialog`, `/dialog/never`, `tests/dialog.spec.ts`).

`TabList` is the other: Astryx's tab row with the same props, plus `pinnedEnd`, one item (a `Tab`) held at the row's end, outside the part that scrolls. Use it for a tab that must stay in sight while the others are wider than the row, such as one with a number of things waiting: the other tabs scroll under the row's fade and, for a pointer that can hover, its arrows, which end before the pinned item and never cover it. It stays the row's last stop for the keyboard (the arrow keys and End reach it in order, the row is still one stop of the Tab key, Astryx's roving focus); with `role="tablist"` it is one of the tablist's tabs (`aria-owns` on the strip). Pass the item only while it should be pinned, and put it among the children otherwise:

```tsx
<TabList value={tab} onChange={setTab} aria-label="Agency pages" pinnedEnd={waiting ? requestsTab : undefined}>
  <Tab value="people" label="People" />
  <Tab value="groups" label="Groups" />
  {waiting ? null : requestsTab}
</TabList>
```

The pinned item is drawn in a box of its own after the strip (`.da-tab-list__pinned`, `[data-tab-pinned]`), its width measured with one `ResizeObserver` for the end arrow (`--da-tab-pinned-size`); while the strip has more toward its end the box carries `data-more` and draws a short line at its start, the room for it kept either way; until that box exists, in the server's render, it is the strip's last tab. `/tab-list` (waiting), `/tab-list/none` and `/tab-list/tablist`, `tests/tab-list.spec.ts`.

What an app still sets up from Astryx itself: installing `@astryxdesign/core` and `@stylexjs/stylex` (peers), its theme (`@astryxdesign/theme-neutral`, or one built with `astryx theme build`), and the stylesheets `@astryxdesign/core/reset.css`, `@astryxdesign/core/astryx.css` and the theme's CSS, as in "Set up".

## Use

### SidebarLayout

```tsx
import {SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';
import {ProjectSelector, SidebarLayout, UserMenu} from '@da-facility/ui';

<SidebarLayout
  title={project.name}
  navigation={
    <SideNavSection title="Workspace">
      <SideNavItem label="Deployments" href="/deployments" isSelected />
      <SideNavItem label="Settings" href="/settings" />
    </SideNavSection>
  }
  navigationHeader={<ProjectSelector projects={projects} value={project.id} onChange={openProject} />}
  navigationFooter={<UserMenu user={user} items={accountActions} isFullWidth placement="above" alignment="start" />}
  navigationKey={location.pathname}
  statusBar={isStaging && <StatusBar label="Staging" color="#ff5f00" />}
  assistant={<Assistant suggestions={starters} onSubmit={ask}>{conversation}</Assistant>}
  footer={<SaveBar />}>
  <ProjectsPage />
</SidebarLayout>
```

Every part except `navigation` and `children` is optional:

| Prop | Where it goes |
| --- | --- |
| `statusBar` | A full-width bar above everything, such as a `StatusBar`. |
| `title`, `headerActions` | The page header. Without either, there is no header. |
| `footer` | Pinned to the bottom of the page area; content scrolls clear of it. |
| `navigationHeader`, `navigationFooter` | Pinned above and below the navigation, in the rail and the mobile drawer. |
| `assistant` | A chat bar below everything, such as an `Assistant`. |

- **Mount one per document.** It scrolls the page with `PageScroll`, whose document styles apply only while it is mounted.
- **CSS picks desktop or phone.** Both the rail and the phone drawer are rendered, and a media query shows one, so server-rendered pages start with the right layout.
- **Pinned header and footer.** `navigationHeader` and `navigationFooter` stay put at the top and bottom of the sidebar (and of the mobile drawer), and the navigation scrolls between them. Plain text in `navigationHeader` is styled as a title.
- **The navigation list is a `ScrollArea`.** While it overflows, it keeps native momentum and bounce without moving the page, and items fade out where they pass under the header or footer. `navigationFade` sets the fade in pixels (0 turns it off) and `navigationBounce={false}` turns the bounce off.
- **Routing stays in the app.** Pass the current route as `navigationKey` so the mobile drawer closes after navigation.
- **Page background.** `background` sets it; the default is the theme's surface colour, so dark mode works without it. The same color fills the overscroll area unless `overscrollBackground` is set. Use `overscroll="none"` to turn off native bounce.
- **Rail width.** The desktop rail is 260px wide; `--da-sidebar-width` (set on `:root` or any ancestor) changes it, and the page area follows.
- **Mobile navigation.** The menu button and drawer default to the right. `mobileNavigationSide` moves them, and passing `onMobileNavigationSideChange` adds a left-handed switch to the drawer. For the floating menu, set `mobileNavigationSideControl="hands"` to put a two-hand toggle beside Close menu. The filled hand marks the current edge. Tapping the button moves the open drawer and its trigger together. The default (`"switch"`) and the top-bar menu keep the labelled switch. Persisting the choice is up to the app.
- **Mobile placement.** `mobileNavigationOffset` lifts the menu button, and `mobileNavigationArtwork` fills the spare space above the navigation.
- **When the layout is a phone's.** A window 768px wide or less, or under 600px tall, gets the phone layout (the drawer instead of the rail). `drawerBy="width"` makes it a matter of width only, so a wide, low window (a laptop's browser at 1280 × 570) keeps the rail; the default, `"width-and-height"`, is unchanged.
- **Phone top bar.** `mobileNavigationTrigger="top-bar"` replaces the floating button with a 56px bar across the top of the screen: the menu button at the `mobileNavigationSide` edge (top left with `"left"`, where the drawer then opens), then `mobileTitle` (the current page's title, say; defaults to `title`), then `headerActions`. With a `title` or `headerActions` the bar is the page header itself, so there is never a second bar. `mobileTopBarEnd` goes at the bar's other end, such as a compact `UserMenu`, and `mobileNavigationFooter={null}` then keeps the person out of the drawer (it defaults to `navigationFooter`). The drawer opened from the bar lists the navigation from the top, under its header, and its X is the one close control (with Escape and the backdrop); `mobileNavigationArtwork` belongs to the floating layout and isn't shown. Nothing floats over the page, and wider screens are unchanged. The default, `"floating"`, keeps the round button in the thumb zone and its drawer as before.

### LoginSplit

```tsx
<LoginSplit
  brand={<Logo />}
  artwork={<img src={cover} alt="" />}
  onSubmit={async ({email, password}) => {
    await signIn(email, password); // throw to show the error's message
    navigate('/');
  }}
/>
```

`title`, `description`, `forgotPasswordHref`, `providers`, `signup` and `legal` fill the optional slots. The form uses native inputs, so browser and password-manager autofill keep working.

### LoginPocketId

```tsx
<LoginPocketId href="/authentication/login" />
```

A blank page with only a Pocket ID button in the middle. `href` is the app's route that starts the Pocket ID sign-in; use `onSignIn` instead to start it from code. `title` and `description` explain why someone is here, such as an expired or failed sign-in, and `buttonLabel` changes the button's text, such as to "Try again". Leave out both `href` and `onSignIn` for a page without a button, such as "No access", where signing in again would not help. `brand` sits above the title and `footer` below the button. Like Pocket ID's own sign-in page, the button is focused when the page loads, so Enter signs in and its focus ring shows; `autoFocus={false}` turns that off.

The page is plain HTML and CSS with no effects, so it also renders on the server with `renderToStaticMarkup` for sign-in pages that load no JavaScript.

### CodeInput

```tsx
<CodeInput
  onComplete={async code => {
    setChecking(true);
    const result = await verify(code);
    setChecking(false);
    if (!result.ok) setError('That code isn’t right. Request a new code.');
  }}
  error={error}
  isChecking={isChecking}
/>
```

Six boxes (`length` changes that) drawn over one real `<input inputmode="numeric" autocomplete="one-time-code">`, so typing moves forward, Backspace moves back, and a pasted code or the browser's autofill from a message fills every box. Spaces, dashes and letters are dropped. `onComplete` runs on the last digit; there is no submit button. `isChecking` makes the boxes read-only, and `error` shows above them in red and selects the digits so the next ones typed start over. Pass `value` and `onChange` to control it, `isDisabled` to turn it off, and `label` to change its accessible name ("One-time code").

### DateField

```tsx
const [until, setUntil] = useState<string | undefined>('2026-11-20');

<DateField label="Valid until" value={until} onChange={setUntil} min="2026-11-16" max="2027-11-16" />
<DateField label="Valid until" value={untilWithTime} onChange={setUntilWithTime} hasTime />
```

A date (`YYYY-MM-DD`), or with `hasTime` a date and time (`YYYY-MM-DDTHH:mm`), as a wall-clock value with no time zone: the app decides which zone it means. Built on Astryx's `DateInput` and `DateTimeInput`, set up the same way in every app:

- **Typing.** Dates are read in the locale's order: "3. 12. 2026.", "3.12.2026" and "3. prosinca 2026." in Croatian, "12/3/2026" and "Dec 3, 2026" in US English. Enter or leaving the field commits; a date that doesn't exist or lies outside the limits isn't taken. The chosen date shows in full ("3. prosinca 2026.").
- **The calendar.** The button beside the field, or ArrowDown in it, opens a month calendar: arrow keys move by day, Page Up and Page Down by month (with Shift, by year), Enter chooses, Escape closes and returns to the field. The week starts on the locale's first day (Monday in Croatian, Sunday in US English; `weekStartsOn` changes it), and times use the locale's clock (24 hours in Croatian).
- **Touch.** A finger opens the same month calendar in a bottom sheet, swiped month to month, with Save; `touchPicker="native"` hands it to the phone's own picker instead, which ignores `weekStartsOn` and may not grey out `isDateDisabled` days. With Astryx 0.5, which can't choose, touch always gets the phone's picker.
- **Limits.** `min` and `max` bound what can be chosen or typed; `isDateDisabled` turns off single days (`date => isWeekend(date)`).
- **Clearing and states.** A clear button empties the field (`hasClear={false}` removes it). `isDisabled` with `disabledMessage` keeps the field focusable and shows why it is off; `status` shows an error, warning or success; `description`, `isRequired`, `isOptional`, `size` and `width` work as on Astryx's inputs.

Its own text is in `@da-facility.dateField.*`. `locales/hr.json` also translates the Astryx strings it shows (`@astryx.dateInput.*`, `@astryx.dateTimeInput.*`, `@astryx.timeInput.*`, `@astryx.calendar.*`), since Astryx has no Croatian. Until Astryx does these itself, `DateField` names the calendar's weekdays in the locale's words where Astryx falls back to English, reads typed dates as above, and moves Page Up and Page Down by month; each of these steps aside once Astryx gets it right.

### TimeField

```tsx
const [endTime, setEndTime] = useState<string | undefined>();

<DateField label="Valid until" isLabelHidden value={endDate} onChange={setEndDate} />
<TimeField label="Valid until, time" isLabelHidden value={endTime} onChange={setEndTime} placeholder="end of day" />
```

A time of day (`HH:mm`, on 24 hours whatever the locale shows) with no date or time zone, for a time that may stay empty beside a `DateField`: the app decides what empty means, such as the start or the end of the day, and says so in `placeholder` (which otherwise reads "Time"). Built on Astryx's `TimeInput`:

- **Typing.** Times follow the locale's clock ("17:00" in Croatian, "5:00 PM" in US English). "17", "1700", "17:00" and "17.00" are all 17:00, and "5:30 pm" is 17:30. A valid time is taken as it is typed; Enter or leaving the field commits the rest, and leaving it shows the time in the locale's form. A time that doesn't exist or lies outside `min` and `max` (`HH:mm`) isn't taken. ArrowUp and ArrowDown step the minutes, by `minuteStep` when it is set.
- **Empty.** `value={undefined}` is empty, and `onChange` gets `undefined` when the field is emptied: with the clear button (`hasClear={false}` removes it) or by deleting the text and pressing Enter or leaving the field. The placeholder shows while it is empty; while it has focus, a hint shows how to write a time ("npr. 14:30").
- **Touch.** A finger gets the phone's own time picker, with the value or the placeholder shown over it. With a `minuteStep` other than 1 the typed field stays, because the phone's picker can't step by it.
- **States.** `isDisabled` with `disabledMessage` keeps the field focusable and shows why it is off; `status` shows an error, warning or success; `description`, `isRequired`, `isOptional`, `size` and `width` work as on Astryx's inputs.

Its own text is in `@da-facility.timeField.*`; `locales/hr.json` translates the Astryx strings it shows (`@astryx.timeInput.*`). Until Astryx does these itself, `TimeField` reads times written with a dot and says the focused field's format hint in the locale's words; both step aside once Astryx gets them right.

### LoginEmailCode

```tsx
<LoginEmailCode
  brand={<Wordmark />}
  brandPanel={<BrandPanel />}
  onRequestCode={async email => {
    const response = await api.sendCode(email);
    if (response.error === 'too_many_attempts') return {reason: 'too-many-attempts', retryAfterMinutes: response.minutes};
  }}
  onVerifyCode={async (code, email) => {
    const response = await api.verifyCode(email, code);
    if (response.error === 'invalid_code') return {reason: 'invalid-code'};
    if (response.error === 'expired_code') return {reason: 'expired-code'};
    if (response.error === 'too_many_attempts') return {reason: 'too-many-attempts', retryAfterMinutes: response.minutes};
    navigate('/');
  }}
/>
```

Step one asks for an email address and step two for the code sent to it, in a `CodeInput` that checks itself on the last digit. The page makes no requests: the app's handlers do, and they return a failure (`invalid-code`, `expired-code`, `too-many-attempts` with `retryAfterMinutes`, or `other` with a `message`) or throw to show an error's message. Too many attempts turns the inputs off and counts the minutes down. "Send a new code" waits `resendCooldown` seconds (30) after each code. "Use a different email" goes back with the address kept.

`brandPanel` sits beside the form on desktop and above it on phones, on the dark media canvas in light and dark mode (see "Media colours"); without it the form is a single card. `title`, `description`, `codeTitle` and `codeDescription` (also a function of the address, for a line such as how long the code is valid) replace the built-in text, `defaultEmail` and `defaultStep` start elsewhere, `onStepChange` reports the step for apps that keep it in the URL, and `footer` holds links such as the terms.

### MediaGrid and MediaTile

```tsx
const [selected, setSelected] = useState<Set<string>>(new Set());

<MediaGrid
  items={photos.map(photo => ({id: photo.id, src: photo.thumbUrl, alt: photo.headline ?? photo.fileName, width: photo.width, height: photo.height}))}
  getHref={photo => `/g/${gallery}/p/${photo.id}`}
  selectedIds={selected}
  onSelectionChange={setSelected}
  onLoadMore={() => fetchNextPage()}
  isDone={!hasNextPage}
  label="Photos"
/>
```

Tiles are 3:2 and crop their image to fill; the image loads lazily over an empty well. Every tile is a link (through Astryx's `LinkProvider`), so click and Enter open it. The grid has one tab stop: arrow keys move between tiles, Home and End go to the row's ends, and Ctrl/Cmd with them to the first and last tile.

- **Selection** is the page's, so it survives paging: pass `selectedIds` and `onSelectionChange`. The circle in a tile's corner (on hover, or always once something is selected on touch screens) and Space toggle a tile; Shift-click and Shift+Space select the range from the last toggled tile; a long press selects on touch screens; Ctrl/Cmd+A selects everything loaded and says how many. Leave `onSelectionChange` out for a grid without selection.
- **Images not there yet.** An item without `src` but with `state` is a photo whose small rendition is still being made (`'pending'`: a quiet well) or couldn't be made (`'failed'`: the well with a broken-image mark). The tile is still a link and selectable, and screen readers hear "being prepared" or "couldn't be prepared" after its name. Without `src` or `state`, a tile is a loading well that can't be opened.
- **Images that didn't arrive.** A `src` that fails to load (storage away, the network gone) is a calm empty well (`data-retrying`) while it may be asked for again: when the window comes back (focus, the tab shown again) or the network reports itself (`online`), a tile on the screen asks for its image once more, at most three times, each at least 5 s, 30 s and 2 min after the last (`TILE_RETRY_PAUSES`), never in a loop and never for tiles out of sight, so a grid of thousands doesn't send a burst. After the last try it shows the broken-image mark. Screen readers hear "couldn't be loaded" after its name throughout. The viewer never draws a broken image: a thumbnail that failed isn't drawn, and a preview that failed is hidden while it says so with "Try again".
- **Paging.** `onLoadMore` is called when the end comes within two screens; return a promise or set `isLoading` while it loads, and a row of empty wells shows where the page will go. Pages may come back shorter than asked: the grid keeps asking until `isDone`.
- **Returning from the viewer.** When a tile is opened and the grid unmounts (the viewer is a route) and mounts again, it scrolls the same tile back to the same place on screen and focuses it. `focusId` names another item to return to, such as the one the viewer showed last.
- **Layout** comes from CSS: columns at least `--da-media-grid-min` (118px) wide, `--da-media-gap` (6px) apart; on phones `--da-media-grid-phone-columns` (3) columns `--da-media-gap-phone` (3px) apart. `--da-media-radius` (4px) rounds the tiles and `--da-media-selection` (the accent) colours the selection ring.

**How it stays smooth with tens of thousands of items.** Every tile is in the document, so find in page, the tab order and screen readers see them all. Tiles are grouped into blocks of whole rows, about 100 tiles each, with `content-visibility: auto`: the browser lays out and paints only the blocks near the screen. Each block has an exact `contain-intrinsic-size`, so the page has its full height from the start, the scroll bar is true, and restoring a scroll position lands exactly. The column count is read from the CSS grid by a `ResizeObserver`, and an `IntersectionObserver` near the end asks for more; nothing listens to scroll events. With 20,000 photos (`/media-grid/large` in the catalogue, measured by `tests/media-grid-performance.spec.ts` in headless Chromium at 1920×1080), 4 of 209 blocks render; the grid mounts in about 1.0s instead of 3.1s, a relayout of the page takes about 3.5ms instead of 135ms, scrolling 30,000px runs at a median 16.7ms a frame instead of 167ms, and selecting all 20,000 takes about 0.5s instead of 2.1s. A grid that rebuilt rows from scroll positions would have to listen to scroll and lose find in page; this one lets the browser skip the work.

#### Whole images in rows: `layout="rows"`

```tsx
<MediaGrid
  layout="rows"
  items={photos.map(photo => ({id: photo.id, src: photo.thumbUrl, alt: photo.name, width: photo.width, height: photo.height,
    caption: {title: photo.name, text: [photo.headline, photo.author].filter(Boolean).join(' · ')}}))}
  total={gallery.photoCount}
  isTotalExact
  sectionOf={byDay}               // (item, index) => ({key: '2026-06-18', title: 'Thursday 18 June 2026', meta: '6,412 photos'}), stable
  stickySections
  getHref={photo => `/g/${gallery}/p/${photo.id}`}
  onLoadMore={loadMore}
  isDone={isDone}
  label="Photos"
/>
```

Every image is shown whole, at its own shape from `width` and `height`: portraits narrower, landscapes wider, in rows of one height that fill the width, the last row of a section not stretched. An item without a size is 3:2 and stays so when its image arrives, so rows never jump. Rows aim at `--da-media-row-height` (180px), on phones `--da-media-row-height-phone` (110px).

- **Rows close to their target.** Each row is the first row of the best breaking of the next 48 items (the least sum of squared distances from the target height), so a hard shape is evened out over the rows around it; a row depends on nothing after those 48, so rows already on screen never change when later pages arrive. With a photographer's mix (mostly landscapes, a portrait in four) nine rows in ten are within a tenth of the target on a computer; on a phone, where a row holds about three landscapes' worth and the order is the photos', half are within 5 % and nine in ten within a sixth (`tests/media-grid-rows-layout.spec.ts`).
- **A smallest tile.** `--da-media-row-min-tile` (and `--da-media-row-min-tile-phone`, 0 by default: none) is the narrowest a tile should be: a row that would make one narrower is avoided, and the photo goes to the next row.
- **Panoramas and slivers.** A tile is between 1:2 and 3:1: a panorama wider than 3:1 gets a 3:1 tile and keeps the row's height, instead of taking the row from its neighbours or making its own thin row; the whole photo is shown inside its tile (`data-fit="contain"` on the tile), never cropped.

- **Only the rows near the window are in the document.** The grid computes every tile's place in JS (`rows.ts`), groups rows into blocks of about six, and draws a block's tiles only while it is within a screen of the window; the others are empty boxes of their exact height. An `IntersectionObserver` on the blocks says when the window crossed one; nothing listens to scroll events. With 10,000 photos in the catalogue (`/media-grid/rows-large`, measured by `tests/media-grid-performance.spec.ts` in headless Chromium) the document holds at most 3,334 nodes at 1920×1080 and 3,028 at 390×844 wherever the window is, and scrolling to the end a screen a frame runs at a median 16.7 ms a frame with no task over 50 ms. The tile with the grid's tab stop stays drawn, and keys, Ctrl/Cmd+A, Shift ranges and returning from the viewer reach tiles that aren't drawn: their block is drawn first. **Find in page doesn't reach tiles that aren't drawn**; offer the app's own search for that.
- **What isn't loaded yet has its room from the start.** `total` says how many items there will be (exact or estimated); the rest are grey tiles in the loaded items' shapes, repeated, so the scroll bar covers the whole collection and keeps its size as pages arrive. With `isTotalExact`, screen readers hear each tile's place in it ("5,001 of 10,000"): tiles are list items with `aria-posinset` and `aria-setsize`.
- **Loading runs ahead.** `onLoadMore` is called while the grey tiles (or the end) are within `loadAhead` screens below the window (3 by default), and again after every page while they still are, also when the person jumps into them with the scroll bar.
- **A list loaded from the middle.** `items` need not start at the start: `gaps` says where stretches that aren't loaded yet stand among them (`at`: just before `items[at]`, 0 before the first, `items.length` after the last) and how many items each holds (`count`, exact or estimated), and with `sectionOf` how they split into sections (`sections`, each a `MediaGridSection` with its `count`, such as photos per day). The grid draws stand-ins in their room, under their sections' headings, so the scroll bar and the headings are right from the first paint; `total` stays the whole list's count, and every tile's place for screen readers is its place in the whole list. When the window comes within `loadAhead` screens of a stretch, `onLoadGap` asks once for its end next to a loaded item (`{side: 'before', index}`, `{side: 'after', index}`, `index` -1 for the very start), or, with the window inside it far from both ends, for the place there (`{side: 'inside', position}`: a jump with the scroll bar, for an app that can start loading there); it asks again after the items change or a returned promise settles. Several runs may be loaded at once (the list's top and the part around a remembered item, with a stretch between). When items arrive above the window, or an estimate becomes real rows there, the grid moves the window by exactly what they moved, so the tile at its top stays where it was (the browser's own scroll anchoring is off in the grid). A run that starts after a stretch keeps its rows from its first item on, and items that arrive above it are laid out up from it; the rows in and near the window keep their breaks and heights whatever arrives (a small page of a person who sees few photos is within reach of every row), and when two runs meet, the rows in the window keep their places. Arrow keys stay within a run. The app passes every loaded item in the list's order, and a new `gaps` array only when something changed. `/media-grid/rows-middle` in the catalogue starts at photo 9,501 of 10,000.
- **Sections.** `sectionOf` gives each item's section: consecutive items with the same `key` share one, under a heading (`title`, and `meta` beside it, such as a count; `sectionHeadingLevel`, 2 by default). Each section starts its own rows. `stickySections` keeps the heading at the top of the window while its section scrolls under it, under `SidebarLayout`'s header (`--da-media-section-sticky-top` for another fixed header). The heading is `--da-media-section-height` (40px) tall with the space under it, sections are `--da-media-section-gap` (20px) apart, and its ground is `--da-media-section-background` (the page's).
- **Bringing a section into view.** `scrollToSection={{key, request}}` brings the section with that key to the top of the window (its heading where a sticky heading stands), once for each new `request` number; a section of a stretch not loaded yet works too, the window landing on its stand-ins. A key the grid doesn't have yet waits until it does. `DateScrollBar` jumps with it.
- **Selecting sections.** With `sectionSelection` (`stateOf`, `onToggle`), each section's heading has a checkbox that selects the whole section, also a section not loaded yet, in three states, shown as the tiles' marks are. `isSelecting` shows the marks while a selection holds no loaded item; `onSelectAll` takes Ctrl or Cmd and A for the app's own "select all".
- **Captions.** An item's `caption` (`title` and `text`, one line each) shows over the bottom of its tile on hover and keyboard focus, or always with `captions="always"`, as touch screens need. Its shade is `--da-media-caption-shade`, its text `--da-media-caption-text`. Tiles under 96px wide leave it out; `minTileAspect` (rows) keeps every tile at least that shape (1: a square, the photo whole inside), so a list whose captions must be read, such as a search's results, has room for them. `caption.marks` underlines parts of either line (`title`, `text`: `[start, end)` ranges), such as the words a search found; a line with a mark inside it is cut around the mark when it doesn't fit (what stands before the mark gives way first), so the marked part is always seen.

`MediaTile` is one tile on its own, with the same look: `src`, `alt`, `href`, `isSelected` and `onSelectedChange`.

The selection mark is a 22px white ring with a tick on a soft dark scrim in the tile's corner, so it reads on a white sky as on a dark crowd; the tick shows faintly before the tile is chosen, and a chosen one is filled with `--da-media-selection`.

### MediaViewer

```tsx
// The app owns the URL: the viewer is its route, drawn over the gallery.
<MediaViewer
  item={{id: photo.id, thumbUrl: photo.thumbUrl, previewUrl: photo.previewUrl, fullUrl: photo.fullUrl, width: photo.width, height: photo.height, alt: photo.headline}}
  title={photo.fileName}
  position={index + 1}
  total={gallery.count}
  previous={previousPhoto && toItem(previousPhoto)}
  next={nextPhoto && toItem(nextPhoto)}
  onPrevious={() => navigate({to: photoRoute(previousPhoto), replace: true})}
  onNext={() => navigate({to: photoRoute(nextPhoto), replace: true})}
  onClose={() => router.history.back()}
  panel={<MetadataPanel photo={photo} />}
/>
```

A native modal `<dialog>` that covers the window: the page behind is inert and doesn't scroll, Tab stays inside, and focus goes back on close (to what had it before, or `returnFocus()`). The canvas is dark in light and dark mode alike (see "Media colours").

- **Stage.** The preview is fitted inside the stage and never cropped. The thumbnail shows scaled up until the preview has loaded, so moving feels instant, and the neighbours' previews load ahead, with the items in `preload` (such as the two after the next, which the app leaves out where the person saves data).
- **Sizes.** With `item.sources` (each a URL and its pixel width, such as a 1280px and a 2048px copy) the viewer shows the smallest that is sharp at the size it is drawn on this screen, in device pixels, and a larger one only when the window grows to need it (never a smaller one again for the same item); it loads ahead in the same sizes. `previewUrl` is used where none is large enough.
- **Moving.** The arrows (hidden at the ends), Left and Right, and horizontal swipes on touch screens call `onPrevious` and `onNext`; replace the address rather than push, so one Back closes. A screen reader hears the new position.
- **Zoom.** With a `fullUrl`, a click on the image or the + key shows the larger image at its full `width` × `height`, around the point clicked. Drag or the arrow keys pan; a click, - or Escape returns to fit. Without `fullUrl` there is no zoom.
- **Top row.** `title` (also the dialog's name), then "14 / 1,204" from `position` and `total`, in that order on phones too (on its own line under the title there, its room kept, so a position that comes late moves nothing); then zoom, the panel toggle and Close, one look for all three: an icon and its name, the icon alone on phones (the name stays for screen readers, and the buttons are 44px). Zoom's place is kept while the item has no `fullUrl` (`reserveZoom`, on by default), so the header doesn't move when it arrives. Escape closes, after first leaving zoom.
- **Panel.** `panel` sits 272px wide (`--da-media-panel-width`) beside the image on desktop; I or the Details button toggles it; `isPanelOpen`, `defaultPanelOpen` and `onPanelOpenChange` control it. Astryx components in the panel take their dark-mode colours.
- **The sheet on phones.** The panel is a sheet under the image, always there (the Details button gives way to it). Its top line shows whole at the bottom of the screen: a handle, `sheetTitle` (the panel's label by default) as a button that brings the sheet up and puts it back, and `sheetAction` at its end, within the thumb's reach without opening the sheet, such as Download. Dragging scrolls the viewer to the sheet as before.
- **An image that didn't load.** "The image couldn't be loaded." with a "Try again" button over the canvas; while the thumbnail shows, "The larger image couldn't be loaded. A smaller one is shown." (`@da-facility.mediaViewer.notLoadedLarger`).

### PageHeader

```tsx
<PageHeader
  breadcrumbs={[{label: client.name, href: clientHref}, {label: project.name, href: projectHref}, {label: gallery.name}]}
  title={gallery.name}
  meta={[gallery.place, formatDate(gallery.date), `${formatCount(gallery.count)} photos`]}
  actions={<>
    <Button label="Sort: time" variant="secondary" size="sm" />
    {canDownload && <Button label="Download all" variant="primary" size="sm" />}
  </>}
  search={<TextInput label="Search" isLabelHidden value={query} onChange={setQuery} size="sm" />}
  chips={keywords.map(word => ({id: word, label: word, isSelected: filters.includes(word)}))}
  onChipClick={toggleFilter}
/>
```

Every part but the last breadcrumb is a link, through Astryx's `LinkProvider`, so the app's router handles it; the last is the current page. The title is the page's `h1` (`headingLevel={2}` for a nested one). `meta` parts are joined with " · ", and empty ones are left out. Actions sit to the right of the title and wrap under it on phones. `search` and `chips` share the row under the title; chips are toggle buttons (`aria-pressed`) in a group named "Filters" (`chipsLabel`), and the app turns filters on and off in `onChipClick`. A slot given `false` renders nothing.

### PageTrail

```tsx
<PageTrail levels={[
  {label: client.name, href: clientHref},
  {label: project.name}, // a level without a page of its own: plain text
  {label: gallery.name, href: galleryHref},
  {label: photo.title}, // the page itself, last
]} />
<PageHeader title={photo.title} />
```

Breadcrumbs for deep paths with long names, above a `PageHeader` without `breadcrumbs`. Every level above the page is a link (through Astryx's `LinkProvider`) unless it has no `href`, and the line never wraps. On desktop, when it doesn't fit, the first level and the page stay whole, the levels nearest the page follow as far as there is room, and the rest go into a "…" menu after the first level; long names are cut with the full name as a tooltip. The trail measures itself with a `ResizeObserver`, so it follows the window, the layout around it and fonts that arrive late. On phones (768px and narrower, by media query) it is a back link to the parent and, with more levels above, a "…" menu of all of them, both 44px tall. It renders nothing for fewer than two levels. `label` names the navigation landmark ("Breadcrumb"), and `className` places it. `PageHeader`'s own `breadcrumbs` are unchanged: Astryx's breadcrumbs, wrapping when long.

### MediaCard

```tsx
<div className="cards">{/* grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)) */}
  {projects.map(project => <MediaCard
    key={project.id}
    href={project.href}
    title={project.name}
    images={project.latest.map(photo => ({src: photo.thumbUrl}))}
    meta={[`${project.galleries} galleries · ${formatCount(project.photos)} photos`]}
    activity={project.isRecent ? `New photos ${relativeTime}` : `Last added ${date}`}
    isNew={project.isRecent}
  />)}
</div>
```

The whole card is one link, through Astryx's `LinkProvider`. The 16:9 cover shows one large image on the left and two small on the right; with fewer it fills what exists, and with none it is an empty well, or says `emptyLabel` ("No photos yet") so an empty project doesn't look like a cover that failed to load; screen readers hear it after the title, so don't repeat it in `meta`. `meta` lines and `activity` are secondary text under the title. `isNew` puts a dot before `activity` and adds "New" for screen readers; say it in `activity` too, because colour alone doesn't. The card has a border and no shadow; hover raises the border. Lay cards out in the app's own grid. By default a card is as tall as its content; `isFullHeight` makes it fill its grid cell, also when it sits in a list item the grid stretches, with the meta lines and activity at the bottom edge, so the cards in a row are one height and their meta lines line up.

### DateScrollBar

```tsx
<DateScrollBar days={days} current={dayAtTop} timeline="--photos" onJump={key => { loadFrom(key); setJump(j => ({key, request: (j?.request ?? 0) + 1})); }} />
<MediaGrid layout="rows" sectionOf={byDay} gaps={gaps} onLoadGap={load} scrollToSection={jump} ... />
```

A scroll bar by date for a long list of dated items. `days` are the list's days in its order (`key` as `YYYY-MM-DD`, `count`); each takes its share of the track, and the track is marked by year when the days span more than a year and a half, by month when more than a month, else by day, leaving out a mark that would touch the one above. Months are written whole ("May", "svibanj": an abbreviation can read as another word, such as Croatian "svi"), with the year on a second line at the first mark and where a new year begins; days as `formatDay(key)` gives them, so the bar writes a day as the app does elsewhere ("14. 6."), by default the locale's day and month in numbers without leading zeros. Pointing at the track names the day under the pointer beside it; a click or the end of a drag calls `onJump(key)`, and the app brings that day into view, such as with `MediaGrid`'s `scrollToSection` while it loads the day's first page into a run (`gaps`). From the keyboard it is a slider (`aria-valuetext` the day): arrows move a day, Page Up and Page Down a month, Home and End to the ends, each calling `onJump` at once; `current`, the day at the window's top, is where the keys start. Fewer than two days draw nothing: the app also leaves it out for a short list.

It is fixed at the right of `SidebarLayout`'s content area, from under its header (`--da-date-scroll-bar-top`) to above its bottom chrome, `--da-date-scroll-bar-width` (88px, room for "September" left of the rail) wide: give the list that much room on its right. On a computer the track is a rail, seen at rest, with a grip on it where the window is (the phone's grip, smaller); the pointer is a hand over the rail and a grab over the grip, and both stay neutral until pointed at or dragged, then take the accent. The grip moves without a scroll listener: with `timeline` (a view timeline's name: `view-timeline: --photos block` on the list, `timeline-scope: --photos` on an element holding the list and the bar) it follows the list's part of the page, at the first day while the list's top is at or below the window's top and at the last once the list's end is in view; without it, the whole page's scroll. Browsers without scroll timelines leave it in the middle. On phones (768px and narrower) only a grip is drawn at the right edge, a thumb's size (`--da-date-scroll-bar-width-phone`, 44px wide, 48px tall), which follows the finger while it drags along the whole height and names the day beside it; the rest of the edge lets taps through to the list.

### PanelButton

```tsx
<PanelButton label="Filters" count={chosen} title="Order and filters">
  <SegmentedControl label="Added" value={added} onChange={setAdded}>…</SegmentedControl>
</PanelButton>
```

A button that opens a panel of choices, such as a list's filters: a popover under the button on a computer (`width`, 520px by default, its end at the button's end), a sheet from the bottom on phones and short windows, with `title` (else `label`) at its top. Light dismiss and Escape close it; its choices apply as they are made. On a phone, `doneLabel` adds one closing button that says what the person gets ("Show 87 photos"): it stays at the sheet's bottom edge while a sheet taller than the screen scrolls inside itself above it. `count` (the choices made) shows after the label ("Filters · 2") on the accent's quiet tint. 32px tall, 44px on phones; `isFullWidth` stretches it over its row. The sheet stands on the popover's surface, so the panel's controls look the same in both forms.

### SearchField

```tsx
<SearchField label="Search photos" placeholder="Search file names, descriptions, keywords, authors" value={text} onChange={setText}
  toggle={{label: 'AI search', shortLabel: 'AI', isPressed: byContent, onChange: setByContent}} />
```

A list's search in its toolbar: the magnifier, a plain `type="search"` input named by `label`, a button that clears it ("Clear the search", "Očisti pretragu") and, with `toggle`, a second way to search behind a button at its end, such as a search by what is in a picture. The toggle is a pressed button (`aria-pressed`); pressed, the field takes its star and the accent's outline. 32px tall, 44px on phones, where its text is 16px (no zoom on focus) and the toggle shows `shortLabel`. The app decides when a search runs: `onChange` as typed, `onSubmit` on Enter.

### SelectionBar

```tsx
<MediaGrid … selectedIds={selected} onSelectionChange={setSelected} />
<SelectionBar
  count={selected.size}
  summary={canDownload ? 'up to 2400 px' : 'downloading isn’t allowed'}
  onClear={() => setSelected(new Set())}
  actions={canDownload && <Button label="Download" variant="primary" onClick={openDownload} />}
/>
```

Render it after the content it belongs to. While `count` is above zero it sticks 16px (`--da-selection-bar-offset`) above the bottom of the screen, inside the content column and never over the navigation, and at the end of the content it rests after the last row instead of covering it. The count ("3 selected"; Croatian uses the right plural, "3 odabrane") and `summary` sit on the left, the clear button and `actions` on the right, centred on one line; the clear button has Astryx's default size, so a `Button` at its default size in `actions` is the same height. It is a `role="status"` live region that stays in the document, so screen readers announce it when it appears. Escape clears, unless an open dialog or menu took it first. The bar inverts the theme: the page's text colour is its ground and the page's background its text (`--da-selection-bar-background` and `--da-selection-bar-text` change them), and Astryx's colour tokens are swapped the same way inside it, so Astryx buttons in `actions` contrast with it and a primary button takes the page's background. `countLabel` and `clearLabel` replace the built-in text.

`isPinned` keeps the bar at the bottom of the window even when the content is shorter than the window (otherwise it rests right after the content, which on a short page is mid-screen). Pinned, it is fixed inside `SidebarLayout`'s content area, `--da-selection-bar-inset` (16px) from its sides, above the layout's footer and chat bar and, on phones, above a floating menu button; it keeps its own height free after the content, so at the end of the page the last row scrolls clear of it. Outside `SidebarLayout` it spans the window.

### ProjectSelector

```tsx
<ProjectSelector
  projects={[
    {id: 'web', name: 'Web app', description: 'app.example.com'},
    {id: 'api', name: 'API', imageUrl: apiLogo},
  ]}
  value={projectId}
  onChange={setProjectId}
  onCreate={openNewProjectDialog}
/>
```

The menu opens with its search focused, so typing filters straight away. The search starts as a compact pill beside the heading and widens to the full row once it has a query. Arrow keys move through the matches and Enter selects one. The first Escape clears the search, and the second closes the menu. The trigger fills its container's width, which suits a sidebar header.

### StatusBar

```tsx
<StatusBar label="Staging" color="#ff5f00" notice={devCode && <DevCode code={devCode} />} />
```

A 32px bar with the label repeated in uppercase monospace, scrolling slowly sideways. The text turns white or near-black to contrast with `color` unless `foreground` is set. `notice` fades in over the middle, for something like a development sign-in code. On its own it sticks to the top of the page; in `SidebarLayout` the layout makes room for it.

### Assistant

```tsx
<Assistant
  suggestions={['Why won’t my emails send?', 'Why am I getting a 429 error?']}
  onSubmit={message => send(message)}
  context={pageName}>
  {messages.length > 0 && <Conversation messages={messages} />}
</Assistant>
```

A chat shell: the app owns the conversation and what happens to a message.
- **Closed:** a slim "Ask anything" bar below the full-screen page. The button toggles the chat; while it is open, hovering it shows that a click will close it.
- **Open on desktop:** inside `SidebarLayout`, the page's bottom edge rises and it shrinks into a card with a small margin, with the chat below it.
- **Open on phones:** a bottom sheet you can drag.
- **Message box:** grows as you type. Enter sends and Shift+Enter starts a new line. `context` shows as a tag inside it, for what the assistant can see.
- **Suggestions:** chips above the message box until there is a conversation; choosing one sends it.

Escape closes the chat on desktop. `label`, `placeholder`, `actions` (extra bar buttons) and controlled `isOpen`/`onOpenChange` are optional.

### PageScroll and ScrollArea

Scrolling stays native: the browser does the momentum and rubber-banding, and no script listens to scroll events. These two components only decide which element scrolls and when it may bounce, in CSS.

```tsx
import {PageScroll, ScrollArea} from '@da-facility/ui';

// The page: the document scrolls. Keep headers and sidebars `position: fixed` inside it.
<PageScroll background="#fff" overscroll="when-scrollable">
  <header className="my-fixed-header">…</header>
  <main>…</main>
</PageScroll>

// A list between a pinned header and footer. Give it a height, or a flex parent.
<ScrollArea fade={10} bounce style={{flex: 1, minHeight: 0}}>
  <ul>…</ul>
</ScrollArea>
```

- **`PageScroll`** bounces only while the page overflows, so a page that fits stays still. `background` is the page colour and also fills the bounce, unless `overscrollBackground` is set. `overscroll="none"` turns the bounce off. Mount one per document.
- **`ScrollArea`** bounces only while it overflows, never moves the page, and fades content over `fade` pixels (10 by default; 0 turns it off) under the edges that have more behind them. `bounce={false}` turns the bounce off. Both settings also apply to scroll areas inside it.
- **Scroll boxes you can't wrap.** For a scroll box you render yourself or can't wrap, add `scrollAreaClassName` to it instead.

How the "only while it overflows" part works: an element's CSS scroll timeline is active only while it has something to scroll. An animation on that timeline switches a registered custom property to `contain`, and `overscroll-behavior` reads the property. The indirection is needed because Safari does not animate `overscroll-behavior` itself. Browsers without scroll timelines, such as Safari before 26, always allow the bounce and skip the fades.

### UserMenu

```tsx
<UserMenu
  user={{name: 'Alex Johnson', description: 'alex@example.com', imageUrl: avatarUrl}}
  items={[
    {id: 'settings', label: 'Settings', onClick: openSettings},
    {type: 'divider'},
    {id: 'sign-out', label: 'Sign out', onClick: signOut},
  ]}
/>
```

Items take the same shape as items in Astryx's `DropdownMenu`. Pass `compact` to show only the avatar in a 44px target, for narrow headers such as the phone top bar, or `isFullWidth` to fill a sidebar footer.

The menu repeats the person as its heading and is 260px wide. `hasHeading={false}` leaves the heading out when the trigger already shows who is signed in, and `menuWidth` sets another width, or `'trigger'` for at least the trigger's width, so a full-width row and its menu line up:

```tsx
<UserMenu user={user} items={items} isFullWidth placement="above" alignment="start" hasHeading={false} menuWidth="trigger" label="User menu" />
```

The trigger's accessible name contains what it shows, so screen readers and voice control agree with the screen (WCAG 2.5.3): "Account menu for Alex Johnson alex@example.com", or with `label`, that label, a colon and what it shows ("User menu: Alex Johnson alex@example.com"). Compact, it is the name alone.

### PocketIdButton

```tsx
<PocketIdButton href="/authentication/login" />
```

Pocket ID's sign-in button, styled like the "Sign in with Apple" and Google buttons: Pocket ID's logo pinned left and a centred label, "Sign in with Pocket ID" unless `label` says otherwise. With `href` it is a link; without one, a `<button>` that calls `onClick`. `isFullWidth` stretches it to its container instead of its usual 280px.

Like other brand buttons, it copies Pocket ID's own primary button instead of using the app's accent: a black pill in light mode and a light one in dark mode, fading to 80% on hover, with Pocket ID's focus ring of a grey border inside a soft 3px halo. `autoFocus` focuses it when the page loads, as Pocket ID's sign-in page does, and the ring fades in after 100ms as it does there, without JavaScript. Set `--pocket-id-button-background`, `--pocket-id-button-hover`, `--pocket-id-button-foreground` and `--pocket-id-button-ring` on it to change them. The logo is inline SVG, so pages with a strict content security policy need no image source.

### CycleButton

```tsx
<CycleButton
  label="Theme"
  states={[
    {value: 'light', label: 'Light', icon: <SunIcon />},
    {value: 'dark', label: 'Dark', icon: <MoonIcon />},
    {value: 'system', label: 'System', icon: <ComputerDesktopIcon />},
  ]}
  value={theme}
  onChange={setTheme}
/>
```

An Astryx `Button` that moves to the next of its two to four states on each click, wrapping from the last back to the first. The type only accepts two, three or four `states`. The icon turns over and the label slides between states, and dots after the label show where in the cycle the button is. The button keeps the width of its longest label, so it never jumps. Its accessible name is the `label` and the current state, such as "Theme: Dark".

`isIconOnly` shows only the current icon, with the name as a tooltip. `variant`, `size` and `isDisabled` pass through to Astryx's `Button`. Leave out `value` to let the button keep its own state, starting at `defaultValue` or the first state.

`appearance="group"` shows every state side by side in a shared track, with only the current one raised, using Astryx's `SegmentedControl`. A click, the arrow keys, or dragging across the track with a mouse or finger choose a state directly, while vertical swipes still scroll the page. `isIconOnly` hides every segment's label. `size` and `isDisabled` still apply; `variant` does not. Four labelled segments are about 340px wide at the medium size, so use `size="sm"` or `isIconOnly` where that is too wide, such as in a phone card.

### RowActions

```tsx
<RowActions
  label={`Actions for ${group.name}`}
  actions={[
    {label: 'Rename…', icon: 'edit', onClick: rename},
    {label: 'Remove group…', icon: 'remove', isDestructive: true, onClick: remove, isDisabled: !canRemove, reason: lockReason},
  ]}
/>
```

A row's actions, given once and drawn one of two ways. With at most two actions (`maxIcons`), each with an icon nobody has to guess (`edit`, a pencil, or `remove`, a bin), they are quiet icon buttons at the row's end: always visible, 32px, each named by its tooltip and for a screen reader, in the order given (put the one that removes last). An `isDestructive` action looks like the others until it is pointed at or focused. An `isDisabled` action is the same icon, off, with its `reason` as the tooltip and the button's description.

With more actions, or one without an icon, all of them stay in the row's "…" menu (a locked item shows its reason as its line). A row never shows icons and "…" together. The icons also fold into the menu when the list is narrower than `minWidth` (600px by default), measured on the closest table, list or element marked `data-row-actions-container`, not the window, and always on phones, whatever `minWidth` says (with `minWidth={0}` a row has icons on every computer and its "…" on a phone). Only one form is in the page: the one that shows, chosen once the window is known (one listener for the phone's width and one watcher of each list's width for the whole page). A server-rendered page holds both light forms until it hydrates, and CSS chooses meanwhile, so it starts right. The tooltips are made the first time an icon is pointed at or focused (an off icon's at once, since its reason is its description), and the menu when its "…" is clicked, tapped or reached by the keyboard (made when the click is over, never in the middle of a press: a button swapped under a press takes the press with it), so 2,000 rows hold 12.5 nodes each on a computer and no closed tooltip or menu (`/row-actions/many`, `tests/row-actions.spec.ts`). They look, open and read as before: a press or tap on a "…" not made yet opens its menu, and focus stays where it was.

### Toaster and toast

```tsx
import {Toaster, toast} from '@da-facility/ui';

// Once, anywhere in the app.
<Toaster position="bottom-right" />

// From any code, such as a click handler.
<Button label="Archive" onClick={event => toast('Message archived', {
  description: 'It is in the archive folder.',
  action: {label: 'Undo', onClick: restore},
  from: event.currentTarget,
})} />
```

[Sonner](https://sonner.emilkowal.ski) (the toast shadcn/ui uses) in the Astryx theme: the card, text, buttons and icons take their colours, radius and shadow from the theme's tokens, so they follow the app's light and dark mode. `toast(message, options)` and `toast.success`, `.info`, `.warning`, `.error`, `.loading`, `.message`, `.custom` and `.promise` are Sonner's own, with its options (`description`, `action`, `cancel`, `duration`, `id`, `closeButton`, `onDismiss`, …), and `toast.dismiss(id)` hides one. The same `id` updates a toast in place.

- **`from`.** Pass the element that showed the toast (`event.currentTarget`), its `DOMRect`, or a viewport point, and the toast arrives from there like a shooting star: a star with a fading trail flies from its centre on a slight curve to where the toast sits, speeding up for about 240ms so it lands at its fastest. The trail is one smooth shape, widest and brightest at the star and fading to nothing behind it. On impact the card grows out of the landing point in about 200ms: a stand-in with the card's own surface, border, corners and shadow bursts out from the star's dot and settles, getting taller and wider together as its colour turns from the trail's to the card's, and the real card takes over on its last frame. Meanwhile the rest of the trail slides in after the star and fades, so the toast absorbs it, and once the card is open its text fades in. The star starts behind the element it came from, emerging from under it. It is quick enough that the eye is led rather than made to follow. Without `from`, or when the person prefers reduced motion, the toast slides in as Sonner's do. The trail is drawn on a short-lived canvas beneath the toasts and the opening is a Web Animation; nothing listens to scroll or resize.
- **Replacing a toast.** When `from` is an element inside another toast, such as its action button, the new toast takes that one's place instead of arriving: a wave in the trail's colour spreads from the pressed element and wipes the card clean, the card resizes to the new content where it stands in the stack, and the new content fades in. Nothing of the old toast carries over, and it is not dismissed, so an action like `onClick: event => toast.success('Message restored', {from: event.currentTarget})` turns the toast into its result.
- **`arrival`.** Sets how the shooting star looks: `color` (any CSS colour or token, the theme's `--color-accent` by default), `tailLength` (how much of the flight the trail covers, as a percentage, 45 by default) and `fadeOut` (how long the trail takes to vanish into the toast after impact, 180 ms). They are also the custom properties `--da-toast-arrival-color`, `--da-toast-trail-length` and `--da-toast-trail-fade-out` on the toaster, for setting in CSS. `momentum` starts the card a little back along the star's path so it settles onto its place, carrying the star's motion. `tintByType` colours the trail of error toasts red and of warning toasts yellow instead (`--da-toast-arrival-error-color` and `--da-toast-arrival-warning-color`, from the theme's data colours by default). The neutral theme's accent is near-black in light mode and near-white in dark mode, so pass a colour such as `var(--color-data-categorical-blue)` for a coloured trail.
- **`Toaster` props.** Besides `arrival`, `position`, `visibleToasts`, `expand`, `duration`, `gap`, `closeButton`, `richColors`, `offset`, `mobileOffset`, `hotkey`, `swipeDirections`, `icons`, `toastOptions`, `id`, `dir` and `label` pass through to Sonner. The theme follows Astryx's `Theme`, and the region's name and the close button's label are translated.
- **Custom cards.** `toast.custom` renders exactly what you return, unstyled; give it a card of its own.

Sonner is a dependency of the package, so apps do not install it themselves.

## Media colours

Photographs read true on a dark ground, so the surfaces they sit on stay dark in light and dark mode alike: the media viewer and `LoginEmailCode`'s brand panel. Their colours are these custom properties, with a neutral dark as the fallback:

| Property | What it colours | Fallback |
| --- | --- | --- |
| `--da-media-canvas` | The ground behind the photograph | `#121316` |
| `--da-media-surface` | Panels and buttons on the canvas | `#1d1f23` |
| `--da-media-text` | Text on the canvas | `#f2f2f0` |
| `--da-media-text-secondary` | Labels and meta text on the canvas | `#a3a6ad` |
| `--da-media-border` | Hairlines on the canvas | `rgb(255 255 255 / 0.13)` |
| `--da-media-accent` | The one strong action on the canvas | `#f2f2f0` |
| `--da-media-on-accent` | Text on that action | `#121316` |

Set them on `:root` (or any ancestor) from the app's theme, such as `--da-media-canvas: #14161a`. Inside these surfaces Astryx's own colour tokens (`--color-text-primary`, `--color-background-surface`, `--color-accent` and the rest) are pointed at the same colours, so Astryx components in a slot, such as the viewer's panel, come out light on dark without a second theme. `--da-media-radius` (4px) rounds the photograph in the viewer and the grid's tiles.

## Translations

Built-in text, such as "Close menu", "Login" or "Ask anything", goes through Astryx's `InternationalizationProvider`, so one provider translates Astryx and this package. Without one, everything is English and nothing needs setting up.

The package ships its catalogues as `@da-facility/ui/locales/en.json` (every key, with a note for translators) and `@da-facility/ui/locales/hr.json` (Croatian):

```tsx
import {InternationalizationProvider} from '@astryxdesign/core/i18n';
import hr from '@da-facility/ui/locales/hr.json';

<InternationalizationProvider locale="hr" messages={{hr: {...hr, ...astryxCroatian}}}>
  <App />
</InternationalizationProvider>
```

Keys start with `@da-facility.`. Change single strings with the provider's `overrides`, for example `overrides={{en: {'@da-facility.loginSplit.submit': 'Sign in'}}}`. Anything without a translation falls back to English. Props such as `title`, `label` and `placeholder` still win when they are set.

## Develop

```sh
bun install
bun run dev            # catalogue at http://localhost:5174
bun run typecheck
bun run test           # browser tests, desktop and mobile
bun run test:headless  # the same without native bounce, which opens visible windows
bun run test:package   # pack, install into a fresh app, and test it there
bun run screenshots    # desktop and mobile captures in artifacts/screenshots
bun run behaviour:record   # record how every catalogue state looks and reads, as a baseline
bun run behaviour:compare  # compare with the baseline after a change; the report shows every difference
bun run build          # the package, into dist/
```

```
src/                   the published package
  layouts/  templates/  components/
catalogue/             local app that renders every example
  examples/            one folder per example, written like consuming app code
  examples.ts          the catalogue's list of examples and their tweaks
tests/                 Playwright tests; package.spec.ts tests the packed package
```

Examples import `@da-facility/ui`, which the catalogue maps to `src/`, so each example also shows how an app would use the package. The catalogue menu keeps the current example's tweaks in view beside its draggable bar, including a dark mode switch for every example; the list of examples opens from the bar (⌘K / Ctrl+K). `/render/<example>` shows an example on its own.

To add something to the package:

1. Build it in `src/` and export it from `src/index.ts`.
2. Add an example in `catalogue/examples/` and register it in `catalogue/examples.ts`.
3. Add tests in `tests/`.

To open the catalogue on another device, list the extra host names in `.env.local`:

```ini
CATALOGUE_ALLOWED_HOSTS=my-machine.tailnet.ts.net
```

The native-overscroll tests run only on macOS, in visible Chromium windows, after the rest of the suite, because rubber-banding exists only there and measuring it is timing-sensitive. WebKit tests check the CSS bounce switches resolve the same way in Safari's engine. Neither replaces trying it on a real iPhone. Without a running `bun run dev`, the tests build the catalogue and serve that.

## Release

Releases are published to npm from a version tag; the steps are in "Releasing" in [AGENTS.md](AGENTS.md). Each release's notes are its section of `CHANGELOG.md`.

The package is MIT licensed (`LICENSE`). Code adapted from Astryx keeps its license notice in `LICENSE.third-party`, which ships with the package.
