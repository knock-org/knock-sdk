# Test mode, and a chat that doesn't show

## What a live chat needs

- **A magic link ID.** The chat runs on a magic link: the one set in your Knock tag, or
  `magicLinkId` from code. Use the link's ID, not its URL. An ID has only letters, digits, `_` and
  `-`, up to 64 characters. When your tag's config has no chat, the code must set it.
- **The chat switched on.** Knock switches it on for the workspace.
- **Each origin allowed.** Knock adds each origin the pages load from. An origin is exact: the
  scheme, the host and the port, with no path and no wildcard. `https://acme.com` and
  `https://www.acme.com` are two origins. The local one (`http://localhost:3000`, with its port),
  the staging site and each preview URL count too. Knock allows up to 20.

Test mode needs none of these. Use it to build and check the chat while the user waits for Knock.

## Test mode

In test mode the chat runs a scripted conversation instead of the live chat. Nothing goes to
Knock, and a booking books nothing.

```ts
knock.init({ tagId: knockTagId, chat: { test: true } });

knock.chat.configure({ test: 'booking' });
```

- `true` runs the `'default'` scenario. A name runs that scenario. An unknown name warns and runs
  `'default'`.
- Once on, test mode stays on for the page. `test: false` doesn't turn it off: a reload does.
- `chat` in `init()` needs `@knock-ai/sdk` 0.1.4 or later. An older SDK drops it without a warning,
  so the live chat would run while you think it's in test mode. Check `knock.version` if in doubt.
- It works in every look, inline and with headless.
- The chat shows a small "Test" tag next to its send button. It reads "Test · rep" for a scenario
  other than `default`, and a click on it picks another scenario. The bubble shows a TEST badge.
- `chat:open`, `chat:close` and `error` carry `test: true`.
- Some scripted pictures (a rep's photo, the media scenario's files) may show their alt text.

### Without a code change, on a developer's machine

On `localhost`, `127.0.0.1` or a name that ends in `.local`, add `?knock_chat_test` to the page's
URL to turn test mode on for that page load. `?knock_chat_test=booking` picks a scenario. It works
on any page whose code uses the chat (`chat` in `init()` counts). It never works on another host,
so a shared link can't put a real visitor in test mode.

### In code, for development only

Never let `test` reach the live site: visitors there would get a scripted chat. Outside a
developer's machine the console then says:
`[knock] chat test mode is on at <host>: visitors here get a mock chat. Turn it off before going live.`

Gate it on the framework's development flag:

```ts
const inDevelopment = process.env.NODE_ENV === 'development'; // Vite: import.meta.env.DEV

knock.init({
  tagId: knockTagId,
  chat: {
    ...(inDevelopment ? { test: true } : { magicLinkId: 'the-pasted-magic-link-id' }),
    brandName: 'Acme',
    skin: chatSkin('light'),
  },
});
```

Or, in browser code, on the live site's origin, so that staging and preview sites get test mode
too:

```ts
const live = window.location.origin === 'https://www.acme.com';
```

Use the site's real origin, from its config or the user. Keep the other options the same in both
modes, so the test chat looks like the live one.

### Scenarios

| Scenario | What the chat does |
|---|---|
| `default` | A welcome, then a typing indicator and a test reply to each message. A message about a person plays `rep`, one about a demo plays `booking`. |
| `returning` | A returning visitor, with yesterday's messages. |
| `rep` | A handoff note, then a rep with a name and a photo replies. |
| `booking` | A book-a-meeting action. A click books nothing and says so. |
| `media` | One message for each kind of content: title, text, image, video, file, divider, group. |
| `edited` | A rep's message, then the same message edited, then deleted. |
| `send-fails` | The next message the visitor sends fails. |
| `rate-limited` | The next message is refused for going too fast. |
| `session-expired` | The next message finds the session gone. |
| `offline` | Every request fails as with no network. |
| `no-stream` | The live stream never connects. Messages still load. |
| `disabled` | The chat answers as when it is switched off, or the link is unknown. |
| `origin-blocked` | The chat answers as when the origin is not allowed. |
| `captcha` | The chat answers as when Knock asks for a verification step. |

`disabled` and `origin-blocked` fire the `'chat unavailable'` error as a live chat would, but print
no console warning.

## If the chat doesn't show

Ask what the visitor sees, then check in this order. Each console warning prints once per page and
starts with `Vendor chat:`, except the test-mode warning, which starts with `[knock] chat test mode`.

1. **The SDK's version.** `knock.chat` and `chat` in `init()` need `@knock-ai/sdk` 0.1.4 or later.
   An older SDK drops `chat` in `init()` with no warning.
2. **The Console.** Find the warning in the table below.
3. **The `error` event.** Add `knock.on('error', ({ message, cause }) => console.warn(message, cause))`
   while you debug, and remove it after. Its messages: [events.md](events.md#the-chats-error-messages).
   `init({ debug: true })` also prints the SDK's own warnings.
4. **The Network tab.** A 403, or `(blocked:orb)` in Chrome, on the Knock tag's script means the
   tag id is wrong. A blocked file from `js.knock-ai.com` means an ad blocker or the
   Content-Security-Policy stopped the chat's code. A Content-Security-Policy error in the Console
   names the blocked URL: add the chat's sources ([SKILL.md](../SKILL.md#content-security-policy)).

| What the visitor sees | What the console says | What to do |
|---|---|---|
| No chat and no bubble. A `data-knock-chat` element does what it does without the chat. | `Vendor chat: no magic link, so the chat stays hidden. Set magicLinkId to the link's ID, not its URL.` | Set `magicLinkId` to the link's ID. A URL is ignored. |
| The bubble. The chat says "This chat isn't available on this site." | `Vendor chat: the chat API does not allow this site's origin, https://acme.com. Ask Knock to add https://acme.com to your allowed origins.` | Ask Knock to add that exact origin. |
| The bubble. The chat says "This chat isn't available right now. We'll reconnect when it's back." | `Vendor chat: the chat API says this magic link is unknown or its chat is off. Check magicLinkId, and that the chat is on for this link in Knock.` | Check the ID, then ask Knock to switch the chat on. |
| No chat in an inline element | `Vendor chat: container "#support-chat" is not on the page; the chat shows when configure({ container }) names an element.` | Set `container` again once the element is on the page, or pass the element ([inline.md](inline.md)). |
| No chat in an inline element | `Vendor chat: the chat's container has no height: give it one, for example height: 600px.` | Give the element a height. |
| No chat, on a page inside an iframe | `Vendor chat: the chat does not show inside an iframe. Put it on the top page.` | Put it on the top page. Site builders often show a page in an iframe while you edit it: check the published page. |
| Knock's chat, not the site's own UI | `Vendor chat: headless must be set before the chat loads: put it in init({ chat }). Knock's chat stays.` | Move `headless` into `init({ chat })` ([headless.md](headless.md)). |
| No bubble, and the site's buttons do nothing | `Vendor chat: launcher "buttons" found no Knock button on the page. Add data-knock-chat to an element, or use launcher: "both".` | Add `data-knock-chat` to the buttons ([launcher-and-buttons.md](launcher-and-buttons.md)). |
| Buttons added after load don't open the chat | `Vendor chat: launcher "bubble" attached the Knock buttons on the page at load; use launcher: "both" to also pick up buttons added later.` | Use `launcher: 'both'`. |
| A colour you set doesn't show | `Vendor chat: colors.brand must be a hex color like "#2346D8"; using the preset's.` | Use `#RGB` or `#RRGGBB` ([looks-and-skin.md](looks-and-skin.md#colours)). |
| A skin value doesn't apply | `Vendor chat: unknown motion.preset "slide", using "morph".` (the key, your value and the default) | Use one of the values in [looks-and-skin.md](looks-and-skin.md). |
| Visitors on the live site get a scripted chat | `[knock] chat test mode is on at <host>: visitors here get a mock chat. Turn it off before going live.` | Gate test mode to development (above). |
| No chat, and no warning at all | None | Check the SDK's version, the `error` event and the Network tab (steps 1, 3 and 4). |

- The origin and the unknown-link warnings come from Knock's answer. So they print when the chat
  first asks Knock, most often when the visitor opens it. Test mode never prints them.
- The no-link warning prints only when the chat would load and still has no link. That is once the
  page is idle, at an `open()`, or at a click on a `data-knock-chat` element. A link set a moment
  after the first chat call prints nothing.
- A page whose code never uses the chat prints nothing.
- After `'chat failed to load'` or `'chat failed to mount'`, the chat stays off until the page
  reloads. When your tag's config has no chat, only knock-tag 0.10.1 or later can load one. Ask
  Knock.
- When the chat is unavailable, it checks again from time to time and comes back by itself.
