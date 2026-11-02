"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  Fragment,
} from "react";
import Image from "next/image";
import {
  FaApple,
  FaArrowRight,
  FaGithub,
  FaLinux,
  FaUpRightFromSquare,
  FaWindows,
} from "react-icons/fa6";
import {
  DIRECT_DOWNLOADS,
  directAssetUrl,
  type DirectDownloadItem,
  type DownloadPlatform,
} from "./lib/direct-downloads";
import { getPreferredDownloadPlatform } from "./lib/detect-preferred-platform";
import { renderFeatureIcon, type Feature } from "./lib/features";
import { trackEvent } from "./lib/track";
import { translations, type AppLang } from "./lib/translations";
import SuggestionsDialog, {
  type SuggestionsDialogHandle,
} from "./SuggestionsDialog";

const GITHUB_URL = "https://github.com/leafyzito/leafyrino";
const RELEASES_URL = `${GITHUB_URL}/releases`;
const LANG_STORAGE_KEY = "leafyrino-lang";
const NEW_FEATURE_DAYS = 60;
const PAGE_LOADED_AT = Date.now();

// Browser-only values: the server snapshot is used for SSR and hydration,
// then React re-renders with the client snapshot
const noopSubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function usePreferredPlatform() {
  return useSyncExternalStore<DownloadPlatform | null | undefined>(
    noopSubscribe,
    getPreferredDownloadPlatform,
    () => undefined
  );
}

function useDetectedLang(): AppLang {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      try {
        const stored = localStorage.getItem(LANG_STORAGE_KEY);
        if (stored === "en" || stored === "pt") {
          return stored;
        }
      } catch {}
      return navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
    },
    () => "en"
  );
}

function localeFor(lang: AppLang) {
  return lang === "pt" ? "pt-BR" : "en-US";
}

function formatDate(date: Date | string, lang: AppLang) {
  return new Intl.DateTimeFormat(localeFor(lang), {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof date === "string" ? new Date(date) : date);
}

function OsIcon({
  item,
  className,
}: {
  item: DirectDownloadItem;
  className: string;
}) {
  if (item.os === "mac") {
    return <FaApple className={className} aria-hidden />;
  }
  if (item.os === "win") {
    return <FaWindows className={className} aria-hidden />;
  }
  return <FaLinux className={className} aria-hidden />;
}

function LangSwitch({
  lang,
  onChange,
}: {
  lang: AppLang;
  onChange: (lang: AppLang) => void;
}) {
  return (
    <div
      role="group"
      aria-label={translations[lang].langSwitchLabel}
      className="flex rounded-lg border border-white/10 p-0.5 text-xs font-semibold"
    >
      {(["en", "pt"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={lang === option}
          onClick={() => onChange(option)}
          className={`cursor-pointer rounded-md px-2.5 py-1 uppercase transition-colors ${
            lang === option
              ? "bg-white/10 text-white"
              : "text-white/45 hover:text-white/80"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const HELP_PANEL_WIDTH = 288;
const HELP_PANEL_GAP = 12;

// Opens to the right of the "?" when there's room, otherwise centered under
// the download block (the nearest relative ancestor)
function DownloadHelp({ lang }: { lang: AppLang }) {
  const t = translations[lang];
  const ref = useRef<HTMLDetailsElement>(null);
  const [placement, setPlacement] = useState<"right" | "below">("below");

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const el = ref.current;
      if (
        el?.open &&
        event.target instanceof Node &&
        !el.contains(event.target)
      ) {
        el.open = false;
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && ref.current?.open) {
        ref.current.open = false;
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSummaryClick = (event: React.MouseEvent<HTMLElement>) => {
    trackEvent("help-button-click");
    // Runs before the details element toggles, so the panel never flashes in the wrong spot
    const rect = event.currentTarget.getBoundingClientRect();
    const fitsRight =
      rect.right + HELP_PANEL_GAP + HELP_PANEL_WIDTH + 16 <= window.innerWidth;
    setPlacement(fitsRight ? "right" : "below");
  };

  return (
    <details
      ref={ref}
      className={`group/help inline-block ${placement === "right" ? "relative" : ""}`}
    >
      <summary
        aria-label={t.downloadHelpAriaLabel}
        title={t.downloadHelpTitle}
        onClick={handleSummaryClick}
        className="flex h-5 w-5 cursor-pointer list-none items-center justify-center rounded-full border border-white/15 text-[11px] font-semibold text-white/55 transition-colors select-none group-open/help:border-leaf-400/50 group-open/help:text-leaf-300 hover:border-white/30 hover:text-white [&::-webkit-details-marker]:hidden"
      >
        ?
      </summary>
      <div
        className={`absolute z-30 rounded-xl border border-white/10 bg-panel p-4 text-left shadow-2xl shadow-black/60 ${
          placement === "right"
            ? "top-1/2 left-full -translate-y-1/2"
            : "top-full left-1/2 mt-3 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2"
        }`}
        style={
          placement === "right"
            ? { width: HELP_PANEL_WIDTH, marginLeft: HELP_PANEL_GAP }
            : undefined
        }
      >
        {placement === "right" && (
          <span
            className="absolute top-1/2 -left-[5px] h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-b border-l border-white/10 bg-panel"
            aria-hidden
          />
        )}
        <p className="mb-2 text-sm font-semibold text-white">
          {t.downloadHelpHeading}
        </p>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm text-white/70 marker:text-white/35">
          {t.downloadHelpSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </details>
  );
}

function DownloadSection({ lang }: { lang: AppLang }) {
  const t = translations[lang];
  // undefined = not detected yet, null = mobile
  const platform = usePreferredPlatform();
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    fetch("/api/last-updated")
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (data?.date) {
          setLastUpdated(new Date(data.date));
        }
      })
      .catch((error) => {
        console.error("Error fetching last updated date:", error);
      });
  }, []);

  const trackDownload = (item: DirectDownloadItem, main = false) => {
    trackEvent(
      "direct-download",
      main
        ? { platform: item.platform, main: true }
        : { platform: item.platform }
    );
  };

  const meta = (
    <p
      className={`mt-5 flex min-h-4 items-center justify-center gap-2 text-xs text-white/40 transition-opacity ${
        lastUpdated ? "opacity-100" : "opacity-0"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-leaf-400" />
      {t.lastUpdated} {lastUpdated && formatDate(lastUpdated, lang)}
    </p>
  );

  const allReleasesLink = (
    <span className="inline-flex items-center gap-2">
      <a
        href={RELEASES_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("all-releases-click")}
        className="inline-flex items-center gap-1 text-white/55 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60"
      >
        {t.allReleasesLabel}
        <FaUpRightFromSquare className="h-2.5 w-2.5" aria-hidden />
      </a>
      <DownloadHelp lang={lang} />
    </span>
  );

  if (platform === null) {
    return (
      <div className="relative mx-auto mt-10 max-w-md">
        <p className="mb-3 text-sm text-white/55">{t.desktopOnly}</p>
        <div className="grid grid-cols-2 gap-2 text-left">
          {DIRECT_DOWNLOADS.map((item) => (
            <a
              key={item.filename}
              href={directAssetUrl(item.filename)}
              aria-label={t.downloadCircleAria[item.platform]}
              onClick={() => trackDownload(item)}
              className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm text-white/80 transition-colors hover:bg-white/[0.06]"
            >
              <OsIcon item={item} className="h-4 w-4 shrink-0 text-white/60" />
              {t.formatLabel[item.formatKey]}
            </a>
          ))}
        </div>
        <div className="mt-3 text-sm">{allReleasesLink}</div>
        {meta}
      </div>
    );
  }

  const primary =
    DIRECT_DOWNLOADS.find((d) => d.platform === (platform ?? "win")) ??
    DIRECT_DOWNLOADS[0];
  const others = DIRECT_DOWNLOADS.filter((d) => d !== primary);

  return (
    <div
      className={`relative mt-10 transition-opacity duration-300 ${
        platform === undefined ? "opacity-0" : "opacity-100"
      }`}
    >
      <a
        href={directAssetUrl(primary.filename)}
        aria-label={t.downloadCircleAria[primary.platform]}
        onClick={() => trackDownload(primary, true)}
        className="group inline-flex items-center gap-3 rounded-xl bg-leaf-400 py-3.5 pr-5 pl-4 text-base font-semibold text-leaf-950 shadow-[0_10px_40px_-10px] shadow-leaf-400/60 transition-all hover:-translate-y-px hover:bg-leaf-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf-300"
      >
        <OsIcon item={primary} className="h-5 w-5" />
        {t.downloadFor[primary.platform]}
        <FaArrowRight
          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </a>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-sm text-white/40">
        <span>{t.alsoAvailableFor}</span>
        {others.map((item) => (
          <a
            key={item.filename}
            href={directAssetUrl(item.filename)}
            aria-label={t.downloadCircleAria[item.platform]}
            onClick={() => trackDownload(item)}
            className="inline-flex items-center gap-1.5 text-white/65 transition-colors hover:text-white"
          >
            <OsIcon item={item} className="h-3.5 w-3.5" />
            {t.formatShort[item.formatKey]}
          </a>
        ))}
        <span className="text-white/15">|</span>
        {allReleasesLink}
      </div>

      {meta}
    </div>
  );
}

function FeatureText({ feature, lang }: { feature: Feature; lang: AppLang }) {
  const text = feature.text[lang];
  const link = feature.link;
  if (!link) {
    return <>{text}</>;
  }

  return (
    <>
      {text.split("{link}").map((part, partIndex, parts) => (
        <Fragment key={partIndex}>
          {part}
          {partIndex < parts.length - 1 && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-leaf-300 underline decoration-leaf-300/30 underline-offset-4 transition-colors hover:decoration-leaf-300"
              onClick={() => {
                const linkText = link.text.toLowerCase();
                const linkUrl = link.url.toLowerCase();
                if (linkText.includes("homies") || linkUrl.includes("homies")) {
                  trackEvent("homies-link-click");
                } else if (
                  linkText.includes("folhinhabot") ||
                  linkUrl.includes("folhinhabot")
                ) {
                  trackEvent("folhinhabot-link-click");
                }
              }}
            >
              {link.text}
            </a>
          )}
        </Fragment>
      ))}
    </>
  );
}

function FeatureCard({
  feature,
  lang,
  isNew,
}: {
  feature: Feature;
  lang: AppLang;
  isNew: boolean;
}) {
  const t = translations[lang];
  const tooltip = feature.tooltip?.[lang];

  return (
    <li className="flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-leaf-400/25 hover:bg-white/[0.035]">
      <div className="mb-4 flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-leaf-400/10 text-leaf-300 ring-1 ring-leaf-400/20 ring-inset">
          {renderFeatureIcon(feature, "h-[18px] w-[18px]")}
        </span>
        {isNew && (
          <span className="rounded-full bg-leaf-400/15 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-leaf-300 uppercase">
            {t.newBadge}
          </span>
        )}
      </div>
      <p className="text-[15px] leading-snug font-medium text-white/90">
        <FeatureText feature={feature} lang={lang} />
      </p>
      {tooltip && (
        <p className="mt-2 text-[13px] leading-snug text-white/45">{tooltip}</p>
      )}
      {feature.date && (
        <time
          dateTime={feature.date}
          className="mt-auto pt-4 text-xs text-white/30"
        >
          {formatDate(feature.date, lang)}
        </time>
      )}
    </li>
  );
}

export default function Home({ features }: { features: Feature[] }) {
  const detectedLang = useDetectedLang();
  const [chosenLang, setChosenLang] = useState<AppLang | null>(null);
  const lang = chosenLang ?? detectedLang;
  const isClient = useIsClient();
  const suggestionsDialogRef = useRef<SuggestionsDialogHandle>(null);
  const t = translations[lang];

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  const changeLang = (next: AppLang) => {
    setChosenLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {}
    trackEvent("switch-lang", { lang: next });
  };

  const openSuggestions = () => suggestionsDialogRef.current?.open();

  // Client only, so the server render doesn't bake in its own build date
  const isNew = (feature: Feature) =>
    isClient &&
    !!feature.date &&
    PAGE_LOADED_AT - new Date(feature.date).getTime() <
      NEW_FEATURE_DAYS * 86_400_000;

  const latest = features[0];

  return (
    <div className="min-h-screen font-sans text-white/70 antialiased">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/75 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <Image
              src="/leafyrino-logo.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7"
              priority
            />
            <span className="font-semibold tracking-tight text-white">
              Leafyrino
            </span>
          </a>
          <nav className="flex items-center gap-2 sm:gap-3">
            <LangSwitch lang={lang} onChange={changeLang} />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              onClick={() => trackEvent("github-click")}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/5 hover:text-white"
            >
              <FaGithub className="h-[18px] w-[18px]" aria-hidden />
            </a>
            <button
              type="button"
              onClick={openSuggestions}
              className="hidden cursor-pointer rounded-lg border border-white/10 px-3 py-1.5 text-sm font-medium text-white/75 transition-colors hover:bg-white/5 hover:text-white sm:block"
            >
              {t.navSuggestions}
            </button>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_65%_at_50%_0%,rgba(95,145,96,0.2),transparent_70%)]"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)] bg-[size:24px_24px]"
            aria-hidden
          />

          <div className="relative mx-auto max-w-4xl px-4 pt-16 pb-14 text-center sm:px-6 sm:pt-24 sm:pb-16 lg:pt-28">
            <div className="animate-fade-in">
              {latest && (
                <a
                  href="#features"
                  className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pr-3 pl-1 text-sm text-white/70 transition-colors hover:border-white/20 hover:text-white"
                >
                  <span className="shrink-0 rounded-full bg-leaf-400/15 px-2 py-0.5 text-xs font-semibold text-leaf-300">
                    {t.newPill}
                  </span>
                  <span className="truncate">{latest.text[lang]}</span>
                  <FaArrowRight
                    className="h-3 w-3 shrink-0 opacity-50"
                    aria-hidden
                  />
                </a>
              )}

              <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-white sm:text-6xl lg:text-7xl">
                {t.heroTitleLead}{" "}
                <span className="block text-leaf-300">{t.heroTitleAccent}</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-balance text-white/55 sm:text-lg">
                {t.heroSubtitle}
              </p>

              <DownloadSection lang={lang} />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <p className="mb-2 text-sm font-medium text-leaf-400">
              {t.featuresEyebrow}
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {t.title}
            </h2>
            <p className="mt-3 text-white/50">{t.featuresSubtitle}</p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <FeatureCard
                key={index}
                feature={feature}
                lang={lang}
                isNew={isNew(feature)}
              />
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-6xl gap-3 px-4 pb-24 sm:px-6 md:grid-cols-2">
          <div className="flex flex-col items-start rounded-2xl border border-white/[0.07] bg-[linear-gradient(135deg,rgba(95,145,96,0.14),rgba(255,255,255,0.02)_60%)] p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t.ctaTitle}
            </h2>
            <p className="mt-1 mb-6 text-white/50">{t.ctaBody}</p>
            <button
              type="button"
              onClick={openSuggestions}
              className="mt-auto cursor-pointer rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-white/85"
            >
              {t.ctaButton}
            </button>
          </div>

          <div className="flex flex-col items-start rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-white">
              {t.bugTitle}
            </h2>
            <p className="mt-1 mb-6 text-white/50">{t.bugBody}</p>
            <a
              href={`${GITHUB_URL}/issues/new/choose`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("issue-click")}
              className="mt-auto inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5"
            >
              <FaGithub className="h-4 w-4" aria-hidden />
              {t.bugButton}
              <FaUpRightFromSquare
                className="h-2.5 w-2.5 opacity-60"
                aria-hidden
              />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-white/40 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            {t.footerBasedOn}{" "}
            <a
              href="https://github.com/Chatterino/chatterino2"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white"
            >
              Chatterino
            </a>
          </p>
          <p className="flex items-center gap-4">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-white/60 hover:text-white"
            >
              <FaGithub className="h-3.5 w-3.5" aria-hidden />
              GitHub
            </a>
            <span>
              {t.footerMadeBy}{" "}
              <a
                href="https://github.com/Leafyzito"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/60 hover:text-white"
              >
                leafyzito
              </a>
            </span>
          </p>
        </div>
      </footer>

      <SuggestionsDialog
        ref={suggestionsDialogRef}
        currentLang={lang}
        onOpen={() => trackEvent("suggestions-open")}
        onCancel={() => trackEvent("suggestions-cancel")}
        onSend={() => trackEvent("suggestions-send")}
      />
    </div>
  );
}
