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
  FaChevronDown,
  FaGithub,
  FaLinux,
  FaUpRightFromSquare,
  FaWindows,
} from "react-icons/fa6";
import {
  DOWNLOAD_GROUPS,
  directAssetUrl,
  type DirectDownloadItem,
  type DownloadGroup,
  type DownloadOs,
} from "./lib/direct-downloads";
import { getPreferredDownloadOs } from "./lib/detect-preferred-platform";
import { renderFeatureIcon, type Feature } from "./lib/features";
import ChatWindow from "./ChatWindow";
import { trackEvent } from "./lib/track";
import { translations, type AppLang } from "./lib/translations";
import SuggestionsDialog, {
  type SuggestionsDialogHandle,
} from "./SuggestionsDialog";

const GITHUB_URL = "https://github.com/leafyzito/leafyrino";
const RELEASES_URL = `${GITHUB_URL}/releases`;
const LURKR_URL = "https://lurkr.leafyzito.dev/?utm_source=leafyrino";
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

function usePreferredOs() {
  return useSyncExternalStore<DownloadOs | null | undefined>(
    noopSubscribe,
    getPreferredDownloadOs,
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

  // A date-only ISO string parses as UTC midnight, which is the previous day west of UTC
function formatDate(date: Date | string, lang: AppLang) {
  return new Intl.DateTimeFormat(localeFor(lang), {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(typeof date === "string" ? new Date(`${date}T00:00`) : date);
}

function OsIcon({ os, className }: { os: DownloadOs; className: string }) {
  if (os === "mac") {
    return <FaApple className={className} aria-hidden />;
  }
  if (os === "win") {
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

// Closes an open <details> on outside click or Escape
function useDismissableDetails(
  ref: React.RefObject<HTMLDetailsElement | null>
) {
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
  }, [ref]);
}

const HELP_PANEL_WIDTH = 288;
const HELP_PANEL_GAP = 12;

// Opens to the right of the "?" when there's room, otherwise centered under
// the download block (the nearest relative ancestor)
function DownloadHelp({ lang }: { lang: AppLang }) {
  const t = translations[lang];
  const ref = useRef<HTMLDetailsElement>(null);
  const [placement, setPlacement] = useState<"right" | "below">("below");
  useDismissableDetails(ref);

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

function DownloadMenu({
  group,
  lang,
  align,
  summaryClassName,
  onDownload,
  children,
}: {
  group: DownloadGroup;
  lang: AppLang;
  align: "left" | "right";
  summaryClassName: string;
  onDownload: (item: DirectDownloadItem) => void;
  children: React.ReactNode;
}) {
  const t = translations[lang];
  const ref = useRef<HTMLDetailsElement>(null);
  useDismissableDetails(ref);

  return (
    <details ref={ref} className="group/menu relative">
      <summary
        aria-label={t.moreOptionsAria[group.os]}
        onClick={() => {
          if (!ref.current?.open) {
            trackEvent("download-menu-open", { os: group.os });
          }
        }}
        className={`cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden ${summaryClassName}`}
      >
        {children}
      </summary>
      <ul
        className={`absolute top-full z-30 mt-2 w-64 rounded-xl border border-white/10 bg-panel p-1.5 text-left shadow-2xl shadow-black/60 ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        {group.items.map((item) => (
          <li key={item.filename}>
            <a
              href={directAssetUrl(item.filename)}
              aria-label={t.downloadAria[item.variant]}
              onClick={() => {
                onDownload(item);
                if (ref.current) {
                  ref.current.open = false;
                }
              }}
              className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t.formatLabel[item.variant]}
              {item.experimental && (
                <span className="text-[11px] text-white/35">
                  {t.experimentalTag}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function DownloadSection({ lang }: { lang: AppLang }) {
  const t = translations[lang];
  // undefined = not detected yet, null = mobile
  const os = usePreferredOs();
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
      className={`mt-4 flex min-h-4 items-center gap-2 text-xs text-white/40 transition-opacity ${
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

  if (os === null) {
    return (
      <div className="relative mt-8 max-w-md">
        <p className="mb-3 text-sm text-white/55">{t.desktopOnly}</p>
        <div className="space-y-2 text-left">
          {DOWNLOAD_GROUPS.map((group) => (
            <div
              key={group.os}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-3"
            >
              <p className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <OsIcon os={group.os} className="h-4 w-4 text-white/60" />
                {t.osName[group.os]}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <a
                    key={item.filename}
                    href={directAssetUrl(item.filename)}
                    aria-label={t.downloadAria[item.variant]}
                    onClick={() => trackDownload(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-2.5 py-1.5 text-xs text-white/70 transition-colors hover:bg-white/[0.1] hover:text-white"
                  >
                    {t.formatLabel[item.variant]}
                    {item.experimental && (
                      <span className="text-white/35">
                        {t.experimentalTag}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-sm">{allReleasesLink}</div>
        {meta}
      </div>
    );
  }

  const primaryGroup =
    DOWNLOAD_GROUPS.find((g) => g.os === (os ?? "win")) ?? DOWNLOAD_GROUPS[0];
  const primary = primaryGroup.items[0];
  const hasPrimaryMenu = primaryGroup.items.length > 1;
  const otherGroups = DOWNLOAD_GROUPS.filter((g) => g !== primaryGroup);

  return (
    <div
      className={`relative mt-8 transition-opacity duration-300 ${
        os === undefined ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="inline-flex rounded-xl">
        <a
          href={directAssetUrl(primary.filename)}
          aria-label={t.downloadAria[primary.variant]}
          onClick={() => trackDownload(primary, true)}
          className={`group inline-flex items-center gap-3 bg-white py-3.5 pr-5 pl-4 text-base font-semibold text-ink transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf-300 ${
            hasPrimaryMenu ? "rounded-l-xl" : "rounded-xl"
          }`}
        >
          <OsIcon os={primary.os} className="h-5 w-5" />
          {t.downloadFor[primary.os]}
          <FaArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
        {hasPrimaryMenu && (
          <DownloadMenu
            group={primaryGroup}
            lang={lang}
            align="right"
            onDownload={trackDownload}
            summaryClassName="flex h-full items-center rounded-r-xl border-l border-ink/15 bg-white px-3.5 text-ink transition-colors group-open/menu:bg-white/85 hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leaf-300"
          >
            <FaChevronDown
              className="h-3.5 w-3.5 transition-transform group-open/menu:rotate-180"
              aria-hidden
            />
          </DownloadMenu>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-white/40">
        <span>{t.alsoAvailableFor}</span>
        {otherGroups.map((group) => {
          const label = (
            <>
              <OsIcon os={group.os} className="h-3.5 w-3.5" />
              {t.osName[group.os]}
            </>
          );
          if (group.items.length > 1) {
            return (
              <DownloadMenu
                key={group.os}
                group={group}
                lang={lang}
                align="left"
                onDownload={trackDownload}
                summaryClassName="inline-flex items-center gap-1.5 text-white/65 transition-colors group-open/menu:text-white hover:text-white"
              >
                {label}
                <FaChevronDown
                  className="h-2.5 w-2.5 transition-transform group-open/menu:rotate-180"
                  aria-hidden
                />
              </DownloadMenu>
            );
          }
          const item = group.items[0];
          return (
            <a
              key={group.os}
              href={directAssetUrl(item.filename)}
              aria-label={t.downloadAria[item.variant]}
              onClick={() => trackDownload(item)}
              className="inline-flex items-center gap-1.5 text-white/65 transition-colors hover:text-white"
            >
              {label}
            </a>
          );
        })}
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

function FeatureRow({
  feature,
  lang,
  isNew,
}: {
  feature: Feature;
  lang: AppLang;
  isNew: boolean;
}) {
  const tooltip = feature.tooltip?.[lang];

  return (
    <li className="flex gap-3 border-t border-white/[0.07] py-3">
      <span className="flex h-6 w-4 shrink-0 items-center justify-center text-white/40">
        {renderFeatureIcon(feature, "h-3.5 w-3.5")}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] leading-6 font-medium text-white/90">
          <FeatureText feature={feature} lang={lang} />
        </p>
        {tooltip && (
          <p className="mt-0.5 text-[13px] leading-snug text-white/45">
            {tooltip}
          </p>
        )}
      </div>
      {feature.date && (
        <time
          dateTime={feature.date}
          className={`shrink-0 font-mono text-xs leading-6 ${
            isNew ? "text-leaf-300" : "text-white/35"
          }`}
        >
          {formatDate(feature.date, lang)}
        </time>
      )}
    </li>
  );
}

function PromoBanner({ lang }: { lang: AppLang }) {
  const t = translations[lang];

  return (
    <aside
      aria-label={t.lurkrEyebrow}
      className="border-b border-[#3987e5]/30 bg-[color-mix(in_srgb,#3987e5_14%,var(--color-ink))] text-sm"
    >
      <div className="mx-auto flex min-h-11 max-w-[82.5rem] items-center gap-2.5 px-4 py-2 sm:px-6">
        <Image
          src="/lurkr-logo.svg"
          alt=""
          width={28}
          height={28}
          className="h-7 w-7 shrink-0 rounded-md"
        />
        <p className="min-w-0 flex-1 truncate text-white/60">
          <b className="font-semibold text-white">{t.lurkrTitle}</b>{" "}
          <span className="max-md:hidden">{t.lurkrBody}</span>
        </p>
        <a
          href={LURKR_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("lurkr-click")}
          className="group inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#8dbcf3] transition-colors hover:text-white"
        >
          {t.lurkrButton}
          <FaArrowRight
            className="h-3 w-3 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </a>
      </div>
    </aside>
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

  return (
    <div className="min-h-screen font-sans text-white/70 antialiased">
      <PromoBanner lang={lang} />
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink/75 backdrop-blur-md">
        <div className="mx-auto max-w-[82.5rem] px-4 sm:px-6 flex h-14 items-center justify-between">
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
          <nav className="flex items-center gap-2 max-sm:-mr-[7px] sm:gap-3">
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
        <section className="mx-auto max-w-[82.5rem] px-4 sm:px-6 grid items-center gap-12 py-16 lg:grid-cols-[5fr_7fr] lg:py-20">
          <div>
            <h1 className="text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-white sm:text-6xl">
              {t.heroTitleLead}{" "}
              <span className="text-leaf-300">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-4 max-w-[40ch] text-lg leading-relaxed text-white/55">
              {t.heroSubtitle}
            </p>
            <DownloadSection lang={lang} />
          </div>
          <ChatWindow live className="[--cw-height:440px] lg:[--cw-height:520px]" />
        </section>

        <section id="features" className="mx-auto max-w-[82.5rem] px-4 sm:px-6 scroll-mt-20 pt-16 pb-8">
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {t.keyFeaturesTitle}
          </h2>
          <p className="mt-2 text-white/55">{t.featuresSubtitle}</p>

          {t.keyFeatures.map((k, i) => (
            <div
              key={k.snippet}
              className="grid items-center gap-6 border-b border-white/[0.07] py-12 md:grid-cols-[5fr_6fr] md:gap-16 md:py-16"
            >
              <div className={i % 2 ? "md:order-2" : ""}>
                <h3 className="mb-3 text-2xl font-semibold tracking-tight text-white">
                  {k.title}
                </h3>
                <p className="max-w-[42ch] leading-relaxed">{k.body}</p>
                <p className="mt-4 font-mono text-[13px] text-white/40">
                  {t.since} {formatDate(k.date, lang)}
                </p>
              </div>
              <ChatWindow snippet={k.snippet} />
            </div>
          ))}
        </section>

        <section className="mx-auto max-w-[82.5rem] px-4 sm:px-6 py-16">
          <h2 className="mb-5 text-2xl font-semibold tracking-tight text-white">
            {t.everythingElseTitle}
          </h2>
          <ul className="grid gap-x-12 md:grid-cols-2">
            {features.map((feature, index) => (
              <FeatureRow
                key={index}
                feature={feature}
                lang={lang}
                isNew={isNew(feature)}
              />
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[82.5rem] px-4 sm:px-6 grid gap-4 pb-24 md:grid-cols-2">
          <div className="flex flex-col items-start rounded-2xl border border-white/[0.07] bg-panel p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              {t.ctaTitle}
            </h2>
            <p className="mt-1 mb-6">{t.ctaBody}</p>
            <button
              type="button"
              onClick={openSuggestions}
              className="mt-auto cursor-pointer rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5"
            >
              {t.ctaButton}
            </button>
          </div>

          <div className="flex flex-col items-start rounded-2xl border border-white/[0.07] bg-panel p-6 sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight text-white">
              {t.bugTitle}
            </h2>
            <p className="mt-1 mb-6">{t.bugBody}</p>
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
        <div className="mx-auto max-w-[82.5rem] px-4 sm:px-6 flex items-center justify-between gap-4 py-6 text-sm text-white/40">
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
            <span className="mx-2 text-white/20">·</span>
            {t.footerMadeBy}{" "}
            <a
              href="https://github.com/Leafyzito"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/60 hover:text-white"
            >
              Leafyzito
            </a>
          </p>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="-mr-[7px] flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/55 transition-colors hover:bg-white/5 hover:text-white"
          >
            <FaGithub className="h-[18px] w-[18px]" aria-hidden />
          </a>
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
