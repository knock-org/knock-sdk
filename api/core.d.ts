// dist/types/core/index.d.ts
import type { KnockSDK } from './types.js';
export type { KnockChat, KnockChatColors, KnockChatTypography, KnockChatShape, KnockChatBubble, KnockChatLayout, KnockChatSidebar, KnockChatMotion, KnockChatOpenEvent, KnockChatOpenOptions, KnockChatOptions, KnockChatPreset, KnockChatScreens, KnockChatSkin, KnockChatTestScenario, KnockEnvironment, KnockEventMap, KnockEventName, KnockFieldValue, KnockIdentifyTraits, KnockInitOptions, KnockModalOpenOptions, KnockRuntime, KnockSDK, KnockSchedulingHandle, KnockSchedulingLoadOptions, KnockSchedulingStatus, KnockSchedulingStatusChange, KnockSdkBootConfig, KnockTagSurface, } from './types.js';
export type { KnockChatAction, KnockChatActionResult, KnockChatClient, KnockChatContinuedOn, KnockChatContinueOption, KnockChatConversation, KnockChatMessage, KnockChatPart, KnockChatPerson, } from './chat-types.js';
export { VERSION } from './version.js';
/**
 * Builds one independent KnockSDK instance: its own queue, emitter and ready
 * state. Use this in tests, or when a page legitimately needs two instances;
 * everyday code should use the `knock` singleton below instead.
 */
export declare function createKnock(): KnockSDK;
/**
 * The shared `knock` instance. Property reads resolve through `activeKnock` at
 * access time, so `__setKnockForTesting` can redirect every framework binding
 * without any of them re-importing anything.
 */
export declare const knock: KnockSDK;
export default knock;
/**
 * Test-only hook: redirects the `knock` singleton to `sdk` (e.g. a
 * `createKnockMock()` from `@knock-ai/sdk/testing`), or back to the real SDK when
 * called with `undefined`.
 */
export declare function __setKnockForTesting(sdk: KnockSDK | undefined): void;

// dist/types/core/types.d.ts
/**
 * Public contract of the `@knock-ai/sdk` SDK. Everything the vendor's code can call is
 * declared here; the runtime (the Knock tag, loaded from Knock's CDN) implements it.
 * Keep this file dependency-free and DOM-agnostic: it is shared by the core and
 * every framework binding.
 */
import type { KnockChatClient } from './chat-types.js';
export type KnockEnvironment = 'production' | 'staging' | 'development';
/** Which of the vendor's two Knock tags is loaded: the website tag or the product tag. */
export type KnockTagSurface = 'website' | 'product';
/** Dates are sent as ISO strings. */
export type KnockFieldValue = string | number | boolean | Date | string[] | null;
export interface KnockInitOptions {
    /** Your Knock tag id — your website tag's on a marketing site, your product tag's in a logged-in app. */
    tagId: string;
    /** For Knock's own testing. Leave unset. */
    environment?: KnockEnvironment;
    /** Logs the SDK's own warnings (dropped calls, a method the loaded tag doesn't have) to the console. */
    debug?: boolean;
    /** Load the Knock tag from this URL instead of Knock's default location. */
    scriptUrl?: string;
    /** Sets up the Knock chat before it shows. The same as calling `knock.chat.configure()` first. */
    chat?: KnockChatOptions;
}
export interface KnockIdentifyTraits {
    email: string;
    firstName?: string;
    lastName?: string;
    company?: string;
    [customField: string]: KnockFieldValue | undefined;
}
export interface KnockModalOpenOptions {
    /** The scheduling modal for this magic link. Omit it to open your workspace's default Knock modal. */
    magicLinkId?: string;
    /** Pre-fills the scheduling modal so it starts finding times immediately. Only used together with `magicLinkId`. */
    email?: string;
}
export type KnockSchedulingStatus = 'loading' | 'email_submitted' | 'slots_found' | 'no_slots_found' | 'booked' | 'pending_confirmation' | 'error' | 'closed';
export interface KnockSchedulingStatusChange {
    status: KnockSchedulingStatus;
    magicLinkId: string;
    /** Once an email is known — passed to `load()`, or typed into the modal. */
    email?: string;
    /** `slots_found`: how many bookable times came back, and the earliest. */
    slots?: {
        count: number;
        first: string | null;
    };
    /** `booked`: the confirmed meeting. `pending_confirmation`: only a requested time — not a booking yet. */
    meeting?: {
        startDateTime: string;
        endDateTime: string;
    };
    /** `no_slots_found`: `disqualified` or `no_slots`. */
    reason?: string;
    /** `error`: what went wrong. */
    message?: string;
}
export interface KnockSchedulingLoadOptions {
    magicLinkId: string;
    email?: string;
    onStatusChange?: (change: KnockSchedulingStatusChange) => void;
}
export interface KnockSchedulingHandle {
    open(): void;
    close(): void;
    readonly status: KnockSchedulingStatus;
}
/** A scripted conversation for the chat's test mode. */
export type KnockChatTestScenario = 'default' | 'returning' | 'rep' | 'booking' | 'media' | 'edited' | 'send-fails' | 'rate-limited' | 'session-expired' | 'offline' | 'no-stream' | 'disabled' | 'origin-blocked' | 'captcha';
export interface KnockChatOpenOptions {
    /** Opens this screen of the chat. */
    screen?: string;
    /** Pre-fills the message box. */
    message?: string;
    /** Sends this message for the visitor. Sent once per conversation. */
    send?: string;
    /**
     * Moves the chat to this magic link: it stays there for later `open()` calls until another link is
     * set. Each link has its own conversation. In test mode it only names the scripted conversation.
     */
    magicLinkId?: string;
}
/**
 * A click event from the DOM or a framework, so `onClick={knock.chat.open}` and `@click="knock.chat.open"`
 * work as they are. The chat ignores it and opens as `open()` does.
 */
export interface KnockChatOpenEvent {
    readonly type: string;
    preventDefault(): void;
}
/** Names of the chat's built-in looks. Other names are passed through to the chat as they are. */
export type KnockChatPreset = 'harbor' | 'nightshift' | 'fieldbook' | 'signal' | 'terminal' | 'pixel';
/**
 * The chat's colours, each a hex colour like `'#2346D8'`. A key you set replaces the look's value;
 * a key you leave out keeps the look's.
 */
export interface KnockChatColors {
    /** Your main colour: buttons and, in most looks, the visitor's bubble and the launcher. */
    brand?: string;
    /** Text and icons on `brand`. */
    onBrand?: string;
    /** Links and brand-coloured text on the chat's surfaces. */
    brandInk?: string;
    /** The chat's background. */
    bg?: string;
    /** Menus, cards, chips and code blocks. */
    surface?: string;
    /** Hovered items, table headers and day stamps. */
    surfaceRaised?: string;
    /** The main text. */
    text?: string;
    /** Secondary text: times, hints and placeholders. */
    textMuted?: string;
    /** Borders and dividers. Their width is `shape.borderWidth`. */
    border?: string;
    /** The visitor's bubble. */
    userBubble?: string;
    /** Text in the visitor's bubble. */
    userBubbleText?: string;
    /** The agent's bubble. */
    agentBubble?: string;
    /** Text in the agent's bubble. */
    agentBubbleText?: string;
    /** Unread badges and dots. */
    accent?: string;
    /** Text and icons on `accent`. */
    onAccent?: string;
    /** Success marks, such as a check or the live dot. */
    positive?: string;
    /** The keyboard focus outline. */
    focusRing?: string;
    /** The launcher bubble. */
    launcherBg?: string;
    /** The icon and label on the launcher bubble. */
    launcherFg?: string;
    /** The header's background. */
    headerBg?: string;
    /** Text and buttons in the header. */
    headerFg?: string;
}
/**
 * The chat's type. Out of range numbers are clamped and unknown values fall back to the look's, each with one
 * console warning.
 */
export interface KnockChatTypography {
    /** A font pairing of the chat: `'geist'`, `'plex'`, `'archivo'`, `'schibsted'`, `'figtree'`, `'jakarta'`, `'lato'`, `'roboto'` or `'system'`. */
    pairing?: string;
    /** A CSS font stack for messages and the composer, such as `'"Libre Franklin", sans-serif'`. Wins over `pairing`. */
    body?: string | null;
    /** A CSS font stack for the header, titles and the bubble's label. Wins over `pairing`. */
    display?: string | null;
    /** A CSS font stack for code. Wins over `pairing`. */
    mono?: string | null;
    /** The text size in px: 12 to 20. */
    size?: number;
    /** Font weights by role: `regular`, `medium`, `strong` and `display`. */
    weights?: {
        regular?: number;
        medium?: number;
        strong?: number;
        display?: number;
    };
    /** Letter spacing of the display face, a CSS length such as `'-0.01em'`. */
    displayTracking?: string;
    /** `'uppercase'` sets titles in capitals. */
    displayCase?: 'none' | 'uppercase';
    /** The face of the agent's replies. */
    replyFont?: 'body' | 'display';
    /** `false`: the chat links no web fonts, because your page serves the faces it names. */
    loadFonts?: boolean;
}
/** Corners and borders. */
export interface KnockChatShape {
    /** The panel's corner radius in px: 0 to 28. */
    radius?: number;
    /** The width of borders and dividers in px: 0 to 3. */
    borderWidth?: number;
    /** The message bubbles' corner radius in px. `null` follows the look. */
    bubbleRadius?: number | null;
    /** The buttons' corner radius in px. `null` follows the look. */
    buttonRadius?: number | null;
}
/** The launcher bubble in the page's corner. */
export interface KnockChatBubble {
    /** Its size in px: 44 to 72. */
    size?: number;
    /** The space in px between its edge and its picture (`assets.bubble`), on every side: 0 to 16. Default 7. */
    inset?: number;
    /** The space in px between its picture or icon and its label: 0 to 16. Default 8. */
    gap?: number;
    /** Text on the bubble, up to 24 characters. A label turns the bubble into a pill. */
    label?: string | null;
    /** Its icon when there is no picture: `'chat'`, `'spark'`, `'help'`, `'calendar'` and others. */
    icon?: string;
    /** With `launcher: 'buttons'`: `false` never adds the bubble after the visitor has sent a message. */
    late?: boolean;
}
/** The chat docked to a side of the page, in place of the floating panel (`layout.mode: 'sidebar'`). */
export interface KnockChatSidebar {
    /** Its width in px, between `minWidth` and `maxWidth`. */
    width?: number;
    /** The narrowest it can be in px: 280 to 480. */
    minWidth?: number;
    /** The widest it can be in px: up to 960. */
    maxWidth?: number;
    /** The visitor can drag its edge to resize it. */
    resizable?: boolean;
    /** `'push'` moves the page aside, `'overlay'` covers it, `'auto'` lets the chat choose. */
    behavior?: 'auto' | 'push' | 'overlay';
    /** The element the sidebar pushes, a CSS selector. Default `'body'`. */
    pushTarget?: string;
    /** Space above it in px, for a fixed header: 0 to 160. */
    top?: number;
    /** Space between it and the window's edges in px: 0 to 24. */
    inset?: number;
    /** What opens it: the corner `'bubble'`, or a `'tab'` on the page's edge. */
    trigger?: 'bubble' | 'tab';
    /** A keyboard shortcut that opens and closes it, like `'mod+i'`. `null`: none. */
    shortcut?: string | null;
    /** Remembers its width, and whether it was open in this browser session. */
    persist?: boolean;
    /** Opens on the first page of a browser session. */
    defaultOpen?: boolean;
    /** A header button lets it fill the window. */
    expand?: boolean;
    /** Below this window width in px it is not docked (481 to 1440): `responsive.mobilePresentation` applies. */
    breakpoint?: number;
}
/** Where the chat sits and how big it is. */
export interface KnockChatLayout {
    position?: 'left' | 'right';
    /** The distance from the window's edges in px: 0 to 48. */
    offset?: number;
    /** The panel's width in px: 320 to 480. */
    width?: number;
    /** The panel's height in px: 480 to 800. */
    height?: number;
    /** On larger screens: a floating `'panel'`, or a `'sidebar'` docked to a side. */
    mode?: 'panel' | 'sidebar';
    /** Panel mode: a header button lets the chat fill the window. */
    expand?: boolean;
    /** The chat's stacking order on your page. */
    zIndex?: number;
    sidebar?: KnockChatSidebar;
}
/** How the chat opens and closes. */
export interface KnockChatMotion {
    /** The open and close effect: `'morph'` grows out of the bubble or your element, `'fade'`, `'appear'` (a short fade and scale), `'crt'`. */
    preset?: 'morph' | 'fade' | 'crt' | 'appear';
    curve?: 'smooth' | 'snappy' | 'calm';
    /** Faster or slower: 0.25 to 2. */
    speed?: number;
    /** A WebGL effect on the morph. */
    webgl?: 'off' | 'liquid' | 'ripple' | 'dissolve';
}
/** How the chat looks. Each key you set replaces that part of the look; the chat fills in the rest. */
export interface KnockChatSkin {
    /** A built-in look to start from. A skin that names a preset drops the look set in your Knock tag. */
    preset?: KnockChatPreset | (string & {});
    mode?: 'light' | 'dark' | 'auto';
    colors?: KnockChatColors;
    /** The dark palette. `null` makes the chat derive one from `colors.brand`. */
    colorsDark?: KnockChatColors | null;
    /** The light palette of a dark look (`nightshift`), shown in light mode. */
    colorsLight?: KnockChatColors | null;
    typography?: KnockChatTypography;
    shape?: KnockChatShape;
    layout?: KnockChatLayout;
    bubble?: KnockChatBubble;
    motion?: KnockChatMotion;
    /** Space in the conversation. */
    density?: 'compact' | 'comfortable' | 'airy';
    /** The panel's shadow. */
    elevation?: 'soft' | 'flat' | 'hard';
    /** The agent's replies as plain `'text'` on the page, or in a `'bubble'`. */
    replies?: 'text' | 'bubble';
    direction?: 'ltr' | 'rtl';
    /** On phones (and below `layout.sidebar.breakpoint`): the chat as a `'fullscreen'` page, a `'sheet'` from the bottom, or the `'floating'` panel. */
    responsive?: {
        mobilePresentation?: 'fullscreen' | 'sheet' | 'floating';
    };
    /**
     * Pictures by URL, one per place: each an `https://` or `http://` URL, or a path on your site.
     * Anything else is ignored. Without one, or when it fails to load, the place shows what it shows
     * with no picture. `null` clears it.
     * - `bubble`: the bubble's picture, in place of its icon.
     * - `wall`: the conversation's background, drawn as a soft pattern from the picture's shape. A
     *   picture from another origin needs CORS.
     * - `header`: your logo, in the header in place of the agent's picture.
     */
    assets?: {
        bubble?: string | null;
        wall?: string | null;
        header?: string | null;
    };
    [key: string]: unknown;
}
/** The chat's screens: which one it starts on, how the visitor moves between them, and what each shows. */
export interface KnockChatScreens {
    start?: string;
    nav?: 'none' | 'menu' | 'tabs';
    items?: Array<{
        id: string;
        [key: string]: unknown;
    }>;
}
/** Each key you pass replaces that key; `skin: null` clears the look set from code. Keys you leave out stay as they are. */
export interface KnockChatOptions {
    /** The look: colours, type, shape, layout, bubble, motion, direction and your pictures. */
    skin?: KnockChatSkin | null;
    /** What opens the chat: its bubble, your page's buttons, or both. Default `'both'`. */
    launcher?: 'bubble' | 'buttons' | 'both';
    screens?: KnockChatScreens;
    /** Up to 4 suggested first messages. */
    starters?: string[];
    brandName?: string;
    agentName?: string;
    /**
     * The AI agent's picture, in the header and beside its messages: an `https://` or `http://` URL, or
     * a path on your site. Anything else is ignored. Without it, or when it fails to load, the agent
     * shows the first letter of `brandName`, else the spark icon. `null` clears it.
     */
    agentImageUrl?: string | null;
    /**
     * The magic link the chat runs on, instead of the one set in your Knock tag. Setting it moves the
     * chat to that link, even after `open()` moved it to another one; `null` goes back to the tag's
     * link. Each link has its own conversation. The link must belong to your workspace.
     */
    magicLinkId?: string | null;
    /**
     * Test mode: the chat runs a scripted conversation instead of your live chat. `true` runs the
     * `'default'` scenario. Once on, it stays on for the page; `false` doesn't turn it off.
     */
    test?: boolean | KnockChatTestScenario;
    /**
     * Shows the chat inside this element of your page instead of floating over it. The chat fills the
     * element and is always shown: no bubble and no close button, styled by your skin. Give the
     * element a height. A string is a CSS selector. It is looked up when you set it and when the chat
     * loads. Set `container` again to move the chat (after a route change, for example): the
     * conversation stays. `null` goes back to the floating chat.
     */
    container?: Element | string | null;
    /**
     * Your own chat UI. Knock renders nothing and downloads no UI (no React, no styles): only the
     * conversation. Your function is called with the chat client when the chat has loaded. Set it
     * before the chat loads, in `init({ chat })`; once on, it stays on for the page. `null` clears
     * it before the chat loads.
     */
    headless?: ((chat: KnockChatClient) => void) | null;
}
/**
 * The Knock chat. When your Knock tag has the chat, the SDK uses it. When it has none, the SDK loads and runs the chat
 * itself. A page never shows two chats.
 */
export interface KnockChat {
    /** Opens the chat. Also takes a click event, so you can pass it straight to `onClick`. */
    open(options?: KnockChatOpenOptions | KnockChatOpenEvent): void;
    close(): void;
    /** Replaces the look you set from code. */
    setSkin(skin: KnockChatSkin): void;
    /** Drops the look you set from code, back to your Knock tag's. */
    resetSkin(): void;
    configure(options: KnockChatOptions): void;
}
export interface KnockEventMap {
    /** Fires once. A handler added after that still runs, once. */
    ready: void;
    /** `magicLinkId` is null for the default Knock modal. */
    'modal:open': {
        magicLinkId: string | null;
    };
    'modal:close': {
        magicLinkId: string | null;
    };
    'widget:open': void;
    'widget:close': void;
    /** `test` is true while the chat runs in test mode. */
    'chat:open': {
        test: boolean;
    };
    'chat:close': {
        test: boolean;
    };
    error: {
        message: string;
        cause?: unknown;
    };
}
export type KnockEventName = keyof KnockEventMap;
export interface KnockSDK {
    init(options: KnockInitOptions): void;
    identify(traits: KnockIdentifyTraits): void;
    track(eventName: string, properties?: Record<string, KnockFieldValue>): void;
    modal: {
        open(options?: KnockModalOpenOptions): void;
        close(): void;
    };
    scheduling: {
        load(options: KnockSchedulingLoadOptions): KnockSchedulingHandle;
    };
    widget: {
        show(): void;
        hide(): void;
        open(): void;
        close(): void;
    };
    chat: KnockChat;
    on<E extends KnockEventName>(event: E, handler: (payload: KnockEventMap[E]) => void): () => void;
    /**
     * Returns `url` with the visitor's Knock identity added, so a Knock chat opened from it knows who
     * they are. Call it when the visitor opens the link (on click and middle-click), not when you
     * render it, and put the plain URL back right after, so a copied link stays clean. Before your
     * Knock tag is ready, on the server, or on a tag that predates it, it returns `url` unchanged.
     * Synchronous; never throws, never queued. In React, `<KnockLink href={url}>` does all of this.
     *
     * @example
     * link.onclick = () => {
     *   link.href = knock.wrapLink(url);
     *   setTimeout(() => (link.href = url));
     * };
     * window.open(knock.wrapLink(url));
     */
    wrapLink(url: string): string;
    /** True once the runtime has loaded and drained the queue. */
    readonly ready: boolean;
    readonly version: string;
    /** The loaded tag's surface; `undefined` before ready, or on a tag that predates it. */
    readonly surface: KnockTagSurface | undefined;
}
/** What the loaded runtime (the Knock tag, website or product) must expose on `window.Knock`. */
export interface KnockRuntime {
    /** Absent on tags that predate it. */
    surface?: KnockTagSurface;
    identify(traits: Record<string, unknown>): void;
    track?(eventName: string, properties?: Record<string, unknown>): void;
    scheduling: {
        load(options: KnockSchedulingLoadOptions): KnockSchedulingHandle;
    };
    modal?: {
        open(options?: KnockModalOpenOptions): void;
        close(): void;
    };
    widget?: {
        show(): void;
        hide(): void;
        open(): void;
        close(): void;
    };
    /** On a tag whose config turns the chat on, and on any tag after `loadChat()`. */
    chat?: KnockChat;
    /** Loads the tag's chat on a tag whose config has none: `chat` is there once it resolves. Absent on tags that predate it (0.10.0 and earlier). */
    loadChat?(): Promise<KnockChat | undefined>;
    on?<E extends KnockEventName>(event: E, handler: (payload: KnockEventMap[E]) => void): () => void;
    /** `url` with the visitor's identity added. Absent on tags that predate it. */
    wrapLink?(url: string): string;
    /** The visitor's id. */
    getUID?(): string;
}
/** What the SDK writes to `window.__KNOCK_SDK__` on `init()`. Informational; the current Knock tag doesn't read it. */
export interface KnockSdkBootConfig {
    protocolVersion: 1;
    sdkVersion: string;
    tagId: string;
    environment: KnockEnvironment;
    debug: boolean;
}
declare global {
    interface Window {
        Knock?: KnockRuntime;
        __KNOCK_SDK__?: KnockSdkBootConfig;
        /** The Knock tag's own duplicate guard: one entry per booted `tagId:vendorId`. */
        __knockTagInstances?: Map<string, {
            tagId: string;
            vendorId: string;
            initialized?: boolean;
        }>;
    }
    /** The DOM's own `Element`. Named here so these types also compile without the DOM lib. */
    interface Element {
    }
}

// dist/types/core/chat-types.d.ts
/**
 * The conversation as a vendor's own chat UI gets it. This file is the one definition of these types: it imports
 * nothing and names nothing of the DOM, so knock-sdk compiles a copy of it as it is.
 */
/** The page's one conversation as data, and what the visitor can do in it. */
export interface KnockChatClient {
    /** The conversation now. The same object until something in it changes, so it works with useSyncExternalStore. */
    getState(): KnockChatConversation;
    /** Calls `listener` once after each change. Returns a function that stops it. */
    subscribe(listener: () => void): () => void;
    /** Sends a visitor message. False (nothing sent) when the text is empty after trimming, longer than 4,000 characters, or the status is 'unavailable'. */
    send(text: string): boolean;
    /** Sends a 'failed' visitor message again. */
    retry(messageId: string): void;
    /**
     * Runs an action: one of an 'actions' part, or the `actionId` of a `continueOn` option or of `continuedOn`. Call it inside the visitor's click,
     * so the page it opens is not blocked. It resolves with what happened (KnockChatActionResult).
     */
    resolveAction(actionId: string): Promise<KnockChatActionResult>;
}
export interface KnockChatConversation {
    /**
     * 'connecting': the history is loading. 'reconnecting': the live stream dropped; messages still go and come.
     * 'unavailable': the chat is off or blocked on this site. 'ready': everything else.
     */
    status: 'ready' | 'connecting' | 'reconnecting' | 'unavailable';
    messages: readonly KnockChatMessage[];
    /** Who is typing: the agent or a rep. */
    typing: KnockChatPerson | null;
    /** Suggested first messages. Empty after the visitor's first message. */
    starters: readonly string[];
    /** Messages from the agent or a rep that arrived while your UI was closed. */
    unread: number;
    /** The messaging apps the visitor can continue this chat on, in Knock's order. Empty when there are none. */
    continueOn: readonly KnockChatContinueOption[];
    /** The app this chat continued on, once the visitor arrived there. The chat goes on here too. */
    continuedOn: KnockChatContinuedOn | null;
}
/** An app the visitor can continue on. Skip a channel you do not know. Pass `actionId` to `resolveAction()` as it is. */
export interface KnockChatContinueOption {
    /** 'telegram', 'slack', 'whatsapp' or 'linkedin' today. */
    channel: string;
    actionId: string;
}
export interface KnockChatContinuedOn {
    channel: string;
    /** When, ms since epoch. */
    at: number;
    /** Opens that app. null when there is no link to give. */
    url: string | null;
    /** Pass it to resolveAction() inside the visitor's click to sign them back into the app; null: open `url`. */
    actionId: string | null;
}
/**
 * What `resolveAction()` did. 'opened': the page opened. 'blocked': a continue option whose tab the browser did not open;
 * call `open()` inside a later click of the visitor's, until `expiresAt` (ms; null: no end). That is 15 minutes after the
 * tap at most, while the link still takes a new browser; past it `open()` opens nothing, and a new tap on the option gets a
 * fresh link. No URL is exposed. 'failed': nothing opened (an answer that takes over 20 seconds is 'network').
 * 'not-offered': the option is no longer offered, drop it. 'continued': the chat already
 * continued on that app (`continuedOn` follows). 'session-ended': the chat's session ended, and `error` fires.
 * Read a reason you do not know as 'network'.
 */
export type KnockChatActionResult = {
    status: 'opened';
} | {
    status: 'blocked';
    open(): void;
    expiresAt: number | null;
} | {
    status: 'failed';
    reason: 'not-offered' | 'continued' | 'rate-limited' | 'session-ended' | 'network';
};
/** One run of parts from one author. A long reply can arrive as more than one message: group by author. */
export interface KnockChatMessage {
    /** Stable. A visitor message keeps its id from 'sending' to 'sent'. */
    id: string;
    /** Within one snapshot the same person is the same object: group messages with ===. */
    author: KnockChatPerson;
    /** Sent at, ms since epoch. */
    at: number;
    /** Render the part types you know and skip any other: later versions can add types. */
    parts: readonly KnockChatPart[];
    /** Visitor messages: 'sending' until Knock has it, 'failed' when it gave up (retry(id)). Every other message: 'sent'. */
    status: 'sending' | 'sent' | 'failed';
    /** A rep edited it. */
    edited: boolean;
}
export type KnockChatPart = 
/** Markdown for the agent and reps, plain text for the visitor. Never insert it as raw HTML. */
{
    type: 'text';
    text: string;
}
/** An http(s) URL. */
 | {
    type: 'image';
    url: string;
    alt: string;
} | {
    type: 'actions';
    actions: readonly KnockChatAction[];
}
/** The author, a rep, joined the conversation here. */
 | {
    type: 'joined';
};
export interface KnockChatAction {
    id: string;
    label: string;
    primary: boolean;
    /** What the action does: 'book-a-meeting' today. Draw a kind you do not know as a plain button. */
    kind: string;
}
export interface KnockChatPerson {
    kind: 'visitor' | 'agent' | 'rep';
    /** The agent's or the rep's name. null for the visitor. */
    name: string | null;
    imageUrl: string | null;
}
