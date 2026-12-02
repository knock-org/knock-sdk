# Chat events

`knock.on(event, handler)` calls `handler` each time the event fires. It returns a function that
stops it. You can call it before or after the SDK is ready.

```ts
import { knock } from '@knock-ai/sdk';

const off = knock.on('chat:open', ({ test }) => {
  console.log('Knock chat opened', test ? '(test mode)' : '');
});

off();
```

| Event | Payload |
|---|---|
| `chat:open`, `chat:close` | `{ test }`: `true` while the chat runs in test mode |
| `error` | `{ message, cause }`. `message` says what failed (below). For a chat error, `cause` has `code` and `status` when there are any, and `test`. |

- An inline chat fires `chat:open` when it shows in its element, and `chat:close` when it stops
  showing ([inline.md](inline.md)).
- With headless, they fire when `open()` or `close()` changes whether your UI is shown
  ([headless.md](headless.md)).
- No event carries the text of a message.

## What to use them for

- **Your own launcher**: hide it, or change its label, while the chat is open
  ([launcher-and-buttons.md](launcher-and-buttons.md#your-own-launcher-while-the-chat-is-open)).
- **Your own panel**, with headless: show it on `chat:open`.
- **The site's own analytics**: send "chat opened" the way the site already sends its events.
  Skip it when `test` is `true`.
- **Errors**: log them, or show a fallback such as a contact link when the chat can't start.

Add a handler once per page load, at app start, or remove it when its component goes. In React,
`useKnockEvent(event, handler)` from `@knock-ai/sdk/react` does both. In Vue and Angular, call
`knock.on()` when the component mounts and the returned function when it goes.

## The chat's `error` messages

| `message` | What it means |
|---|---|
| `'chat failed to load'` | The chat's code did not download: an ad blocker, your CSP or the network stopped it, or an open waited 15 seconds for it. It also fires when your tag's config has no chat and the tag is knock-tag 0.10.0 or earlier, or its script did not load. The chat stays off until the page reloads, `knock.chat` does nothing, and `data-knock-chat` elements keep their own behaviour. |
| `'chat failed to mount'` | The chat's code downloaded but could not start on the page. The chat stays off until the page reloads. |
| `'chat unavailable'` | Knock refused the chat. `cause.code` says why: `'external-api.chat.origin-not-allowed'` when this origin is not allowed, `'external-api.chat.not-found'` when the chat is switched off or the magic link is unknown, `'chat-unavailable'` when the chat was switched off while the visitor was connected, and `'external-api.chat.captcha-invalid'` when Knock asks for a verification step this site can't complete. The chat checks again from time to time and comes back by itself. It fires once each time the chat becomes unavailable. |
| `'chat could not start'` | The chat could not start the conversation, for example on a network error. `cause.status` is the HTTP status, `0` when the request did not reach Knock. |
| `'message not sent'` | A visitor message could not be sent. The chat marks it "Not sent", with a Retry button. |
| `'chat session ended; the next message starts a new one'` | The visitor's session is no longer valid. `cause.code` is `'session-invalid'`. |
| `'booking page could not open'` | With headless only: the booking page of an action did not open. |

In test mode `cause.test` is `true`. The `disabled` and `origin-blocked` scenarios fire
`'chat unavailable'` as a live chat would.

## In tests

`createKnockMock()` from `@knock-ai/sdk/testing` records the five calls as `chat.open`,
`chat.close`, `chat.setSkin`, `chat.resetSkin` and `chat.configure`.
`mock.emit('chat:open', { test: true })` fires your handlers. The mock never loads the chat.
