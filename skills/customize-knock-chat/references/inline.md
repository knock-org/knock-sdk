# Inline, and docked to the side

The chat floats over the page by default: a bubble, and a panel that opens from it. It can also
show inside an element of a page (inline), or dock to one side of the window (sidebar).

## Inline (`container`)

With `container`, the chat shows inside an element of your page.

```html
<div id="support-chat" style="height: 600px"></div>
```

```ts
import { knock } from '@knock-ai/sdk';

knock.init({ tagId: knockTagId, chat: { container: '#support-chat' } });
```

`container` is the element, or a CSS selector for it. Set it in `init({ chat })`, or later with
`knock.chat.configure({ container })`.

- The chat fills the element and is always shown. It has no bubble and no close button.
- Give the element a height, and leave it empty. An element with no height shows no chat.
- The skin styles the chat. The parts of a skin that place, size or open the floating chat have no
  effect: `layout`, `bubble`, `responsive`, and the open and close motion.
- The conversation starts at the visitor's first action: a click in the message box, a starter, a
  message, or a click on a `data-knock-chat` element. A page view alone never starts it. Call
  `knock.chat.open()` to start it at page load, so every visitor gets the welcome message. A
  returning visitor sees their conversation at once.
- `open(options)` starts the conversation and applies its options. It does not scroll the page and
  does not move the focus. `close()` does nothing, also before the chat loads.
- A click on a `data-knock-chat` element scrolls the chat into view and moves the focus to it. A
  click made before the chat loads does the same once it loads.
- `chat:open` fires when the chat shows in the element: when it loads, not at a click.
  `chat:close` fires when it stops showing: the element left the page or is hidden, or `container`
  became `null`.
- Escape doesn't close an inline chat. It stays the page's key.
- It works the same whether your tag's config has the chat or the tag loads it at your first call.

### In a single-page app

The chat looks up a selector once: when the chat loads, or when you set it after that. In a
single-page app the element may not be on the page yet. So pass the element from the component
that renders it, and set `container` back to `null` when the component goes:

```tsx
import { useEffect, useRef } from 'react';
import { knock } from '@knock-ai/sdk';

export function SupportChat() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    knock.chat.configure({ container: ref.current });
    return () => knock.chat.configure({ container: null });
  }, []);
  return <div ref={ref} style={{ height: 600 }} />;
}
```

- This page shows the chat inline, and the other pages show the floating chat. For a site with no
  bubble at all, add `launcher: 'buttons'` to `chat` in `init()`.
- When one page with the chat follows another, the two calls come together. The chat moves to the
  new element as it is, and `chat:close` fires, then `chat:open`.
- An effect that runs twice (React's Strict Mode) is safe: the chat doesn't move or reload.
- Vue: do it in `onMounted` with a template ref, and undo it in `onUnmounted`. Angular: in
  `ngAfterViewInit` with an `ElementRef`'s `nativeElement`, and undo it in `ngOnDestroy`.

### Setting `container` again

| `configure({ container })` with | What happens |
|---|---|
| Another element | The chat moves there. The conversation stays. |
| The element the chat is in | Nothing. |
| `null` | The floating chat comes back, closed. The conversation stays. A message the visitor was typing does not. |
| A selector that matches no element | No chat shows, and the console says so once. Set `container` again when the element is on the page. |
| Anything else (a jQuery object, for example) | The chat floats, and the console says so once. |

When the element leaves the page and you don't set `container` again, the chat leaves with it. No
chat shows, not even a bubble, and the conversation goes on. The next `configure({ container })`
shows the same conversation.

### What the console says

- `Vendor chat: container "#support-chat" is not on the page; the chat shows when configure({ container }) names an element.`
  (with your selector)
- `Vendor chat: the chat's container has no height: give it one, for example height: 600px.`
  (2 seconds after the chat shows in the element)

## Docked to the side (sidebar)

In sidebar mode the chat docks to one side of the window, at its full height. Use it where the
visitor keeps reading while they chat, such as documentation or a product. Turn it on in the skin,
with `layout.mode` and `layout.position`. Put it in `chatSkin(mode)`, the one function that builds
the skin:

```ts
// in chatSkin(mode), next to the colours
layout: { mode: 'sidebar', position: 'right', sidebar: { width: 420, behavior: 'push', trigger: 'tab' } },
```

Every `setSkin(chatSkin(mode))` then keeps it ([looks-and-skin.md](looks-and-skin.md#how-a-skin-works)).

`layout.sidebar` takes these keys. Each one is optional.

| Key | Default | What it does |
|---|---|---|
| `width` | `400` | The width in pixels. It stays between `minWidth` (default `320`) and `maxWidth` (default `640`), and the page keeps at least 320 pixels. |
| `resizable` | `true` | The visitor can drag the sidebar's edge to change its width. |
| `behavior` | `'auto'` | `'push'` moves the page aside. `'overlay'` covers the page. `'auto'` pushes when at least 960 pixels of the page stay beside the sidebar, and covers it otherwise. |
| `pushTarget` | `'body'` | A CSS selector for the element that moves aside: the chat sets its margin on that side. |
| `trigger` | `'bubble'` | `'tab'` shows a tab on the edge of the page in place of the bubble. The tab shows its own mark, not `assets.bubble`. |
| `shortcut` | `'mod+i'` | The key that opens and closes the chat. `mod` is Cmd on a Mac and Ctrl elsewhere. It does nothing while the visitor types in a field of your page. `null` turns it off. |
| `persist` | `true` | A sidebar the visitor left open stays open on the next page of the same tab, and keeps the width they chose. |
| `defaultOpen` | `false` | Opens the sidebar on the first page a visitor sees in a tab, when it docks. |
| `breakpoint` | `768` | Below this window width, the chat does not dock. |

While the sidebar pushes the page, the chat sets two things on `<html>`. The site can use them to
move its own fixed elements, such as a fixed header or a cookie banner:

- The CSS variable `--knock-chat-inset-right` (or `--knock-chat-inset-left`): the sidebar's width
  in pixels.
- The attribute `data-knock-chat-sidebar="right"` (or `"left"`).

```css
.site-header { position: fixed; left: 0; right: var(--knock-chat-inset-right, 0px); }
```

Both go away when the sidebar closes or covers the page. Find the site's fixed elements on that
side, and offer this change for each.

The sidebar is for a desktop window. On a phone, below `breakpoint`, or in a window too small for
it, the chat does not dock. It opens as it does on a phone, in the presentation of
`responsive.mobilePresentation` (full screen by default). On a phone and below `breakpoint`, the
bubble shows in place of the tab. An inline chat ignores `layout.mode` and the `layout.sidebar`
keys.
