# What opens the chat

The chat opens from its own bubble, from elements of your page that carry `data-knock-chat`, or from
your code with `knock.chat.open()`.

## `launcher`

`launcher` decides what opens the chat. Set it in `init({ chat })` or `knock.chat.configure()`.

```ts
knock.init({ tagId: knockTagId, chat: { launcher: 'buttons' } });
```

| `launcher` | The chat's bubble | `data-knock-chat` elements |
|---|---|---|
| `'both'` (default) | Shows | Open the chat, also the ones added to the page later |
| `'bubble'` | Shows | Only the ones on the page when the chat loads open it |
| `'buttons'` | Hidden, until the visitor has sent a message and closed the chat (never with `skin.bubble.late: false`) | Open the chat, also the ones added to the page later |

- **`'buttons'` and the bubble.** With `'buttons'`, the chat's bubble appears after the visitor has
  sent a message and closed the chat, so they can come back to the conversation. It appears in the
  chat's corner (`skin.layout.position`). Don't hide it from the page's CSS or by reaching into the
  chat.
  - For a site whose own launcher is always on screen, set `bubble: { late: false }` in the skin,
    inside `chatSkin()`, so every `setSkin()` keeps it
    ([looks-and-skin.md](looks-and-skin.md#how-a-skin-works)).
  - A value that isn't `true` or `false` warns once and counts as `true`.
  - With `'bubble'` or `'both'` it does nothing.
  - It needs knock-tag 0.10.2 or later. An older tag ignores it.
- **`'buttons'` with no element.** When the page has no `data-knock-chat` element, the console says:
  `Vendor chat: launcher "buttons" found no Knock button on the page. Add data-knock-chat to an element, or use launcher: "both".`
- **`'bubble'` with elements.** When the page has `data-knock-chat` elements at load, the console
  says:
  `Vendor chat: launcher "bubble" attached the Knock buttons on the page at load; use launcher: "both" to also pick up buttons added later.`
  In a single-page app, elements that a later route renders don't open the chat. Use `'both'`.
- **A site with no bubble anywhere**: `'buttons'`, with a `data-knock-chat` element on each page
  that should open the chat.
- In sidebar mode, `layout.sidebar.trigger: 'tab'` shows a tab on the page's edge in place of the
  bubble ([inline.md](inline.md#docked-to-the-side-sidebar)).
- An inline chat has no bubble ([inline.md](inline.md)).

## Your own button: `data-knock-chat`

A click on an element with `data-knock-chat` opens the chat. With the SDK, this works once your
code uses the chat: `chat` in `init()` is enough.

```html
<button type="button" data-knock-chat>Chat with us</button>
<a href="/contact" data-knock-chat data-knock-send="I would like a demo">Book a demo</a>
```

| Attribute | What it does |
|---|---|
| `data-knock-chat` | Opens the chat. A value opens that screen. |
| `data-knock-screen` | The screen to open, when `data-knock-chat` has no value. |
| `data-knock-send` | Sends this message for the visitor, once per conversation. |
| `data-knock-message` | Fills in the message box. |

- **In React (JSX), write `data-knock-chat=""`.** A bare `data-knock-chat` renders as
  `data-knock-chat="true"`, and the chat reads `"true"` as the name of a screen.
- **Use a `<button>` or an `<a href>`.** On another element the chat adds `role="button"` and
  `tabindex="0"`. The console then says:
  `Vendor chat: a Knock trigger that is not a <button> or <a href> was given role="button"; a <button> is better.`
- **The chat sets `aria-haspopup`, `aria-controls` and `aria-expanded`** on each element, and keeps
  `aria-expanded` in step with the chat. Don't set these three yourself.
- **A click handler of your own on the element still runs.** Don't call `knock.chat.open()` in it
  as well.
- **A click the page takes stays the page's.** If the page's own code calls `preventDefault()` on
  the click (a client-side router's link does), the chat leaves it alone. Put `data-knock-chat` on a
  plain `<button>` or `<a href>`, not on a router `<Link>`.
- **On a link**, a middle click, or a click with a modifier key, still opens the link.
- **Before the chat loads**, a click opens the chat once it loads. A link that opens in the same
  tab waits 2.5 seconds at most, then the browser follows it.
- **When the chat can't show** (no magic link, a failed download, a page inside an iframe), the
  element keeps its own behaviour. So an `<a href>` to the site's contact page still works then. A
  `<button>` with no handler of its own does nothing.
- **The chat ignores `data-knock-magic-link`.** For a button on another magic link, see
  [below](#a-button-for-another-magic-link).
- On a page inside an iframe the chat doesn't show, and the elements keep their own behaviour.

## The morph out of your button

With `skin.motion.preset: 'morph'` (most looks' motion), a click on a `data-knock-chat` element
opens the chat out of that element.

- The panel grows out of the element's box, and closes back into it.
- The element's background colour starts the morph when it is mostly opaque. An outline or text
  button cross-fades with the panel instead.
- While the panel is open, the chat hides the element with opacity only: it keeps its place in the
  layout and stays focusable. The element shows again when the chat closes into it.
- A click on that element while the chat is open closes the chat back into it.
- If the element is out of view when the chat closes (the page scrolled), the chat closes into its
  bubble, or toward the nearest edge of the window.
- With `skin.motion.webgl`, only `'liquid'` plays out of a page button.
- On a phone in full screen, or when the visitor's system asks for reduced motion, the chat fades
  instead ([looks-and-skin.md](looks-and-skin.md#motion)).

`knock.chat.open()` opens out of the chat's bubble, or with a fade when there is no bubble. For the
morph out of your own button, use `data-knock-chat` on it, not an `onClick`.

## `knock.chat.open()` from code

```ts
import { knock } from '@knock-ai/sdk';

helpButton.addEventListener('click', knock.chat.open);
pricingButton.addEventListener('click', () => knock.chat.open({ send: 'Tell me about pricing' }));
```

- `knock.chat.open` can go straight to a click handler (`onClick={knock.chat.open}` in React). The
  chat ignores the click event and opens as `open()` does.
- `knock.chat.close()` closes it.
- Calls made before the Knock tag is ready wait, and reach the chat in order.
- An inline chat is always shown: there `open()` starts the conversation, and `close()` does
  nothing ([inline.md](inline.md)).

## Opening with a first message

| Option | Attribute | What it does |
|---|---|---|
| `starters` | | Up to 4 suggested first messages. They go away after the visitor's first message. |
| `open({ send })` | `data-knock-send` | Sends this message for the visitor, once per conversation. |
| `open({ message })` | `data-knock-message` | Fills in the message box. The visitor sends it. |
| `open({ screen })` | `data-knock-chat="<screen>"` or `data-knock-screen` | Opens this screen of the chat. |

```ts
knock.chat.configure({ starters: ['How much does it cost?', 'Can I see a demo?'] });
```

```html
<button type="button" data-knock-chat data-knock-send="I would like a demo">Book a demo</button>
<button type="button" data-knock-chat data-knock-message="I have a question about pricing">Ask about pricing</button>
```

- Use the text the user gives. Don't write a message for them.
- `send` goes once per conversation: a second click with the same message sends nothing more.
- **Screens.** The chat has one screen, `chat`, unless the `screens` option adds more. Use a screen
  name only when the project's `screens` option defines it. An unknown name opens the chat's start
  screen, and the console warns.

## A button for another magic link

The chat runs on one magic link at a time. To open it on another link, call `open()` with
`magicLinkId` from the click:

```ts
pricingChatButton.addEventListener('click', () => knock.chat.open({ magicLinkId: 'the-pasted-magic-link-id' }));
```

- The chat stays on that link for later `open()` calls, until code sets another one.
  `knock.chat.configure({ magicLinkId: null })` goes back to your Knock tag's link.
- Each link has its own conversation.
- When your tag's config has no chat, a link passed only to `open()` does not start the chat. Set
  one in `init({ chat })` or `configure()` too.
- The link must belong to your workspace. Use only IDs the user pasted.

## Your own launcher while the chat is open

To change your own launcher while the chat is open (hide it, ease it out, swap its label), follow
`chat:open` and `chat:close` ([events.md](events.md)). Change only your own element.

```ts
knock.on('chat:open', () => launcher.classList.add('is-away'));
knock.on('chat:close', () => launcher.classList.remove('is-away'));
```
