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
export type KnockChatActionResult =
  | { status: 'opened' }
  | { status: 'blocked'; open(): void; expiresAt: number | null }
  | { status: 'failed'; reason: 'not-offered' | 'continued' | 'rate-limited' | 'session-ended' | 'network' };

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
  | { type: 'text'; text: string }
  /** An http(s) URL. */
  | { type: 'image'; url: string; alt: string }
  | { type: 'actions'; actions: readonly KnockChatAction[] }
  /** The author, a rep, joined the conversation here. */
  | { type: 'joined' };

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
