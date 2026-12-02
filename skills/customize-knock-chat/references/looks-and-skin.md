# Looks, colours, pictures and motion

The chat's look is its skin: `skin` in `init({ chat })`, `knock.chat.configure({ skin })`, or
`knock.chat.setSkin(skin)`. The names and the agent's picture are options next to it.

## How a skin works

- Each key you set replaces that part of the look. The chat fills in the rest from the look.
- A skin from code that names a `preset` drops the look set in your Knock tag. Without a `preset`,
  your keys go over the tag's look. With no preset anywhere, the chat starts from `harbor`.
- When your tag's config has no chat, your code is the chat's only setup. The look, the names and
  the launcher saved in Knock don't reach it.
- `setSkin(skin)` replaces the whole skin you set from code. `resetSkin()` drops it, back to your
  Knock tag's look. `configure({ skin: null })` clears it too.
- When the chat can't use a value, it uses another one in its place: the look's colour for a
  colour, and a default or the nearest number in range for the rest. Colours, named values
  (`mode`, `motion.preset`, `layout.mode`, `bubble.icon`, ...), `layout.zIndex` and
  `layout.sidebar.*` then print one `Vendor chat:` warning. Other numbers clamp to their range, and
  `layout.position` and an unknown `typography.pairing` fall back, all without a warning.

Keep the skin in one function, so every call passes all of it:

```ts
// lib/knock-chat.ts
import type { KnockChatSkin } from '@knock-ai/sdk';

export function chatSkin(mode: 'light' | 'dark' | 'auto'): KnockChatSkin {
  return {
    preset: 'harbor',
    mode,
    colors: { brand: '#E4572E' },
    colorsDark: null,
  };
}
```

Leave `preset` out when the user keeps the tag's look.

```ts
import { knock } from '@knock-ai/sdk';
import { chatSkin } from './lib/knock-chat';

knock.init({ tagId: knockTagId, chat: { skin: chatSkin('light') } });

knock.chat.setSkin(chatSkin('dark'));
```

## Presets

`skin.preset` takes six names. Each one sets every part of the look: colours, type, shape, size,
the bubble and the motion.

| `preset` | What it looks like | Mode it starts in | Motion |
|---|---|---|---|
| `harbor` | Calm and confident. The default look. | `auto`: the visitor's system | morph, `smooth`, with the `liquid` effect |
| `nightshift` | Dark, technical, amber | `dark` | morph, `snappy` |
| `fieldbook` | Editorial, airy and quiet. A "Talk to us" bubble on the left. | `light` | morph, `calm` |
| `signal` | Loud and flat, with square corners | `light` | morph, `snappy` |
| `terminal` | A command line that talks back. A "chat" prompt as its bubble. | `dark` | fade |
| `pixel` | Pixel art: two characters, one conversation. A robot as its bubble. | `auto` | appear |

The SDK passes other names through to the chat as they are. Use only the six above, unless
`KnockChatPreset` in the installed types names more.

- `terminal` takes its colours from its scheme (`skin.terminal`). Of `colors` it reads only `brand`,
  which some schemes use as their accent. It shows the agent as a name and its bubble as a prompt.
  It has no picture in its header, so of your pictures it shows only the wall.
- `pixel` starts from its palette, `skin.pixel.palette`: `parchment` (the default), `moss`,
  `arcade`, `lagoon` or `ink`. Your `colors` keys still replace it. A picture covers the agent's
  sprite and the bubble's.

```ts
// in chatSkin(mode)
preset: 'pixel',
pixel: { palette: 'lagoon' },
```

## Colours

`skin.colors` sets the chat's colours, one key per part (the `KnockChatColors` type).

| Group | Keys |
|---|---|
| Background | `bg` (the chat), `surface` (menus, cards, chips, code blocks), `surfaceRaised` (hovered items, table headers, day stamps), `headerBg`, `launcherBg` (the bubble), `agentBubble`, `userBubble` |
| Text | `text`, `textMuted` (times, hints, placeholders), `headerFg`, `launcherFg`, `agentBubbleText`, `userBubbleText`, `onBrand` (on `brand`), `onAccent` (on `accent`), `brandInk` (links) |
| Border | `border` (borders and dividers), and its width `shape.borderWidth`: 0 to 3 pixels, default 1 |
| Brand | `brand` (buttons, and in most looks the visitor's messages and the chat's bubble), `accent` (unread badges and dots), `positive` (success marks), `focusRing` (keyboard focus) |

```ts
// in chatSkin(mode)
colors: { brand: '#E4572E', bg: '#FFFFFF', text: '#14161C', border: '#D0D5DD' },
colorsDark: null,
shape: { borderWidth: 2 },
```

- A value is a hex colour, `#RGB` or `#RRGGBB`. Any key but `brand`, `bg` and `text` can also name
  another colour: `'$brand'`, `'$onBrand'`, `'$text'`, `'$surface'` or `'$bg'`. `'auto'` lets the
  chat choose `onBrand`, `onAccent`, `headerBg` (it takes `bg`) and `headerFg`.
- Any other value prints a console warning, and that key keeps the look's colour. A name or
  `'auto'` on `brand`, `bg` or `text` makes the chat drop all of `colors` and use the look's.
- A key you leave out keeps the look's colour. Unless the look sets them, `userBubble`,
  `launcherBg`, `focusRing` and `brandInk` follow `brand`, `userBubbleText` and `launcherFg` follow
  `onBrand`, `headerBg` follows `bg`, and `agentBubbleText` and `headerFg` follow `text`. So
  `brand` alone is often enough.
- When `onBrand` on `brand`, or `headerFg` on `headerBg`, is below a 4.5:1 contrast, the chat uses
  white or a dark ink instead. It makes `brandInk` lighter or darker until it reaches 4.5:1 on
  `surface`. It uses the other text colours as you give them, so check their contrast.

**Finding the brand colour.** Take it from the user, or from the project's own styles: a CSS custom
property (`--brand`, `--primary`, `--accent`), Tailwind's `theme.extend.colors` or `@theme` block,
or a design-tokens file. A value in another format (`rgb()`, `hsl()`, `oklch()`) must become hex
first: convert it, and show both values in the plan. When the site has a dark-mode value of the
colour, use it in `colorsDark`.

## Light and dark

`skin.mode` is `'light'`, `'dark'` or `'auto'`. `'auto'` follows the visitor's system setting, not
a theme switch on your site.

- A look made for light mode uses `colorsDark` in dark mode. `nightshift`, made for dark mode, uses
  `colors` there and `colorsLight` in light mode.
- Most looks have their own dark colours, and `harbor` follows the visitor's system. So set
  `colorsDark` as well, or `colorsDark: null` to make the chat derive dark colours from your
  `brand`, or `mode: 'light'`. With `colors` alone, a visitor in dark mode sees the look's dark
  colours, not yours.
- `colorsLight` is the light palette of a dark look (`nightshift`), shown in light mode. `null`
  makes the chat derive it.

| The site | Set |
|---|---|
| Light only | `mode: 'light'` |
| Follows the visitor's system, with no switch | `mode: 'auto'`, and `colorsDark` or `colorsDark: null` |
| Has its own light and dark switch | `mode` from the site's current theme, and `setSkin()` again each time it changes (below) |
| Dark only | `mode: 'dark'`, and `colorsDark` or `colorsDark: null` |

### Follow the site's theme

Read the site's theme where the site keeps it, and call `setSkin()` with the whole skin when it
changes. This version watches a `dark` class on `<html>`:

```ts
import { knock } from '@knock-ai/sdk';
import { chatSkin } from './lib/knock-chat';

const siteMode = (): 'light' | 'dark' =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

let mode = siteMode();
knock.chat.setSkin(chatSkin(mode));

new MutationObserver(() => {
  if (siteMode() === mode) return;
  mode = siteMode();
  knock.chat.setSkin(chatSkin(mode));
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
```

- Match the site's own marker: for `data-theme="dark"`, read
  `document.documentElement.dataset.theme` and watch `attributeFilter: ['data-theme']`.
- When the site's theme code gives the current theme (a hook, a store, an event), use that instead
  of the observer. React and next-themes: [nextjs-react.md](nextjs-react.md).
- Run it in the browser only, once per page load.

## Pictures

The agent's picture is an option. The skin's `assets` group gives a picture to three places of the
chat: `bubble`, `wall` and `header`.

```ts
// in chatSkin(mode), next to the colours
assets: { bubble: '/brand/mark.svg', wall: '/brand/pattern.svg', header: '/brand/logo.svg' },
```

```ts
knock.chat.configure({ agentImageUrl: '/brand/agent.png' });
```

| Picture | What it shows | Without it, or when it fails to load |
|---|---|---|
| `agentImageUrl` | The AI agent's picture, in the header, beside its messages and on its message over the bubble. Your reps keep their own photos. | The first letter of `brandName` on your brand colour, or the spark icon when there is no `brandName`. |
| `assets.bubble` | The bubble's picture, in place of its icon, with or without a label. | The bubble's icon (`skin.bubble.icon`). |
| `assets.wall` | The background of the conversation, as a soft pattern. It replaces the look's own wall. | The look's own background. |
| `assets.header` | Your logo, in the header in place of the agent's picture. It keeps its own shape: as tall as the agent's picture, and up to four times as wide. When a rep joins, the header shows the rep. | The agent's picture. |

- Each one takes an `https://` or `http://` URL, or a path on your site (such as
  `/images/logo.png`), resolved against the page. With a base path (Next.js `basePath`), include
  it. The chat ignores anything else, such as a `data:`, `blob:` or `javascript:` URL. `null`
  clears a picture.
- The chat asks for each picture with no referrer.
- No look has a picture of its own in these places.
- Use files that are in the project, or URLs the user gives. Never use a URL you made up.
- With a Content-Security-Policy, add each picture's host to `img-src` when it isn't the site
  itself, and `data:` for the wall.

**The wall** is never drawn in your picture's colours. The chat takes the picture's shape (the parts
that are not transparent) and draws it as a soft tone of the chat's text colour over the look's
background. So the messages stay easy to read, in light and dark mode.

- Use a PNG or SVG pattern on a transparent background. A picture with no transparent parts gives
  an even tint.
- The chat repeats it as a tile. It makes a picture larger than 512 pixels on its long side smaller,
  to 512 pixels.
- The chat downloads it when the visitor first opens the chat, not at page load.
- A wall from another origin needs CORS: its host must send `Access-Control-Allow-Origin` (`*`, or
  your page's origin). Without it the chat shows the look's own background. A wall on your own site
  needs nothing.

## Names

```ts
knock.chat.configure({ brandName: 'Acme', agentName: 'Ava' });
```

`brandName` and `agentName` are the names the chat shows. Use the names the user gives, or the
product name the site already uses.

## Type, shape, size and place

The SDK's types leave these groups open. The keys below are the ones the chat reads. The defaults
are the chat's own. A preset can set other values. The chat clamps a number out of range to that
range.

**`typography`**

| Key | Values |
|---|---|
| `pairing` | The fonts: `geist` (the default), `plex` (IBM Plex Sans and Mono), `archivo`, `schibsted` (Schibsted Grotesk and Newsreader), `figtree` (Figtree and Unbounded), `jakarta` (Plus Jakarta Sans and Bricolage Grotesque), `lato`, `roboto`, `system` (the visitor's system font), `pixel`. An unknown name uses `geist`. |
| `size` | The text size in pixels, 12 to 20. Default 15. |
| `loadFonts` | `true` (default): the chat links its fonts from Google Fonts at the first open. `false`: it links none, and uses the font faces your page serves, or the fallbacks in its font stack. |
| `body`, `display`, `mono` | A CSS `font-family` list that replaces the pairing's for body text, headings or code. Your page must serve the font, unless the chat links it from Google Fonts. When you replace all three, the chat loads none of the pairing's fonts. It still links each family your stacks name in double quotes when that family is on its Google Fonts list (such as Roboto, Lato or Figtree). Add `loadFonts: false` when your page serves those faces itself. |

**`shape`**: `radius` is the corner radius in pixels, 0 to 28 (default 20). `borderWidth` is 0 to 3
(default 1).

**`layout`**

| Key | Values |
|---|---|
| `position` | `'right'` (default) or `'left'`: the corner of the bubble and the panel. |
| `offset` | The gap from the window's edges, 0 to 48 pixels. Default 20. |
| `width`, `height` | The panel's size: width 320 to 480 (default 384), height 480 to 800 (default 640). |
| `expand` | `true` adds a header button that fills the window with the chat. Default `false`. |
| `zIndex` | 1 to 2147483647. Default 2147483000. |
| `mode` | `'panel'` (default) or `'sidebar'`: see [inline.md](inline.md#docked-to-the-side-sidebar). |

**`bubble`**

| Key | Values |
|---|---|
| `size` | 44 to 72 pixels. Default 52. |
| `label` | A text of up to 24 characters. It makes the bubble a pill with that text. |
| `icon` | The bubble's icon. Default `'chat'`. An unknown name prints a warning and shows `'chat'`. For your own mark on the bubble, use `assets.bubble`. |
| `late` | With `launcher: 'buttons'`, `false` never adds the bubble after a conversation ([launcher-and-buttons.md](launcher-and-buttons.md#launcher)). Default `true`. It needs knock-tag 0.10.2 or later. |

**`responsive`**: `mobilePresentation`, how the chat opens on a phone: `'fullscreen'` (the default,
the whole screen), `'sheet'` (a sheet that rises from the bottom) or `'floating'` (a card that floats
over the page).

**`direction`**: `'ltr'` (default) or `'rtl'`.

## Motion

`skin.motion` sets how the chat opens and closes.

| Key | Values |
|---|---|
| `preset` | `'morph'` (default), `'fade'`, `'crt'` or `'appear'` |
| `curve` | `'smooth'` (the default: settles softly, opens in 520 ms, closes in 300 ms), `'snappy'` (fast and crisp: 360 ms and 210 ms), `'calm'` (unhurried, no overshoot: 720 ms and 420 ms) |
| `speed` | 0.25 to 2. Default 1. The chat divides the times by it, so 2 is twice as fast. |
| `webgl` | An effect over the morph: `'off'` (default), `'liquid'`, `'ripple'` or `'dissolve'` |

- **`morph`**: the panel grows out of what opened it and shrinks back into it when it closes: the
  bubble, or the `data-knock-chat` element the visitor clicked
  ([launcher-and-buttons.md](launcher-and-buttons.md#the-morph-out-of-your-button)). It moves on
  two curves, so its path bends toward the corner. An open with nothing to grow out of fades, such
  as `knock.chat.open()` when there is no bubble.
- **`fade`**: the panel fades in and out.
- **`crt`**: a bright line opens into the panel, like an old screen switching on. The close plays it
  back: down to the line, then to a dot.
- **`appear`**: a short fade with a small scale toward the bubble's corner, 200 ms in and 160 ms
  out.

The effects (`webgl`):

- They play only with `preset: 'morph'`. With another preset, `webgl` does nothing.
- `liquid` carries a body across, from the origin to the panel. `ripple` and `dissolve` reveal the
  panel from the corner.
- Out of a page button, only `liquid` plays: `ripple` and `dissolve` play as `liquid` there.
- Where WebGL can't run, the morph plays without the effect.

Where each motion plays:

- On a phone in full screen, the morph fades: a full-screen panel has no edge to morph.
- A sheet rises from the bottom, and a sidebar slides in from its edge, unless the preset is
  `'fade'`.
- `crt` and `appear` play the same on every layout.
- An inline chat has no open and close motion ([inline.md](inline.md)).
- When the visitor's system asks for reduced motion, every open and close is a short fade, with no
  effect, whatever the skin says.

```ts
// in chatSkin(mode), next to the colours
motion: { preset: 'morph', curve: 'snappy', webgl: 'liquid' },
```

Every `setSkin(chatSkin(mode))` then keeps it ([How a skin works](#how-a-skin-works)). Keys you
leave out of `motion` keep the look's values. For a morph out of the site's own button,
give that button `data-knock-chat`: see [launcher-and-buttons.md](launcher-and-buttons.md).
