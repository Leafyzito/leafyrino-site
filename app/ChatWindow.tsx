"use client";

/* eslint-disable @next/next/no-img-element -- dozens of 18–28px sprites; next/image adds nothing here */

import { useEffect, useId, useRef, useState } from "react";
import {
  BADGE_CYCLE,
  COLOR_CYCLE,
  COLOR_LIVE,
  CYCLE_START,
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

function Message({ m }: { m: ChatMessage }) {
  const cls = `cw-msg${m.highlight ? " is-hl" : ""}`;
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

function Tabs() {
  return (
    <div className="cw-top" aria-hidden>
      <div className="cw-tabs">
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
    <div className={`cw-head${youtube ? "" : " is-focus"}`} aria-hidden>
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

const POLL_TITLE = "Will he finish the run today?";
const POLL_CHOICES = [
  { title: "Yes", votes: 22, color: "#4ade80" },
  { title: "No", votes: 18, color: "#139a48" },
];

// rounds down like the app, in both the banner and the dialog
const percent = (votes: number, total: number) => Math.trunc((votes * 100) / total);

function Poll({ anchor }: { anchor: string }) {
  const id = useId();
  const firstChoice = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [votes, setVotes] = useState(() => POLL_CHOICES.map((c) => c.votes));
  const [selected, setSelected] = useState<number | null>(null);
  const [voting, setVoting] = useState(false);
  const [myVote, setMyVote] = useState<number | null>(null);

  const total = votes.reduce((a, b) => a + b, 0);
  const max = Math.max(...votes);
  const leader = votes.indexOf(max);
  const voted = myVote !== null;

  // it stays on screen while the page scrolls, so close it once its window has scrolled away
  useEffect(() => {
    if (!open) return;
    const onScroll = () => {
      const box = dialog.current?.getBoundingClientRect();
      const win = dialog.current?.closest(".cw")?.getBoundingClientRect();
      if (box && win && (win.bottom < (box.top + box.bottom) / 2 || win.top > box.bottom)) dialog.current?.hidePopover();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  const vote = () => {
    if (selected === null) return;
    // the rows and this button turn disabled, which would drop focus out of the dialog
    closeButton.current?.focus();
    setVoting(true);
    setTimeout(() => {
      setVotes((v) => v.map((n, i) => (i === selected ? n + 1 : n)));
      setMyVote(selected);
      setVoting(false);
    }, 400);
  };

  return (
    <>
      <div className={`cw-banner${dismissed ? " is-dismissed" : ""}`}>
        <button type="button" className="cw-banner-open" popoverTarget={id}>
          <span className="cw-banner-head">
            <Icon name="poll-darkMode" className="cw-banner-ico" />
            <span className="cw-banner-label">Poll by forsen · 1m ago</span>
            <span>2:14 left</span>
          </span>
          <span className="cw-poll-title">{POLL_TITLE}</span>
          <span className="cw-poll-sum">
            <span className="cw-dim">Leading:</span>{" "}
            <b style={{ color: POLL_CHOICES[leader].color }}>{POLL_CHOICES[leader].title}</b>{" "}
            {percent(max, total)}% ({max} votes)
          </span>
          <span className="cw-poll-bar">
            {POLL_CHOICES.map((c, i) => (
              <i key={c.title} style={{ width: `${(votes[i] * 100) / total}%`, background: c.color }} />
            ))}
          </span>
        </button>
        <button type="button" className="cw-banner-x" aria-label="Dismiss poll" onClick={() => setDismissed(true)}>
          <Icon name="cancel" className="cw-banner-x-ico" />
        </button>
      </div>

      <dialog
        ref={dialog}
        id={id}
        popover="auto"
        className="cw-pd"
        aria-labelledby={`${id}t`}
        style={{ positionAnchor: anchor } as React.CSSProperties}
        onToggle={(e) => {
          setOpen(e.newState === "open");
          if (e.newState === "open") (voted ? closeButton : firstChoice).current?.focus();
        }}
      >
        <div className="cw-pd-head">
          <div className="cw-pd-headtext">
            <h2 id={`${id}t`} className="cw-pd-title">Poll</h2>
            <div className="cw-pd-sub">
              #forsen • <b>active</b>
            </div>
          </div>
          <Icon name="pinDisabled-darkMode" className="cw-pd-pin" />
          <button
            ref={closeButton}
            type="button"
            className="cw-pd-x"
            popoverTarget={id}
            popoverTargetAction="hide"
            aria-label="Close"
          >
            <Icon name="cancel" className="cw-pd-x-ico" />
          </button>
        </div>
        <div className="cw-pd-sep" />

        <div className="cw-pd-body">
          <div className="cw-pd-card cw-pd-q">
            <div className="cw-pd-qtitle">{POLL_TITLE}</div>
            <div className="cw-pd-muted">Ending in 2:14</div>
          </div>

          <div className="cw-pd-card cw-pd-opts">
            {POLL_CHOICES.map((c, i) => {
              const winner = total > 0 && votes[i] === max;
              const mine = myVote === i;
              const outline = selected === i && !voted ? "#fff" : selected !== i && !mine && winner ? "#22c55e" : undefined;
              return (
                <button
                  key={c.title}
                  ref={i === 0 ? firstChoice : undefined}
                  type="button"
                  className="cw-pd-opt"
                  aria-pressed={selected === i}
                  disabled={voted || voting}
                  onClick={() => setSelected(i)}
                  style={{ "--p": votes[i] / total, "--outline": outline } as React.CSSProperties}
                >
                  <i className="cw-pd-fill" />
                  <i
                    className="cw-pd-pill"
                    style={{ background: winner ? "#22c55e" : mine ? "#fff" : undefined }}
                  />
                  <span className="cw-pd-name">{c.title}</span>
                  <span className="cw-pd-count">{votes[i].toLocaleString("en-US")}</span>
                  <span className="cw-pd-votes">VOTES</span>
                  <span className="cw-pd-pct" style={{ color: winner && !mine ? "#22c55e" : undefined }}>
                    {percent(votes[i], total)}%
                  </span>
                </button>
              );
            })}
          </div>

          <div className="cw-pd-card cw-pd-bottom">
            <div className="cw-pd-section">{voted ? "Vote Submitted" : "Cast Vote"}</div>
            <button
              type="button"
              className="cw-pd-primary"
              disabled={selected === null || voted || voting}
              onClick={vote}
            >
              {voting ? "Voting..." : voted ? "Already voted" : "Vote"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

function Chat({
  messages,
  fixed = false,
}: {
  messages: Keyed[];
  fixed?: boolean;
}) {
  return (
    <div className={`cw-chat${fixed ? " is-fixed" : ""}`} aria-hidden>
      <div className="cw-msgs">
        {messages.map((m) => (
          <Message key={m.id} m={m} />
        ))}
      </div>
    </div>
  );
}

const SNIPPETS: Record<Exclude<ChatFeature, "youtube">, { poll?: boolean; tabs?: boolean; messages: ChatMessage[] }> = {
  poll: { poll: true, messages: [TWITCH.rigged, TWITCH.voted] },
  tabs: { tabs: true, messages: [TWITCH.mention, TWITCH.both] },
  // more lines than the fixed box shows, so it starts full
  color: { messages: [TWITCH.skip, TWITCH.ping, TWITCH.voted, TWITCH.both] },
  cmds: { messages: [TWITCH.ping, TWITCH.potat, TWITCH.supi] },
};

const CYCLING_USER = "leafyzito";
// enough to keep the color demo's box full on any screen
const COLOR_DEMO_MAX = 8;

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
    let cycled = CYCLE_START;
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
      };
      if (base.user === CYCLING_USER) {
        message.color = COLOR_CYCLE[cycled % COLOR_CYCLE.length];
        message.badges = [BADGE_CYCLE[cycled % BADGE_CYCLE.length]];
        cycled++;
      }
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
  const colorDemo = useLiveFeed(SNIPPETS.color.messages, COLOR_LIVE, 2200, snippet === "color", COLOR_DEMO_MAX);
  const anchor = `--cw${useId().replace(/\W/g, "")}`;
  const anchorStyle = { anchorName: anchor } as React.CSSProperties;

  const youtubeSplit = (
    <section className="cw-split cw-yt">
      <SplitHeader title="Ludwig (live)" youtube />
      <Chat messages={youtube} />
    </section>
  );

  if (snippet === "youtube") {
    return (
      <div className={`cw cw-snip ${className}`} style={anchorStyle}>
        <div className="cw-splits">{youtubeSplit}</div>
      </div>
    );
  }

  if (snippet) {
    const s = SNIPPETS[snippet];
    return (
      <div className={`cw cw-snip ${className}`} style={anchorStyle}>
        {s.tabs && <Tabs />}
        <div className="cw-splits">
          <section className="cw-split">
            <SplitHeader title="forsen (live)" />
            {s.poll && <Poll anchor={anchor} />}
            {snippet === "color" ? (
              <Chat messages={colorDemo} fixed />
            ) : (
              <Chat messages={keyed(s.messages)} />
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className={`cw ${className}`} style={anchorStyle}>
      <Tabs />
      <div className="cw-splits">
        <section className="cw-split">
          <SplitHeader title="forsen (live)" />
          <Poll anchor={anchor} />
          <Chat messages={twitch} />
          <div className="cw-input" aria-hidden>Send a message...</div>
        </section>
        {youtubeSplit}
      </div>
    </div>
  );
}
