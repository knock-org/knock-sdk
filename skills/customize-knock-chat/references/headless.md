# Your own chat UI (headless)

With `headless`, Knock draws nothing. Your function gets the page's conversation as a client, and the
site's own UI draws it. The chat downloads no Knock UI, no React and no styles: only the
conversation (about 16 kB gzipped). Choose it only when the user wants to build and keep their own chat UI. For a
different look, a skin is less work ([looks-and-skin.md](looks-and-skin.md)).

## Set it at app start

```ts
import { knock } from '@knock-ai/sdk';
import type { KnockChatClient } from '@knock-ai/sdk';

knock.init({
  tagId: knockTagId,
  chat: {
    headless(chat: KnockChatClient) {
      chat.subscribe(() => render(chat.getState()));
      render(chat.getState());
    },
  },
});

knock.on('chat:open', showMyPanel);
myLauncher.onclick = () => { showMyPanel(); knock.chat.open(); };
myCloseButton.onclick = () => { hideMyPanel(); knock.chat.close(); };
```

- Set `headless` before the chat loads: in `init({ chat })`, at app start. Don't set it from a
  component's effect. On a page whose Knock tag already has the chat, the chat can load first. The
  chat ignores a `headless` function that comes after Knock's chat loads. The console then says:
  `Vendor chat: headless must be set before the chat loads: put it in init({ chat }). Knock's chat stays.`
- Once on, it stays on for the page. `headless: null` clears it only before the chat loads.
- `chat:open` fires when a `data-knock-chat` element, or other code, asks for the chat. Show your
  panel then.
- In React, see [nextjs-react.md](nextjs-react.md#headless).

## The client

| Method | What it does |
|---|---|
| `getState()` | The conversation now. The same object until something in it changes, so it works with `useSyncExternalStore`. |
| `subscribe(listener)` | Calls `listener` once after each change. Returns a function that stops it. |
| `send(text)` | Sends a visitor message, and starts the conversation when needed. Returns `false`, and sends nothing, when the text is empty after trimming, longer than 4,000 characters, or the status is `'unavailable'`. |
| `retry(messageId)` | Sends a `'failed'` visitor message again. |
| `resolveAction(actionId)` | Runs an action of an `actions` part (book a meeting opens Knock's booking page in a new tab). Call it inside the visitor's click. |

`getState()` gives a `KnockChatConversation`:

- `status`: `'connecting'` while the history loads, `'reconnecting'` while the live stream is down
  (messages still go and come), `'unavailable'` when the chat is off or blocked on this site, else
  `'ready'`.
- `messages`: each one is a run of parts from one author, with `id`, `author`, `at` (ms since
  epoch), `parts`, `status` (`'sending'`, `'sent'` or `'failed'`) and `edited`.
- `typing`: the agent or the rep who is typing, or `null`.
- `starters`: suggested first messages, empty after the visitor's first message.
- `unread`: messages that came while your UI was not open: before your first `open()`, and after a
  `close()` until the next `open()`.

A person (`KnockChatPerson`) has `kind` (`'visitor'`, `'agent'` or `'rep'`), `name` (`null` for the
visitor) and `imageUrl`. The agent's `imageUrl` is your `agentImageUrl` as a full URL, or `null`.

## Drawing it

A part (`KnockChatPart`) is one of four types:

| `type` | Fields |
|---|---|
| `'text'` | `text`: Markdown for the agent and reps, plain text for the visitor. |
| `'image'` | `url` (http or https) and `alt`. |
| `'actions'` | `actions`: each has `id`, `label`, `primary` and `kind` (`'book-a-meeting'` today). |
| `'joined'` | None: the author, a rep, joined the conversation here. |

Later versions can add part types, in a minor release. Draw the types you know and skip any other:

```ts
import type { KnockChatPart } from '@knock-ai/sdk';

function renderPart(part: KnockChatPart) {
  switch (part.type) {
    case 'text': return renderMarkdown(part.text);
    case 'image': return renderImage(part.url, part.alt);
    case 'actions': return renderButtons(part.actions);
    case 'joined': return null;
    default: return null;
  }
}
```

- **Never insert text as raw HTML.** Render the visitor's text as plain text. Render the agent's and
  reps' Markdown with the project's Markdown renderer, with raw HTML off. With no renderer in the
  project, show it as plain text and say so in the report.
- **Group by author.** A long reply can come as more than one message. Within one snapshot the same
  person is the same object, so compare authors with `===`.
- **Actions** are buttons. Style `primary` ones as the main button. Draw a `kind` you don't know as
  a plain button. Call `resolveAction(action.id)` inside the click.
- **Status.** Show a `'sending'` message as pending. Show a `'failed'` one as not sent, with a
  button that calls `retry(message.id)`. Mark an `edited` message as edited.
- **The composer.** When `send()` returns `false`, keep the text in the box. Disable the box while
  `status` is `'unavailable'`.
- **Images** are files reps send, or images your AI agent sends, such as images in your knowledge
  library. With a Content-Security-Policy, their hosts go in `img-src`
  ([the chat's sources](../SKILL.md#content-security-policy)).

## The other calls with headless

| | With headless |
|---|---|
| `open(options?)` | Marks your UI as shown, starts the conversation and applies `send` and `magicLinkId`. `screen` and `message` have no effect (one warning). |
| `close()` | Marks your UI as hidden. Replies then count as unread. |
| `configure()` | `starters`, `brandName`, `agentName`, `agentImageUrl`, `magicLinkId` and `test` work. `skin`, `launcher`, `screens` and `container` have no effect. A `configure()` call that sets one of them after the chat has loaded gives one warning for each key. A new `headless` function is called with the same client. |
| `setSkin()`, `resetSkin()` | Do nothing. |
| `chat:open`, `chat:close` | Fire when `open()` or `close()` changes whether your UI is shown. |
| `error` | As without headless. A booking page that does not open is an `error` too (`'booking page could not open'`), because there is no Knock message to say so. Show it in your UI. |
| A click on a `data-knock-chat` element | The same as `open()` with the element's options. |

- Test mode works with headless: your UI draws the scripted conversation
  ([test-mode-and-troubleshooting.md](test-mode-and-troubleshooting.md)).
- When your tag's config has no chat, `configure({ magicLinkId: null })` turns the chat off. A later
  `configure({ magicLinkId })` brings it back: your function is then called again with a new
  client, and the old client's `send()` returns `false`. So keep the latest client, as the React
  example does.
