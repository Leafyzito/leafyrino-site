// Content of the recreated Leafyrino window. `{Name}` in a message is an emote
// from /public/chat/e-Name.(png|webp). Badges are /public/chat/b-<badge>.png,
// YouTube badges /public/chat/youtube-<badge>-36.webp.

export type ChatFeature = "youtube" | "poll" | "tabs" | "color" | "cmds";

export type ChatMessage = {
  time: string;
  user: string;
  color?: string;
  badges?: string[];
  ytBadge?: "owner" | "moderator" | "verified";
  text?: string;
  kind?: "follow" | "blocked";
  highlight?: boolean;
};

export const EMOTE_EXT: Record<string, "png" | "webp"> = {
  LUL: "png",
  Kappa: "png",
  KKona: "png",
  monkaS: "png",
  FeelsGoodMan: "png",
  FeelsDankMan: "webp",
  forsenPls: "webp",
  peepoHappy: "webp",
  Clap: "webp",
};

export const TWITCH = {
  skip: { time: "2:29", badges: ["sub"], user: "okayeg_enjoyer_2011", color: "#ff7f50", text: "did he really just skip that {LUL}" },
  ping: { time: "2:30", badges: ["prime"], user: "leafyzito", color: "#FF0000", text: "$ping" },
  potat: { time: "2:30", user: "PotatBotat", color: "#c8a165", text: "Pong! Uptime 41d 3h · 1,204 channels · 38ms" },
  follow: { time: "2:30", user: "maria_fernanda_albuquerque_santos", color: "#e9198b", kind: "follow" },
  rigged: { time: "2:31", badges: ["vip", "sub"], user: "xX_LongUsernameEnergy_Xx", color: "#d18bff", text: "the poll is rigged and everyone knows it {FeelsDankMan} {FeelsDankMan}" },
  voted: { time: "2:31", badges: ["banana"], user: "leafyzito", color: "#1E90FF", text: "voted yes already {FeelsGoodMan}" },
  blocked: { time: "2:31", user: "", kind: "blocked" },
  supi: { time: "2:32", user: "Supibot", color: "#5f9ea0", text: "@leafyzito, your last line in #forsen was 3h, 12m ago." },
  fossa: { time: "2:32", badges: ["mod", "partner"], user: "Fossabot", color: "#00ad03", text: "@nymn_enjoyer_from_portugal no links in chat please" },
  mention: { time: "2:32", badges: ["sub"], user: "nymn_enjoyer_from_portugal", color: "#ffb347", text: "@leafyzito are you watching the youtube one too? {monkaS}", highlight: true },
  both: { time: "2:32", badges: ["cake"], user: "leafyzito", color: "#DAA520", text: "yeah, both in one tab {peepoHappy} {forsenPls}" },
} satisfies Record<string, ChatMessage>;

export const YOUTUBE: ChatMessage[] = [
  { time: "2:27", user: "Lucas M", text: "is this the same stream as on twitch?" },
  { time: "2:27", user: "Jess", color: "#2aa640", text: "yes it's simulcast" },
  { time: "2:28", user: "TheRealKevin", text: "audio is a bit behind for me" },
  { time: "2:28", user: "bruno_gameplays", text: "salve do brasil" },
  { time: "2:29", user: "Clara Duarte", text: "that jump was insane" },
  { time: "2:29", user: "Henrique Alves", color: "#2aa640", text: "W stream" },
  { time: "2:30", user: "Maria Fernanda de Albuquerque", text: "hello from youtube" },
  { time: "2:30", user: "Pedro Henrique", color: "#2aa640", text: "twitch chat is so much faster lol" },
  { time: "2:31", ytBadge: "owner", user: "Ludwig", color: "#ffd500", text: "next stream tomorrow 10am PT" },
  { time: "2:31", user: "someone_from_youtube", text: "how do people read both chats at once" },
  { time: "2:31", ytBadge: "moderator", user: "Nightbot", color: "#5e84f1", text: "Please keep chat in English, thanks!" },
  { time: "2:32", ytBadge: "verified", user: "Ludwig Clips", text: "clip of that is going up tonight" },
  { time: "2:32", user: "Gabriel Souza", text: "he lost the bet again" },
  { time: "2:32", user: "Anna K.", color: "#2aa640", text: "first time catching it live!!" },
];

// Cycled into the hero window, one at a time
export const TWITCH_LIVE: Omit<ChatMessage, "time">[] = [
  { badges: ["sub"], user: "forsenFan_92", color: "#1e90ff", text: "{forsenPls} {forsenPls} {forsenPls}" },
  { user: "chatter_from_ohio", color: "#9acd32", text: "he is actually doing it {KKona}" },
  { badges: ["vip"], user: "xX_LongUsernameEnergy_Xx", color: "#d18bff", text: "told you {Kappa}" },
  { user: "bajs_enjoyer", color: "#ff69b4", text: "{Clap} {Clap} {Clap}" },
  { badges: ["sub"], user: "okayeg_enjoyer_2011", color: "#ff7f50", text: "no way {LUL}" },
  { user: "lurker_3000", color: "#daa520", text: "first time chatting, love the stream" },
  { badges: ["mod", "partner"], user: "Fossabot", color: "#00ad03", text: "Poll ends in 2 minutes, go vote!" },
  { user: "silent_bob_2007", color: "#8a2be2", text: "{FeelsDankMan} what did I miss" },
  { badges: ["prime"], user: "leafyzito", color: "#e9198b", text: "this is the run {peepoHappy}" },
  { badges: ["sub"], user: "nymn_enjoyer_from_portugal", color: "#ffb347", text: "{monkaS} the boss fight" },
];

export const YOUTUBE_LIVE: Omit<ChatMessage, "time">[] = [
  { user: "Rafael Lima", text: "boa noite chat" },
  { user: "Jess", color: "#2aa640", text: "LET'S GOOO" },
  { ytBadge: "moderator", user: "Nightbot", color: "#5e84f1", text: "Follow on Twitch for the full chat experience" },
  { user: "Mark T.", text: "this run is clean" },
  { user: "Clara Duarte", text: "omg" },
];

// Random mode over Leafyrino's default colors (chatColorCycleColors in
// src/singletons/Settings.hpp, hex from util/Twitch.cpp), fixed here so every visit
// looks the same. In order the default list is sorted by hue, so neighbours look alike.
export const COLOR_CYCLE = [
  "#FF0000", "#1E90FF", "#DAA520", "#8A2BE2", "#00FF7F", "#FF69B4", "#FF4500", "#5F9EA0",
];
// Global Twitch badges, cycled along with the color. A different count than the colors,
// so the pairs keep changing.
export const BADGE_CYCLE = ["prime", "banana", "cake", "heart", "dino"];
// The static leafyzito messages above use the first three of each, so live ones start at 3.
export const CYCLE_START = 3;

export const COLOR_LIVE: Omit<ChatMessage, "time">[] = [
  { user: "leafyzito", text: "ok one more" },
  { user: "chatter_from_ohio", color: "#9acd32", text: "your color and badge keep changing lol" },
  { user: "leafyzito", text: "yep, every message" },
  { user: "leafyzito", text: "random order, too {peepoHappy}" },
];
