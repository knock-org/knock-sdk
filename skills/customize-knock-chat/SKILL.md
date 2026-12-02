---
name: customize-knock-chat
description: "Changes how the Knock AI chat looks and behaves in a web project that uses @knock-ai/sdk (knock.chat and init({ chat })): its look (a preset, brand colours, pictures, light and dark mode, following the site's theme), what opens it (its bubble, the site's own buttons with data-knock-chat, or both), opening it with a first message, showing it inside an element of the page, its open and close motion, the site's own chat UI (headless), chat events, test mode, and why the chat does not show. Use it when the user asks to style, theme, brand, place, embed, test or debug the Knock chat. If @knock-ai/sdk isn't installed yet, it sends you to install-knock-sdk first. It isn't for the scheduling modal, the Knock widget, links to Knock chat or track() events, and not for @knocklabs packages, which are a different company's product."
license: MIT
compatibility: "Web projects that use @knock-ai/sdk 0.1.4 or later: React, Next.js, Vue, Nuxt, Angular, plain JavaScript or HTML pages. For any coding agent that can read files and run shell commands. Upgrading the package needs network access."
metadata:
  author: Knock AI
---

# Customize the Knock chat

Change how the Knock chat looks and behaves in this project, through `@knock-ai/sdk`. Read this
whole file before you start, to its last line. It's about 390 lines, and the plan and report
formats are in steps 3 and 5, near the end. Then work through the steps in order. Open a file in
`references/` only when a step sends you there. If you're reading this from a URL, its links are
relative to that URL.

## Rules

- **Talk like a teammate.** Short sentences. No preamble, no list of what you're about to do, no
  disclaimers. The plan and the report are the only long messages.
- **Fixed formats.** The plan ([step 3](#3-plan-then-change)) and the report ([step 5](#5-report))
  have a fixed layout. Use it exactly, also in non-interactive runs. Your last message is the
  step-5 report in a code block. When you stop early, it says why you stopped and gives a request
  the user can send. Never send a prose summary instead of the report.
- **Ask with multiple choice.** Use your agent's question tool when it has one (AskUserQuestion
  in Claude Code). Ask up to 4 questions per round. Each question has a short header (12 characters
  at most) and 2 to 4 options. Put the recommended or current option first, and end its label with
  "(Recommended)". Give each option a one-line description that says what happens, with the
  `path:line` when there is one. Use multi-select where several answers fit. The user can always
  type their own answer.
  - Without a question tool, send the same questions in chat as numbered options, and accept
    "1, 3" style replies.
  - The user always pastes a magic link ID as plain text in chat. Never offer one as an option.
- **The request may already answer.** It can answer as `key=value`, and square brackets around one
  are fine: `preset=harbor`, `brand=#2346D8`, `mode=site` or `auto`, `light`, `dark`,
  `launcher=both` or `bubble`, `buttons`, `inline=<selector>`, `motion=morph` or `fade`, `crt`,
  `appear`, `effect=liquid` or `ripple`, `dissolve`, `off`, `test=yes` or a scenario name,
  `headless=yes`, `link=<magic link ID>`, `app=<path>`. It can also answer in plain sentences
  ("make it dark", "use our orange", "open it from the Contact button"). Use those answers and don't
  ask again. An unfilled placeholder such as `<magic-link-id>` is not an answer.
- **Never invent a value.** A magic link ID comes from the user or from the code. A colour comes
  from the user or from the project's own styles, and the plan names its `path:line`. A picture is
  a file in the project or a URL the user gives. A screen name must exist in the project's
  `screens` option. Never write a placeholder such as `YOUR_MAGIC_LINK_ID` into their code.
- **Never commit, stage, stash or push.** The user reviews the diff.
- **Change only what the request needs.** Match each file's existing style. No reformatting,
  renaming, moving, dependency upgrades (except the one in [step 3](#3-plan-then-change)) or
  unrelated fixes. Don't copy the comments from the examples in `references/` into the user's code.
- **This skill's own files aren't part of the app.** Installing Knock's skills may have put copies
  of them in the project, in each agent's own folder. That is any path containing
  `skills/customize-knock-chat` or `skills/install-knock-sdk` (under `.agents/`, `.windsurf/`,
  another agent's folder, or `skills/` at the root), and `skills-lock.json`. Some copies may be
  links to one copy. They contain every string this skill searches for. Leave them out of every
  search and every `git status` check ([the exclude set](#the-exclude-set)), and never edit them.
- **Don't open or print env files**: `.env`, `.env.local`, `.env.<mode>`. Nothing here needs them.
- **Use only the real API.**
  - Start: `init({ chat })`, also as the `chat` prop or option of `KnockProvider`, `KnockPlugin`
    and `provideKnock()`. `init({ debug: true })` while you debug.
  - Calls: `knock.chat.open()`, `close()`, `setSkin()`, `resetSkin()` and `configure()`, and
    `knock.on()` with `chat:open`, `chat:close` and `error`. Read-only: `knock.version`.
  - Frameworks: React's `useKnock()` and `useKnockEvent()`, Vue's `useKnock()`, Angular's
    `inject(KNOCK)`.
  - Tests: `createKnockMock()` and `mock.emit()` from `@knock-ai/sdk/testing`.
  - HTML attributes: `data-knock-chat`, `data-knock-screen`, `data-knock-send` and
    `data-knock-message`. The chat ignores `data-knock-magic-link`.
  - The options: `skin`, `launcher`, `screens`, `starters`, `brandName`, `agentName`,
    `agentImageUrl`, `magicLinkId`, `container`, `headless` and `test`.
- **Never reach into the chat.** The chat draws itself inside its own shadow root. Never read or
  change what is inside it, and never style, hide or move its parts from the page's CSS or code.
  The skin and the options are the only way to change the chat. When they can't do what the user
  asks, say so in the report.
- **One `init()` per page load.** A second `init()` is ignored. So options set at start go in
  `init({ chat })`, and later changes use `knock.chat.configure()` or `knock.chat.setSkin()`.
- **`setSkin()` replaces the whole skin you set from code.** So does `configure({ skin })`. Build
  the skin in one function and pass all of it each time. Otherwise a later call drops the keys it
  leaves out.
- **Test mode never ships.** Once on, test mode stays on for the page, and visitors get a scripted
  chat. Turn it on only in development, as
  [test-mode-and-troubleshooting.md](references/test-mode-and-troubleshooting.md) shows.
- **Re-running is safe.** Detect what's already set, and change only what the request asks.
- **The installed package wins.** The types in `node_modules/@knock-ai/sdk/dist/types/`
  (`core/types.d.ts`, `core/chat-types.d.ts`) are the source of truth for the API. The package
  README doesn't cover the chat, and its `docs/` pages aren't in the package. The chat's guide is
  `https://raw.githubusercontent.com/knock-org/knock-sdk/main/docs/chat.md`. On HTML pages nothing
  is installed: the same types are at `https://cdn.jsdelivr.net/npm/@knock-ai/sdk@0.1/dist/types/`.
  If this skill disagrees with the types or the guide, follow them.

## 1. Find the setup (read-only)

Look before you ask, and ask only what the code can't answer. Don't install, create or edit anything
in this step.

### The exclude set

Every search and every `git status` in this skill leaves out the same paths: `node_modules`, `.git`,
build output (`dist`, `build`, `.next`, `out`, and the app's own, such as `.nuxt`, `.output`,
`.angular` or `.svelte-kit`), env files (`.env*`), any path containing
`skills/customize-knock-chat` or `skills/install-knock-sdk` (Knock's skills) and
`skills-lock.json`. Ready to paste, with your pattern in place of `<pattern>`:

```sh
rg -n --hidden -g '!node_modules' -g '!.git' -g '!dist' -g '!build' -g '!.next' -g '!out' -g '!.env*' -g '!**/skills/customize-knock-chat/**' -g '!**/skills/install-knock-sdk/**' -g '!skills-lock.json' '<pattern>' .
grep -rn --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist --exclude-dir=build --exclude-dir=.next --exclude-dir=out --exclude-dir=customize-knock-chat --exclude-dir=install-knock-sdk --exclude='.env*' --exclude=skills-lock.json '<pattern>' .
git grep -n '<pattern>' -- . ':^*skills/customize-knock-chat*' ':^*skills/install-knock-sdk*' ':^skills-lock.json' ':^.env*' ':^*/.env*'
git status --porcelain --untracked-files=all -- . ':^*skills/customize-knock-chat*' ':^*skills/install-knock-sdk*' ':^skills-lock.json'
```

Add the app's other build folders the same way. With your agent's own search tool, give it the same
set as exclude globs. Read files with your agent's own file tool when it has one.

### What to find

1. **Uncommitted changes.** Run the `git status` line of [the exclude set](#the-exclude-set). Note
   anything it lists: you'll ask about it in step 2.
2. **Which app.** In a monorepo, use `app=`, or the directory the user is in. If that still leaves
   more than one app with Knock, ask now: everything below depends on it.
3. **The SDK.**
   - `@knock-ai/sdk` in the app's dependencies: read `node_modules/@knock-ai/sdk/package.json` for
     its version. `knock.chat` and `chat` in `init()` came in 0.1.4. An older SDK drops `chat` in
     `init()` without a warning. Below 0.1.4, the plan upgrades it ([step 3](#3-plan-then-change)).
   - The CDN snippet (`cdn.jsdelivr.net/npm/@knock-ai/sdk`) on HTML pages: it loads the latest 0.1
     release. The current snippet has `chat.configure` in its list of names. An older snippet
     still takes `knockai.init({ chat })`, but there `knockai.chat` exists only once the SDK has
     loaded. So the plan replaces that snippet with the one in the package README ("CDN (no build
     step)"), and keeps its tag id.
   - `knockai`, the old name of the package: the install-knock-sdk skill swaps it for
     `@knock-ai/sdk`. Send it there first, as below.
   - None of these (a Knock tag `<script>` from `js.knock-ai.com` alone, `data-knock-chat` or
     `window.knockq` with no SDK, or nothing): this skill works through `@knock-ai/sdk`, so
     install it first. Stop here and change nothing. Follow the install-knock-sdk skill now if your
     agent has it (`/install-knock-sdk` in Claude Code, `$install-knock-sdk` in Codex). It asks
     before it changes anything. Without it, its steps are at
     `https://raw.githubusercontent.com/knock-org/knock-sdk/main/skills/install-knock-sdk/SKILL.md`.
     When it finishes, come back to step 1 here, with the same request. When you can't ask, print
     the two requests to send instead: `Install the Knock SDK. Yes: product=<tag-id>` (or
     `website=<tag-id>`), then `Customize the Knock chat: <what they asked>`.
   - `@knocklabs/*` packages are a different company's product. Leave them alone.
4. **Framework**, from the app's `package.json`: Next.js or React
   ([nextjs-react.md](references/nextjs-react.md)), Vue or Nuxt, Angular, a bundler with plain
   TypeScript or JavaScript, or HTML pages.
5. **Where Knock starts.** The `knock.init(` call, or `KnockProvider`, `KnockPlugin`,
   `provideKnock(` or `knockai.init(`, as `path:line`. Note its `chat` options.
6. **The chat today.** Search for `knock.chat`, `knockai.chat`, `chat.configure`, `chat.setSkin`,
   `data-knock-chat`, `chat:open`, `chat:close`, `useKnockEvent`, `knockq`, `magicLinkId` and
   `headless`. Note each as `path:line`. Note whether the code sets `magicLinkId`, and whether it
   sets `test`.
7. **The site's theme.** Does the site have a dark mode, and what decides it?
   - Only the visitor's system: `prefers-color-scheme` in the CSS, and no switch on the site.
   - A switch on the site that marks `<html>` or `<body>`: a `dark` class, a `data-theme`
     attribute, `next-themes`, Tailwind's `darkMode: 'class'` or `'selector'`, the UI library's
     theme provider. Note how the code reads the current theme.
   - No dark mode.
8. **The brand.** Find the site's main colour, as a hex value with its `path:line`. Look for a CSS
   custom property such as `--brand`, `--primary` or `--accent` in the global stylesheet,
   Tailwind's `theme.extend.colors` or `@theme` block, or a design-tokens file. Also note its
   dark-mode value, if there is one. Then find the logo and mark files the browser can load
   (`public/`, `static/`, `assets/`), as the paths the page uses for them.
9. **Buttons that could open the chat.** "Chat with us", "Talk to sales", "Contact us", "Ask a
   question", help and support buttons and links, as `path:line`, with their text. Note whether
   each is a `<button>`, an `<a href>`, a client-side router's link (such as `<Link>`) or something
   else ([launcher-and-buttons.md](references/launcher-and-buttons.md#your-own-button-data-knock-chat)).
10. **Content-Security-Policy.** Search the app for `Content-Security-Policy`. See
    [step 3](#content-security-policy).

## 2. Ask what to change

Start with what you found, in one line: "Next.js 15 (App Router), @knock-ai/sdk 0.1.4, the chat
set up in app/providers.tsx:12 on your tag's magic link, harbor look, a dark-mode switch
(next-themes)." If step 1 found other uncommitted changes, add one picker question first: go on
(your edits land in the same diff) or stop.

Then ask in rounds. Skip any question the request or the code already answered.

**Round 1: what to change** (header `Change`, multi-select). "What should change in the chat?"
Options: **Look** ("preset, brand colours, pictures, light and dark mode"), **Opening** ("what opens
it, a first message, the motion"), **Placement** ("floating, inside an element of a page, docked to
the side, or your own chat UI"), **Fix or test** ("why it doesn't show, and a scripted chat for
development"). Add to the question text: "Also: chat events for your analytics or your own
launcher. Type it in."

**Round 2: one question-tool call** with the questions for the topics picked, at most 4. Without a
tool, send them as numbered options in chat. Ask the rest in a second call right after.

- **Look** (header `Look`). "Which look should the chat start from?" The current look comes first:
  the `preset` the code sets. With none in the code, it is **Your Knock tag's look** (no `preset`
  in the skin), or `harbor` when the tag has no chat. Then offer three others, each described by
  its line in [looks-and-skin.md](references/looks-and-skin.md#presets). Name the rest in the
  question text ("Also: terminal, pixel. Type one in.").
- **Colours** (header `Colours`). The options are "**Your brand colour, #E4572E** (Recommended)",
  described as "from `--brand`, app/globals.css:8", then **The look's own colours**, then **I'll
  paste them**. Without a brand colour in the code, the first option is the look's colours.
- **Mode** (header `Mode`). With a switch on the site: **Follow the site's theme** (Recommended),
  **Follow the visitor's system**, **Always light**, **Always dark**. With no switch, **Follow the
  visitor's system** comes first. With no dark mode, **Always light** comes first.
- **Pictures** (header `Pictures`, multi-select). One option per place you found a file for:
  "Agent picture: `/brand/mark.svg`", "Logo in the header: `/logo.svg`", "Bubble picture:
  `/brand/mark.svg`", and **None**. Skip the question when the project has no such file.
- **Launcher** (header `Launcher`). "What opens the chat?" **Bubble and your buttons** (the
  default, Recommended), **Your buttons only**, **Bubble only**. Describe what each does, from
  [launcher-and-buttons.md](references/launcher-and-buttons.md#launcher).
- **Buttons** (header `Buttons`, multi-select), when step 1 found some: one option per button, its
  text as the label and its `path:line` as the description: "opens the chat out of this button".
- **First message** (header `First msg`). **None** (Recommended), **Suggested first messages**,
  **A button sends one for the visitor**, **A button fills in the message box**. They type the
  text.
- **Motion** (header `Motion`). **Keep the look's** (Recommended), **Morph**, **Fade**, **Appear**.
  Add to the question text: "Also: crt. With morph, also an effect: liquid, ripple or dissolve."
- **Placement** (header `Placement`). **Floating** (the default), **Inside an element** (name the
  page), **Docked to the side**, **Your own chat UI** (headless).
- **Test mode** (header `Test mode`), for Fix or test. "Run a scripted chat in development?" **Yes,
  in development only** (Recommended), **No**.

**Round 3: in chat, plain text.** Ask it only when the code sets no `magicLinkId` and the user wants
a live chat: "Paste the chat's magic link ID (the ID, not the link's URL). If your Knock tag already
shows the chat on your site, say so: it then runs on the tag's link." An ID has only letters,
digits, `_` and `-`, up to 64 characters. If they paste a URL, ask for the ID. Test mode needs no
link.

### If you can't ask

With no way to get a reply (a non-interactive run), work from the request and the code:

- The request names nothing to change: stop and change nothing. Print a request that would work:
  `Customize the Knock chat: preset=harbor brand=#2346D8 mode=site launcher=both`.
- No SDK, or `knockai`: step 1 already stopped.
- Set a `preset` only when the request or the code names one. Without one, leave `preset` out, so
  the chat keeps the look set in the Knock tag.
- Take a colour only from the request, or from one clear brand colour in the project's styles.
  With several candidates, change no colour and list them under Skipped.
- A live chat with no `magicLinkId` in the code or the request: make the other changes, and list
  the missing link under Before you merge.
- Test mode only when the request asks for it, and only for development.
- Other uncommitted changes: go on, leave them untouched, and list them under Before you merge.
- List everything you skipped in the report.

## 3. Plan, then change

Before you change anything, show the plan in exactly this format, also when you can't ask. It has
a title line, then one line per file with its path and what changes. When the SDK needs an
upgrade, an `install` line comes first:

```text
Plan for apps/web
  install                    pnpm add @knock-ai/sdk@latest (knock.chat needs 0.1.4, you have 0.1.3)
  lib/knock-chat.ts          new: chatSkin(mode): harbor, brand #E4572E (app/globals.css:8), colorsDark: null
  app/layout.tsx:21          KnockProvider chat: launcher 'both', brandName 'Acme', agentImageUrl '/brand/mark.svg'
  app/knock-chat-theme.tsx   new: the chat's mode follows the site's theme (next-themes)
  components/header.tsx:40   "Talk to us" opens the chat out of itself: data-knock-chat=""
  next.config.ts:18          add the chat's sources to the Content-Security-Policy
```

Then ask one picker question (header `Plan`): **Apply it** (Recommended), **Change something**,
**Cancel**. Skip it when the request had a clear go-ahead ("just do it", "don't ask") and you asked
nothing since. Then show the plan and go on in the same turn.

**The upgrade.** Run it from the app's directory with its package manager:
`npm install @knock-ai/sdk@latest`, `pnpm add @knock-ai/sdk@latest`,
`yarn add @knock-ai/sdk@latest` or `bun add @knock-ai/sdk@latest`. Don't edit `package.json` by
hand, and don't add `--force` or `--legacy-peer-deps`. Try once. If it fails, stop and report the
command and the error.

### Where each change goes

- **Options known at start** go in `init({ chat })`, next to `tagId`. That is the `chat` prop of
  `KnockProvider` (React), the `chat` option of `KnockPlugin` (Vue) or `provideKnock()` (Angular),
  or `knockai.init({ tagId, chat })` on HTML pages. `chat` in `init()` reaches the chat first,
  ahead of every other call.
- **Options that change later** (the theme, the route, an element on one page) are calls from
  browser code: `knock.chat.setSkin(skin)` for the look, `knock.chat.configure(options)` for the
  rest.
- **`headless`** goes only in `init({ chat })`, at app start ([headless.md](references/headless.md)).
- **The skin lives in one function**, such as `chatSkin(mode)`, in a small module that both
  `init()` and every `setSkin()` call use.
- **No readiness checks.** Calls made before the Knock tag is ready wait, and reach the chat in
  order. On the server every call does nothing.
- **Get `knock`** with `import { knock } from '@knock-ai/sdk'`. In Vue, `useKnock()` returns the
  same object, and in Angular `inject(KNOCK)`. On HTML pages the global is `knockai`, with the same
  calls.

### The recipes

| The user wants | Read |
|---|---|
| A preset, brand colours, pictures, names, light and dark mode, the site's theme, type, shape, size, motion and effects | [looks-and-skin.md](references/looks-and-skin.md) |
| What opens the chat, their own buttons, the morph out of a button, a first message | [launcher-and-buttons.md](references/launcher-and-buttons.md) |
| The chat inside an element of a page, or docked to the side | [inline.md](references/inline.md) |
| Their own chat UI | [headless.md](references/headless.md) |
| To react when the chat opens, closes or fails | [events.md](references/events.md) |
| A scripted chat for development, or a chat that doesn't show | [test-mode-and-troubleshooting.md](references/test-mode-and-troubleshooting.md) |
| Any of these in Next.js or React | [nextjs-react.md](references/nextjs-react.md), with the topic's file |

**Vue and Angular.** Do in `onMounted` (Vue, with a template ref) or `ngAfterViewInit` (Angular,
with an `ElementRef`'s `nativeElement`) what the React examples do in `useEffect`. Undo it in
`onUnmounted` or `ngOnDestroy`.

### Content-Security-Policy

If step 1 found a policy, update it in the same change. Add only what's missing. Keep everything
already there in its order and format. Update every place in the code that defines the policy. The
chat needs:

```text
connect-src  https://app.knock-ai.com
img-src      https://assets.start-chat.com https://avatars.slack-edge.com https://a.slack-edge.com https://secure.gravatar.com
style-src    https://fonts.googleapis.com
font-src     https://fonts.gstatic.com
```

- `https://app.knock-ai.com` is the chat API. Without it the chat loads but can't start.
- The `img-src` hosts serve rep photos and the files reps send in the chat.
- Images the chat's AI agent sends (such as images in the knowledge library) come from their own
  hosts. You can't see them in the code, so list them under Before you merge.
- The chat needs the two font sources only when the skin loads web fonts. With
  `typography: { loadFonts: false }` the chat loads none.
- Add the host of each picture (`agentImageUrl`, `assets.bubble`, `assets.wall`, `assets.header`)
  that isn't on the site itself. A wall also needs `data:` in `img-src`.
- A directive that's missing falls back to `default-src`. If there's a `default-src`, add the
  missing directive with `default-src`'s sources plus the chat's. If there's no `default-src`
  either, that type isn't restricted: don't add the directive.

If there's no policy in the code but the app could get one from its hosting or a proxy, say so in
the report.

## 4. Verify

Run whichever of the app's own `typecheck`, `lint` and `build` scripts exist, with its package
manager. Fix only errors in what you changed. Report errors elsewhere as already there, and don't
fix them. Don't run the test suite, and don't leave a dev server running. Then check your diff:
no `test` that is on outside development, no placeholder ids, and no code that reaches into the
chat. A passing build means that the code compiles, not that the chat looks right. Don't report it
as more than that.

## 5. Report

End with this report, in exactly this layout, in a code block, also in non-interactive runs. Don't
condense it, turn it into prose, or leave out a section: write `none` under an empty one. Anything
else you need to say goes inside it, under Skipped or Before you merge, not after it.

```text
Knock chat customized in apps/web: @knock-ai/sdk 0.1.4
Checks: typecheck passed, build passed, no lint script

Changed
  lib/knock-chat.ts:1             new: the chat's skin: harbor, brand #E4572E (app/globals.css:8)
  app/layout.tsx:21               KnockProvider chat: launcher 'both', brandName 'Acme'
  app/knock-chat-theme.tsx:1      new: the chat's mode follows the site's theme (next-themes)
  components/header.tsx:40        "Talk to us" opens the chat out of itself (data-knock-chat)
  next.config.ts:18               the chat's sources in the Content-Security-Policy
Already there
  magicLinkId in KnockProvider chat, app/layout.tsx:22
Skipped
  A wall picture (no pattern file in the project)

Check it in your browser
  1. Run pnpm dev and open http://localhost:3000/?knock_chat_test. The chat runs a scripted
     conversation, with a "Test" tag next to its send button.
  2. The bubble and the send button use #E4572E.
  3. Switch the site to dark: the chat turns dark too.
  4. Click "Talk to us": the chat grows out of the button, and closes back into it.
  5. In the Console: no "Vendor chat:" warnings and no Content-Security-Policy errors.

Before you merge
  - A live chat needs Knock to switch the chat on and to allow each origin it runs on. Send Knock
    http://localhost:3000, your staging site and each preview URL.
```

- **Changed**: every change as `path:line`, with the values you set and where each colour or
  picture came from. After an upgrade, the package line is
  `package.json, pnpm-lock.yaml    @knock-ai/sdk 0.1.3 -> 0.1.4`.
- **Already there**: what you found and kept, with its `path:line`.
- **A re-run that changes nothing**: the first line is
  `Knock chat already set up as asked in apps/web: @knock-ai/sdk 0.1.4. Nothing changed.`, Changed
  is `Nothing changed`, and everything goes under Already there.
- **Check it in your browser**: steps for what you changed, with the app's own dev command, URL,
  buttons and pages. Step 1 uses `?knock_chat_test` only on `localhost`, `127.0.0.1` or a `.local`
  name: elsewhere, use the test mode you gated in the code
  ([test-mode-and-troubleshooting.md](references/test-mode-and-troubleshooting.md)). Keep the
  Console step.
- **Before you merge** also lists:
  - A missing magic link ID.
  - The picture hosts to add to `img-src` when there's a policy you couldn't see.
  - When there's a policy, the hosts of images the chat's AI agent sends, to add to `img-src`.
  - Uncommitted changes that were there before you started, left untouched.
  - With `launcher: 'buttons'`, that the chat's bubble appears once a visitor has a conversation to
    come back to, unless the skin sets `bubble: { late: false }`
    ([launcher-and-buttons.md](references/launcher-and-buttons.md#launcher)).
- Take the version from `node_modules/@knock-ai/sdk/package.json`: read the file, don't run code
  for it. On HTML pages, say `@knock-ai/sdk@0.1 from jsDelivr, nothing installed`.
- If you couldn't check something, say what and why on the Checks line.
