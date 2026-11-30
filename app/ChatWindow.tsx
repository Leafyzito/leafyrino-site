"use client";

/* eslint-disable @next/next/no-img-element -- dozens of 18–28px sprites; next/image adds nothing here */

import { useEffect, useState } from "react";
import {
  COLOR_CYCLE,
  COLOR_CYCLE_START,
  COLOR_LIVE,
  EMOTE_EXT,
  TWITCH,
  TWITCH_LIVE,
  YOUTUBE,
  YOUTUBE_LIVE,
  type ChatFeature,
  type ChatMessage,
} from "./lib/chat-demo";
import "./chat-window.css";

const MAX_MESSAGES = 40;

type Keyed = ChatMessage & { id: number };
const keyed = (list: ChatMessage[]): Keyed[] =>
  list.map((m, id) => ({ ...m, id }));

function dimmed(focus: ChatFeature | undefined, feature?: ChatFeature) {
  return focus && feature && feature !== focus ? " is-dim" : "";
}

function Icon({ name, className = "cw-ico" }: { name: string; className?: string }) {
  return <img className={className} src={`/chat/i-${name}.svg`} alt="" />;
}

function MessageText({ text }: { text: string }) {
  return text.split(/\{(\w+)\}/).map((part, i) =>
    i % 2 ? (
      <img
        key={i}
        className="cw-emote"
        src={`/chat/e-${part}.${EMOTE_EXT[part] ?? "png"}`}
        alt={part}
        title={part}
      />
    ) : (
      part
    )
  );
}

function Message({ m, focus }: { m: ChatMessage; focus?: ChatFeature }) {
  const cls = `cw-msg${m.highlight ? " is-hl" : ""}${dimmed(focus, m.feature)}`;
  const time = <span className="cw-ts">{m.time}</span>;

  if (m.kind === "blocked") {
    return (
      <div className={cls}>
        {time}
        <span className="cw-sys">Message from blocked user</span>{" "}
        <span className="cw-link">(show user)</span>
      </div>
    );
  }

  const user = (
    <span className="cw-user" style={{ color: m.color }}>
      {m.user}
    </span>
  );

  if (m.kind === "follow") {
    return (
      <div className={cls}>
        {time}
        {user} <span className="cw-sys">followed the channel.</span>
      </div>
    );
  }

  return (
    <div className={cls}>
      {time}
      {m.badges?.map((b) => (
        <img key={b} className="cw-badge" src={`/chat/b-${b}.png`} alt={b} />
      ))}
      {m.ytBadge && (
        <img
          className="cw-badge"
          src={`/chat/youtube-${m.ytBadge}-36.webp`}
          alt={m.ytBadge}
        />
      )}
      {user}: <MessageText text={m.text ?? ""} />
    </div>
  );
}

function Tabs({ focus }: { focus?: ChatFeature }) {
  return (
    <div className="cw-top">
      <div className={`cw-tabs${dimmed(focus, "tabs")}`}>
        <div className="cw-tab is-sel">forsen + ludwig</div>
        <div className="cw-tab is-hl">nymn</div>
        <div className="cw-tab" style={{ "--tc": "#e9198b" } as React.CSSProperties}>
          mod view
        </div>
        <div className="cw-tab" style={{ "--tc": "#c8a165" } as React.CSSProperties}>
          whispers
        </div>
        <div className="cw-tab is-add">+</div>
      </div>
      <div className="cw-winbtns" aria-hidden>
        <Icon name="settings-darkMode" />
        <span>&#8211;</span>
        <span>&#9633;</span>
        <span>&#10005;</span>
      </div>
    </div>
  );
}

function SplitHeader({ title, youtube }: { title: string; youtube?: boolean }) {
  return (
    <div className={`cw-head${youtube ? "" : " is-focus"}`}>
      {!youtube && <Icon name="followDisabled-darkMode" />}
      <span className="cw-title">{title}</span>
      <span className="cw-btns">
        {youtube ? (
          <Icon name="reloadLight" />
        ) : (
          <>
            <Icon name="moderationDisabled-darkMode" />
            <Icon name="chatters-darkMode" />
          </>
        )}
        <span className="cw-kebab">&#8942;</span>
        <span className="cw-plus">+</span>
      </span>
    </div>
  );
}

function PollBanner({ focus }: { focus?: ChatFeature }) {
  return (
    <div className={`cw-banner${dimmed(focus, "poll")}`}>
      <div className="cw-banner-head">
        <Icon name="poll-darkMode" className="cw-banner-ico" />
        <span className="cw-banner-label">Poll by forsen · 1m ago</span>
        <span>2:14 left</span>
        <Icon name="cancel" className="cw-banner-x" />
      </div>
      <div className="cw-poll-title">Will he finish the run today?</div>
      <div className="cw-poll-sum">
        <span className="cw-dim">Leading:</span>{" "}
        <b style={{ color: "#4ade80" }}>Yes</b> 61% (2.4k votes)
      </div>
      <div className="cw-poll-bar">
        <i style={{ width: "61%", background: "#4ade80" }} />
        <i style={{ width: "39%", background: "#139a48" }} />
      </div>
    </div>
  );
}

function Chat({
  messages,
  focus,
  fixed = false,
}: {
  messages: Keyed[];
  focus?: ChatFeature;
  fixed?: boolean;
}) {
  return (
    <div className={`cw-chat${fixed ? " is-fixed" : ""}`}>
      <div className="cw-msgs">
        {messages.map((m) => (
          <Message key={m.id} m={m} focus={focus} />
        ))}
      </div>
    </div>
  );
}

const SNIPPETS: Record<Exclude<ChatFeature, "youtube">, { poll?: boolean; tabs?: boolean; messages: ChatMessage[] }> = {
  poll: { poll: true, messages: [TWITCH.rigged, TWITCH.voted] },
  tabs: { tabs: true, messages: [TWITCH.mention, TWITCH.both] },
  color: { messages: [TWITCH.ping, TWITCH.rigged, TWITCH.voted, TWITCH.both] },
  cmds: { messages: [TWITCH.ping, TWITCH.potat, TWITCH.supi] },
};

const CYCLING_USER = "leafyzito";

function useLiveFeed(
  initial: ChatMessage[],
  pool: Omit<ChatMessage, "time">[],
  every: number,
  enabled: boolean,
  max = MAX_MESSAGES
) {
  const [messages, setMessages] = useState(() => keyed(initial));

  useEffect(() => {
    if (!enabled || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let next = 0;
    let colorIndex = COLOR_CYCLE_START;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (document.hidden) {
        return;
      }
      const minute = Math.min(59, 33 + Math.floor((Date.now() - startedAt) / 20_000));
      const base = pool[next % pool.length];
      const message = {
        ...base,
        time: `2:${minute}`,
        id: initial.length + next,
        color: base.user === CYCLING_USER ? COLOR_CYCLE[colorIndex++ % COLOR_CYCLE.length] : base.color,
      };
      next++;
      setMessages((list) => [...list, message].slice(-max));
    }, every);
    return () => clearInterval(timer);
  }, [initial.length, pool, every, enabled, max]);

  return messages;
}

export default function ChatWindow({
  snippet,
  live = false,
  className = "",
}: {
  snippet?: ChatFeature;
  live?: boolean;
  className?: string;
}) {
  const twitch = useLiveFeed(Object.values(TWITCH), TWITCH_LIVE, 1400, live && !snippet);
  const youtube = useLiveFeed(YOUTUBE, YOUTUBE_LIVE, 3900, live && !snippet);
  const colorDemo = useLiveFeed(SNIPPETS.color.messages, COLOR_LIVE, 2200, snippet === "color", SNIPPETS.color.messages.length);

  const youtubeSplit = (
    <section className="cw-split cw-yt">
      <SplitHeader title="Ludwig (live)" youtube />
      <Chat messages={youtube} />
    </section>
  );

  if (snippet === "youtube") {
    return (
      <div className={`cw cw-snip ${className}`} aria-hidden>
        <div className="cw-splits">{youtubeSplit}</div>
      </div>
    );
  }

  if (snippet) {
    const s = SNIPPETS[snippet];
    return (
      <div className={`cw cw-snip ${className}`} aria-hidden>
        {s.tabs && <Tabs focus={snippet} />}
        <div className="cw-splits">
          <section className="cw-split">
            <SplitHeader title="forsen (live)" />
            {s.poll && <PollBanner focus={snippet} />}
            {snippet === "color" ? (
              <Chat messages={colorDemo} focus={snippet} fixed />
            ) : (
              <Chat messages={keyed(s.messages)} focus={snippet} />
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className={`cw ${className}`} aria-hidden>
      <Tabs />
      <div className="cw-splits">
        <section className="cw-split">
          <SplitHeader title="forsen (live)" />
          <PollBanner />
          <Chat messages={twitch} />
          <div className="cw-input">Send a message...</div>
        </section>
        {youtubeSplit}
      </div>
    </div>
  );
}
