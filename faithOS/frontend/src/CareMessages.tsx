import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AlertCircle, ArrowDown, ArrowLeft, Check, Inbox, MessageSquare, Paperclip, RotateCw, Send, X } from "lucide-react";
import { api, type MemberMessage, type MessageContact } from "./api";
import { currentLocale } from "./i18n";

const POLL_MS = 4000;
const CONTACTS_POLL_MS = 10000;
const GROUP_GAP_MS = 5 * 60 * 1000;
const NEAR_BOTTOM_PX = 120;

type Outgoing = { tempId: string; text: string; file?: File; createdAt: string; status: "sending" | "failed"; error?: string };
type ChatItem =
  | { kind: "day"; key: string; label: string }
  | { kind: "message"; key: string; message: MemberMessage; mine: boolean; first: boolean; last: boolean; fresh: boolean }
  | { kind: "outgoing"; key: string; outgoing: Outgoing; first: boolean; last: boolean };

const sameConversation = (a: MemberMessage[], b: MemberMessage[]) =>
  a.length === b.length && a.every((message, index) => message.id === b[index].id && message.readAt === b[index].readAt);

function dayLabel(date: Date) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(currentLocale(), { weekday: "long", day: "numeric", month: "long", year: date.getFullYear() === today.getFullYear() ? undefined : "numeric" });
}
const timeLabel = (value: string) => new Date(value).toLocaleTimeString(currentLocale(), { hour: "2-digit", minute: "2-digit" });

export function CareMessages({ contacts, userId, roleLabel, onError }: {
  contacts: MessageContact[];
  userId: number;
  roleLabel: Record<string, string>;
  onError: (message: string) => void;
}) {
  const [contact, setContact] = useState<MessageContact | null>(null);
  const [contactList, setContactList] = useState<MessageContact[]>(contacts);
  const [messages, setMessages] = useState<MemberMessage[]>([]);
  const [outgoing, setOutgoing] = useState<Outgoing[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [file, setFile] = useState<File>();
  const [unseen, setUnseen] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const activeId = useRef<number | null>(null);
  const knownIds = useRef<Set<number>>(new Set());
  const stickToBottom = useRef(true);
  const jumpInstantly = useRef(true);
  const messagesRef = useRef<MemberMessage[]>([]);
  messagesRef.current = messages;

  const nearBottom = () => {
    const element = scroller.current;
    return !element || element.scrollHeight - element.scrollTop - element.clientHeight < NEAR_BOTTOM_PX;
  };
  const scrollToBottom = (smooth: boolean) => {
    const element = scroller.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    setUnseen(0);
  };

  const refresh = useCallback(async (id: number) => {
    const next = await api.memberConversation(id);
    if (activeId.current !== id || sameConversation(messagesRef.current, next)) return;
    const added = next.filter((message) => !knownIds.current.has(message.id));
    const incoming = added.filter((message) => message.senderId !== userId).length;
    stickToBottom.current = nearBottom() || added.some((message) => message.senderId === userId);
    if (incoming && !stickToBottom.current) setUnseen((count) => count + incoming);
    setMessages(next);
  }, [userId]);

  async function choose(value: MessageContact) {
    if (activeId.current === value.id) return;
    activeId.current = value.id;
    // Opening the conversation marks its messages as read on the server.
    setContactList((previous) => previous.map((item) => item.id === value.id ? { ...item, unreadCount: 0 } : item));
    knownIds.current = new Set();
    jumpInstantly.current = true;
    stickToBottom.current = true;
    setContact(value);
    setMessages([]);
    setOutgoing([]);
    setUnseen(0);
    setText("");
    setFile(undefined);
    setLoading(true);
    try {
      const data = await api.memberConversation(value.id);
      if (activeId.current !== value.id) return;
      knownIds.current = new Set(data.map((message) => message.id));
      setMessages(data);
    } catch (error) {
      onError(error instanceof Error ? error.message : "Unable to load conversation.");
    } finally {
      if (activeId.current === value.id) setLoading(false);
      composer.current?.focus({ preventScroll: true });
    }
  }
  function close() {
    activeId.current = null;
    setContact(null);
  }

  useEffect(() => setContactList(contacts), [contacts]);

  // Unread counts stay current while the page is open and the tab is visible.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      api.messageContacts().then(setContactList).catch(() => undefined);
    };
    const timer = window.setInterval(tick, CONTACTS_POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, []);

  // New messages arrive on their own while the conversation is open and the tab is visible.
  useEffect(() => {
    if (!contact) return;
    const tick = () => { if (document.visibilityState === "visible") void refresh(contact.id).catch(() => undefined); };
    const timer = window.setInterval(tick, POLL_MS);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [contact, refresh]);

  // Follow the newest message unless the reader has scrolled up to read older ones.
  useLayoutEffect(() => {
    if (stickToBottom.current) {
      scrollToBottom(!jumpInstantly.current);
      jumpInstantly.current = false;
    }
    messages.forEach((message) => knownIds.current.add(message.id));
  }, [messages, outgoing, loading]);

  // The composer grows with its text, up to a few lines.
  useLayoutEffect(() => {
    const element = composer.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 140)}px`;
  }, [text, contact]);

  async function deliver(item: Outgoing, to: number) {
    try {
      const saved = await api.sendMemberMessage(to, item.text, item.file);
      if (activeId.current !== to) return;
      knownIds.current.add(saved.id);
      stickToBottom.current = true;
      setMessages((previous) => previous.some((message) => message.id === saved.id) ? previous : [...previous, saved]);
      setOutgoing((previous) => previous.filter((entry) => entry.tempId !== item.tempId));
    } catch (error) {
      if (activeId.current !== to) return;
      // The bubble itself shows "Not sent" with a retry button; keep the reason as its tooltip.
      const reason = error instanceof Error ? error.message : "Unable to send message.";
      setOutgoing((previous) => previous.map((entry) => entry.tempId === item.tempId ? { ...entry, status: "failed", error: reason } : entry));
    }
  }
  function send(event?: React.FormEvent) {
    event?.preventDefault();
    if (!contact || (!text.trim() && !file)) return;
    const item: Outgoing = { tempId: `${Date.now()}-${Math.random()}`, text: text.trim(), file, createdAt: new Date().toISOString(), status: "sending" };
    stickToBottom.current = true;
    setOutgoing((previous) => [...previous, item]);
    setText("");
    setFile(undefined);
    if (fileInput.current) fileInput.current.value = "";
    composer.current?.focus();
    void deliver(item, contact.id);
  }
  function retry(item: Outgoing) {
    if (!contact) return;
    setOutgoing((previous) => previous.map((entry) => entry.tempId === item.tempId ? { ...entry, status: "sending" } : entry));
    void deliver(item, contact.id);
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
  }

  const items: ChatItem[] = [];
  let previousDay = "";
  const entries = [
    ...messages.map((message) => ({ senderId: message.senderId, createdAt: message.createdAt, message })),
    ...outgoing.map((entry) => ({ senderId: userId, createdAt: entry.createdAt, outgoing: entry })),
  ];
  entries.forEach((entry, index) => {
    const date = new Date(entry.createdAt);
    if (date.toDateString() !== previousDay) {
      previousDay = date.toDateString();
      items.push({ kind: "day", key: `day-${previousDay}`, label: dayLabel(date) });
    }
    const before = entries[index - 1];
    const after = entries[index + 1];
    const joins = (a?: typeof entry, b?: typeof entry) => !!a && !!b && a.senderId === b.senderId
      && new Date(a.createdAt).toDateString() === new Date(b.createdAt).toDateString()
      && Math.abs(new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) < GROUP_GAP_MS;
    const first = !joins(before, entry);
    const last = !joins(entry, after);
    if ("message" in entry && entry.message) {
      items.push({ kind: "message", key: `m-${entry.message.id}`, message: entry.message, mine: entry.senderId === userId, first, last, fresh: !knownIds.current.has(entry.message.id) });
    } else if ("outgoing" in entry && entry.outgoing) {
      items.push({ kind: "outgoing", key: entry.outgoing.tempId, outgoing: entry.outgoing, first, last });
    }
  });

  // The open conversation is being read right now, so it never counts as unread.
  const unreadFor = (item: MessageContact) => (item.id === contact?.id ? 0 : item.unreadCount ?? 0);
  const otherUnread = contactList.reduce((total, item) => total + unreadFor(item), 0);
  const initials = (name: string) => name.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className={`care-messaging ${contact ? "has-conversation" : ""}`}>
      <aside className="care-contacts">
        <h3>Church contacts</h3>
        {contactList.length === 0
          ? <div className="care-empty"><span>No contacts available</span></div>
          : contactList.map((item) => {
            const count = unreadFor(item);
            return (
              <button className={`care-contact ${contact?.id === item.id ? "active" : ""} ${count ? "unread" : ""}`} key={item.id} onClick={() => void choose(item)}>
                <span className="contact-avatar" translate="no">{initials(item.name)}</span>
                <span><b translate="no">{item.name}</b><small>{roleLabel[item.role] || item.role}</small></span>
                {count > 0 && <span className="unread-badge" aria-label={count === 1 ? "1 unread message" : `${count} unread messages`}>{count > 99 ? "99+" : count}</span>}
              </button>
            );
          })}
      </aside>
      <section className="care-conversation">
        {!contact ? (
          <div className="conversation-placeholder"><div><span><MessageSquare /></span><h3>Choose a conversation</h3><p>Select a church leader to start a private conversation.</p></div></div>
        ) : (
          <>
            <header className="conversation-header">
              <button type="button" className="conversation-back" onClick={close} aria-label="Back to contacts"><ArrowLeft size={18} />{otherUnread > 0 && <span className="unread-badge">{otherUnread > 99 ? "99+" : otherUnread}</span>}</button>
              <span className="contact-avatar" translate="no">{initials(contact.name)}</span>
              <div><h3 translate="no">{contact.name}</h3><small>{roleLabel[contact.role] || contact.role}</small></div>
            </header>
            <div className="chat-scroll-area">
              <div className="chat-messages" ref={scroller} onScroll={() => { if (nearBottom()) setUnseen(0); }} aria-live="polite">
                {loading ? (
                  <div className="chat-loading" aria-label="Loading conversation…"><span /><span /><span /></div>
                ) : items.length === 0 ? (
                  <div className="care-empty"><Inbox /><b>No messages yet</b><span>Start the conversation with a message or file.</span></div>
                ) : items.map((item) => {
                  if (item.kind === "day") return <div className="chat-day" key={item.key}><span>{item.label}</span></div>;
                  const mine = item.kind === "outgoing" || item.mine;
                  const body = item.kind === "message" ? item.message.message : item.outgoing.text;
                  const attachment = item.kind === "message" ? item.message.attachmentName : item.outgoing.file?.name;
                  const failed = item.kind === "outgoing" && item.outgoing.status === "failed";
                  const classes = ["chat-message", mine ? "mine" : "", item.first ? "first" : "", item.last ? "last" : "",
                    item.kind === "outgoing" ? `pending ${item.outgoing.status}` : "", item.kind === "message" && item.fresh ? "fresh" : ""].filter(Boolean).join(" ");
                  return (
                    <article className={classes} key={item.key}>
                      {item.first && !mine && item.kind === "message" && <b translate="no">{item.message.senderName}</b>}
                      {body && <p translate="no">{body}</p>}
                      {attachment && (item.kind === "message"
                        ? <a href={api.memberMessageAttachment(item.message.id)} download><Paperclip /><span translate="no">{attachment}</span></a>
                        : <span className="chat-attachment"><Paperclip /><span translate="no">{attachment}</span></span>)}
                      {item.last && (
                        <footer>
                          {item.kind === "outgoing"
                            ? failed
                              ? <><AlertCircle size={12} /><span title={item.outgoing.error}>Not sent</span><button type="button" onClick={() => retry(item.outgoing)}><RotateCw size={12} />Retry</button></>
                              : <span>Sending…</span>
                            : <><time dateTime={item.message.createdAt}>{timeLabel(item.message.createdAt)}</time>{mine && <Check size={12} aria-hidden />}</>}
                        </footer>
                      )}
                    </article>
                  );
                })}
              </div>
              {unseen > 0 && (
                <button type="button" className="chat-jump" onClick={() => scrollToBottom(true)}>
                  <ArrowDown size={14} />{unseen === 1 ? "1 new message" : `${unseen} new messages`}
                </button>
              )}
            </div>
            <form className="care-composer" onSubmit={send}>
              {file && (
                <div className="composer-file">
                  <Paperclip size={14} /><span translate="no">{file.name}</span>
                  <button type="button" aria-label="Remove attachment" onClick={() => { setFile(undefined); if (fileInput.current) fileInput.current.value = ""; }}><X size={14} /></button>
                </div>
              )}
              <div className="composer-row">
                <label className="composer-attach" title="Attach file">
                  <Paperclip size={18} /><span className="sr-only">Attach file</span>
                  <input ref={fileInput} type="file" onChange={(event) => setFile(event.target.files?.[0])} />
                </label>
                <textarea ref={composer} rows={1} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={onKeyDown} placeholder="Write a message…" />
                <button className="primary composer-send" disabled={!text.trim() && !file} aria-label="Send"><Send size={16} /></button>
              </div>
              <small className="composer-hint">Press Enter to send, Shift+Enter for a new line.</small>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
