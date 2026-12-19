"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import { formatCommunityDate } from "@/lib/date-format";
import type { ConversationSummary, DirectMessage, MessagePerson } from "@/lib/queries/messages";
import styles from "./messages.module.css";

type Props = {
    currentUserId: string;
    conversations: ConversationSummary[];
    activeUserId: string | null;
    activePerson: MessagePerson | null;
    initialMessages: DirectMessage[];
};

function roleLabel(role: string) {
    if (role === "student") return "Architecture student";
    if (role === "architect") return "Architect";
    if (role === "firm") return "Architecture practice";
    return "Built environment professional";
}

function initials(name: string) {
    return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export default function MessagesExperience({ currentUserId, conversations, activeUserId, activePerson, initialMessages }: Props) {
    const [messages, setMessages] = useState<DirectMessage[]>(initialMessages);
    const [body, setBody] = useState("");
    const [sending, setSending] = useState(false);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const threadEnd = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!activeUserId) return;
        void fetch("/api/messages", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ with: activeUserId }),
        }).catch(() => undefined);
    }, [activeUserId]);

    useEffect(() => {
        threadEnd.current?.scrollIntoView({ block: "end" });
    }, [messages.length]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return conversations;
        return conversations.filter((c) => {
            const name = (c.person?.name ?? "").toLowerCase();
            const preview = (c.lastMessage?.content ?? "").toLowerCase();
            return name.includes(q) || preview.includes(q);
        });
    }, [conversations, query]);

    // mark read
    // (kept as before via page-level; no change)

    if (activePerson && activeUserId) {
        return (
            <div className={styles.threadFull}>
                <header className={styles.threadHeader}>
                    <Link href="/messages" className={styles.backButton} aria-label="Back to conversations"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg></Link>
                    <Link href={`/p/${activePerson.slug}`} className={styles.threadPerson}>
                        {activePerson.avatar_url ? <ProfileAvatar profile={activePerson} size={40} className="rounded-full object-cover" /> : <span className={styles.initials}>{initials(activePerson.name)}</span>}
                        <span>
                            <strong>{activePerson.name}</strong>
                            <small>{roleLabel(activePerson.role)}</small>
                        </span>
                    </Link>
                </header>

                <div className={styles.threadScroll}>
                    {messages.length === 0
                        ? <p className={styles.threadStart}>This is the start of your conversation with {activePerson.name}.</p>
                        : messages.map((message) => {
                            const mine = message.sender_id === currentUserId;
                            return <div key={message.id} className={`${styles.bubbleRow} ${mine ? styles.bubbleRowMine : ""}`}>
                                <div className={`${styles.bubble} ${mine ? styles.bubbleMine : ""}`}>
                                    <p>{message.content}</p>
                                    <time dateTime={message.created_at}>{formatCommunityDate(message.created_at)}</time>
                                </div>
                            </div>;
                        })}
                    <div ref={threadEnd} />
                </div>

                <form onSubmit={async (e) => {
                    e.preventDefault();
                    if (!activeUserId || sending) return;
                    const content = body.trim();
                    if (!content) return;
                    setSending(true);
                    setError("");
                    try {
                        const response = await fetch("/api/messages", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ recipient_id: activeUserId, content }),
                        });
                        const payload = await response.json().catch(() => ({}));
                        if (!response.ok || !payload.message) {
                            setError(payload.error ?? "We couldn’t send that message just now. Please try again.");
                            return;
                        }
                        setMessages((current) => [...current, payload.message as DirectMessage]);
                        setBody("");
                    } catch {
                        setError("We couldn’t send that message just now. Please try again.");
                    } finally {
                        setSending(false);
                    }
                }} className={styles.composer}>
                    <label htmlFor="message-body" className={styles.srOnly}>Write a message</label>
                    <textarea
                        id="message-body"
                        value={body}
                        onChange={(event) => setBody(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter" && !event.shiftKey) {
                                event.preventDefault();
                                const form = event.currentTarget.form;
                                form?.requestSubmit();
                            }
                        }}
                        placeholder={`Message ${activePerson.name}`}
                        maxLength={4000}
                        rows={2}
                        disabled={sending}
                    />
                    <button type="submit" className={styles.sendButton} disabled={sending || !body.trim()} aria-label="Send message">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9 22 2z"/></svg>
                    </button>
                </form>
                {error && <p role="alert" className={styles.error}>{error}</p>}
            </div>
        );
    }

    return (
        <div className={styles.inbox}>
            <div className={styles.inboxHeader}>
                <h2>Conversations</h2>
                <span className={styles.count}>{conversations.length}</span>
            </div>
            <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search conversations"
                className={styles.search}
                aria-label="Search conversations"
            />
            {filtered.length === 0
                ? <p className={styles.listEmpty}>{query ? "No matches." : "No conversations yet. Open someone’s profile and send them a message."}</p>
                : <ul className={styles.list}>
                    {filtered.map((conversation) => {
                        const name = conversation.person?.name ?? "Community member";
                        return <li key={conversation.userId}>
                            <Link href={`/messages?with=${conversation.userId}`} className={styles.listItem}>
                                <span className={styles.listAvatar}>
                                    {conversation.person?.avatar_url
                                        ? <ProfileAvatar profile={conversation.person} size={44} className="rounded-full object-cover" />
                                        : <span className={styles.initials}>{initials(name)}</span>}
                                </span>
                                <span className={styles.listBody}>
                                    <span className={styles.listTop}>
                                        <strong>{name}</strong>
                                        <time dateTime={conversation.lastMessage.created_at}>{formatCommunityDate(conversation.lastMessage.created_at)}</time>
                                    </span>
                                    <span className={styles.listPreview}>{conversation.lastMessage.sender_id === currentUserId ? "You: " : ""}{conversation.lastMessage.content}</span>
                                </span>
                                {conversation.unreadCount > 0 && <span className={styles.unread} aria-label={`${conversation.unreadCount} unread`}>{conversation.unreadCount}</span>}
                            </Link>
                        </li>;
                    })}
                </ul>}
            <span className={styles.watermark} aria-hidden="true">Messages</span>
        </div>
    );
}
