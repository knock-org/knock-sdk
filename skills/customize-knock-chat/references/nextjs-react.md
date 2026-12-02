# Next.js and React

`@knock-ai/sdk/react` is a client module: it's marked `'use client'`. `knock` from `@knock-ai/sdk`
is the same object as `useKnock()` returns, and works in any client code. On the server every call
does nothing, so call `knock.chat` in effects and event handlers, never in render.

## Where the chat's options go

`KnockProvider` takes `chat` with the other `init()` options. It calls `init()` once, when it mounts.
Changing its props later does nothing: use `knock.chat.configure()` or `knock.chat.setSkin()` for
later changes.

```tsx
// app/layout.tsx
import { KnockProvider } from '@knock-ai/sdk/react';
import { chatSkin } from '@/lib/knock-chat';

{knockTagId ? (
  <KnockProvider tagId={knockTagId} chat={{ launcher: 'both', brandName: 'Acme', skin: chatSkin('light') }}>
    {children}
  </KnockProvider>
) : (
  children
)}
```

- Keep the layout's existing guard on the tag id, and change only the `chat` prop.
- In the App Router, `KnockProvider` can render from the server root layout. Options that are plain
  data can go there: `skin`, `launcher`, `starters`, `brandName`, `agentName`, `agentImageUrl`,
  `magicLinkId`, `screens` and `test`. A function (`headless`) or an element (`container`) can't
  pass from a server component: set them from client code ([below](#headless), [inline](#inline)).
- Put `chatSkin()` in a plain module, such as `lib/knock-chat.ts`, with no `'use client'`. Then the
  server layout and client components can both import it.

## Follow the site's theme

When the chat follows the site's theme, leave `skin` out of the provider's `chat` prop. A small
client component sets it, and sets it again when the theme changes. With `next-themes`:

```tsx
'use client';

import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import { knock } from '@knock-ai/sdk';
import { chatSkin } from '@/lib/knock-chat';

export function KnockChatTheme() {
  const { resolvedTheme } = useTheme();
  useEffect(() => {
    if (!resolvedTheme) return;
    knock.chat.setSkin(chatSkin(resolvedTheme === 'dark' ? 'dark' : 'light'));
  }, [resolvedTheme]);
  return null;
}
```

Render it once, inside the `ThemeProvider`, for example next to `children` where the layout renders
its providers. Calls made before the chat loads wait, and reach it in order.

Without `next-themes`, watch the marker the site puts on `<html>`:

```tsx
'use client';

import { useEffect } from 'react';
import { knock } from '@knock-ai/sdk';
import { chatSkin } from '@/lib/knock-chat';

const siteMode = (): 'light' | 'dark' =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export function KnockChatTheme() {
  useEffect(() => {
    let mode = siteMode();
    knock.chat.setSkin(chatSkin(mode));
    const observer = new MutationObserver(() => {
      if (siteMode() === mode) return;
      mode = siteMode();
      knock.chat.setSkin(chatSkin(mode));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return null;
}
```

Match the site's own marker: a `dark` class, or `data-theme` (then
`document.documentElement.dataset.theme === 'dark'` and `attributeFilter: ['data-theme']`).

## Different options on different routes

The chat stays on the page across client-side navigation. To change it per route, call
`configure()` or `setSkin()` from a client component when the route changes:

```tsx
'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { knock } from '@knock-ai/sdk';

export function KnockChatRoutes() {
  const home = usePathname() === '/';
  useEffect(() => {
    knock.chat.configure({ launcher: home ? 'both' : 'buttons' });
  }, [home]);
  return null;
}
```

- When both the route and the theme change the skin, build the skin from both in one component,
  and call `setSkin()` once per change.
- In the Pages Router, read the route with `useRouter()` from `next/router`.

## Opening the chat

- A `data-knock-chat` element needs no handler, so it can render from a server component. In JSX,
  write `data-knock-chat=""` ([launcher-and-buttons.md](launcher-and-buttons.md)):

  ```tsx
  <button type="button" data-knock-chat="" className="btn">Talk to us</button>
  ```

- Put `data-knock-chat` on a `<button>` or a plain `<a href>`, not on `next/link`'s `<Link>`.
  Before the chat loads, the router takes the click, and the chat leaves it alone
  ([launcher-and-buttons.md](launcher-and-buttons.md#your-own-button-data-knock-chat)).
- `onClick={knock.chat.open}`, or `onClick={() => knock.chat.open({ send: 'I would like a demo' })}`,
  needs a client component.
- For a morph out of the button, use `data-knock-chat`, not `onClick`.

## Inline

Render this client component on the page that shows the chat. It passes the element itself, and
gives it back when the page goes:

```tsx
'use client';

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

Rules and outcomes: [inline.md](inline.md).

## Headless

`headless` is a function, so it goes in `KnockProvider`'s `chat` prop from a client component.
`KnockProvider` can be in the server layout. Then move it into the app's client providers component
(a file that starts with `'use client'`), or create one and render it from the layout. Say so in
the plan.

Keep the client in module scope, and read it with `useSyncExternalStore`:

```tsx
// lib/knock-chat-client.ts
'use client';

import { useSyncExternalStore } from 'react';
import type { KnockChatClient } from '@knock-ai/sdk';

let client: KnockChatClient | null = null;
const waiting = new Set<() => void>();

export function onKnockChat(next: KnockChatClient): void {
  client = next;
  waiting.forEach((listener) => listener());
}

const subscribeClient = (listener: () => void) => {
  waiting.add(listener);
  return () => { waiting.delete(listener); };
};
const noop = () => () => {};

export function useKnockChat() {
  const chat = useSyncExternalStore(subscribeClient, () => client, () => null);
  const state = useSyncExternalStore(chat ? chat.subscribe : noop, () => (chat ? chat.getState() : null), () => null);
  return { chat, state };
}
```

```tsx
<KnockProvider tagId={knockTagId} chat={{ magicLinkId: 'the-pasted-magic-link-id', headless: onKnockChat }}>
  {children}
</KnockProvider>
```

A component then draws `state` and calls `chat.send()`, `chat.retry()` and `chat.resolveAction()`.
It calls `knock.chat.open()` when it shows the panel and `knock.chat.close()` when it hides it, and
shows the panel on `chat:open`. How to draw each part, and the rules: [headless.md](headless.md).

## Events

`useKnockEvent(event, handler)` from `@knock-ai/sdk/react` listens while the component is mounted:

```tsx
'use client';

import { useState } from 'react';
import { useKnockEvent } from '@knock-ai/sdk/react';

export function ChatLauncher() {
  const [away, setAway] = useState(false);
  useKnockEvent('chat:open', () => setAway(true));
  useKnockEvent('chat:close', () => setAway(false));
  return (
    <button type="button" data-knock-chat="" className={away ? 'launcher launcher--away' : 'launcher'}>
      Ask us
    </button>
  );
}
```

Payloads and the chat's errors: [events.md](events.md).
