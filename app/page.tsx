"use client";

import { useState, useEffect, useCallback, useRef, Fragment } from "react";
import Image from "next/image";
import {
  FaApple,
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
import { translations, type AppLang } from "./lib/translations";
import SuggestionsDialog, {
  type SuggestionsDialogHandle,
} from "./SuggestionsDialog";

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, any>) => void;
    };
  }
}

type Feature = {
  text: {
    en: string;
    pt: string;
  };
  date?: string; // ISO date string, e.g. "2024-01-15"
  tooltip?: Partial<{
    en: string;
    pt: string;
  }>;
  link?: {
    text: string;
    url: string;
  };
};

type FeaturesData = {
  features: Feature[];
};

const iconSizeClasses = {
  default: "h-8 w-8 sm:h-9 sm:w-9",
  compact: "h-5 w-5 sm:h-6 sm:w-6",
} as const;

function DirectDownloadIcon({
  item,
  size = "default",
}: {
  item: DirectDownloadItem;
  size?: keyof typeof iconSizeClasses;
}) {
  const className = `${iconSizeClasses[size]} text-white/90 transition-colors group-hover:text-white`;
  if (item.os === "mac") {
    return <FaApple className={className} aria-hidden />;
  }
  if (item.os === "win") {
    return <FaWindows className={className} aria-hidden />;
  }
  return <FaLinux className={className} aria-hidden />;
}

type DirectDownloadLinkProps = {
  item: DirectDownloadItem;
  size: "equal" | "featured" | "compact";
  currentLang: AppLang;
  isMainOption?: boolean;
  trackEvent: (name: string, data?: Record<string, any>) => void;
};

function DirectDownloadLink({
  item,
  size,
  currentLang,
  isMainOption = false,
  trackEvent,
}: DirectDownloadLinkProps) {
  const t = translations[currentLang];
  const isFeatured = size === "featured";
  const isCompact = size === "compact";

  const trackDirectDownload = () => {
    trackEvent(
      "direct-download",
      isMainOption
        ? { platform: item.platform, main: true }
        : { platform: item.platform }
    );
  };

  if (isFeatured) {
    return (
      <a
        href={directAssetUrl(item.filename)}
        rel="noopener noreferrer"
        aria-label={t.downloadCircleAria[item.platform]}
        onClick={trackDirectDownload}
        className="group inline-flex w-fit max-w-full min-w-0 items-center justify-start gap-3 self-center no-underline rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3 text-left shadow-lg shadow-blue-500/10 ring-1 ring-inset ring-blue-500/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-400/30 hover:bg-white/10 hover:ring-blue-400/20 hover:shadow-xl hover:shadow-blue-500/20 active:translate-y-0 sm:gap-4 sm:px-4 sm:py-3.5"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/20 sm:h-12 sm:w-12"
          aria-hidden
        >
          <DirectDownloadIcon item={item} size="default" />
        </span>
        <span className="max-w-[16rem] text-left text-sm font-semibold leading-snug text-gray-200 transition-colors group-hover:text-white sm:max-w-none sm:text-base">
          {t.formatLabel[item.formatKey]}
        </span>
      </a>
    );
  }

  return (
    <a
      href={directAssetUrl(item.filename)}
      rel="noopener noreferrer"
      aria-label={t.downloadCircleAria[item.platform]}
      onClick={trackDirectDownload}
      className={[
        "group flex no-underline flex-col items-center",
        isCompact ? "w-22 gap-1.5 sm:w-24" : "w-20 gap-2 sm:w-24",
      ].join(" ")}
    >
      <span
        className={[
          "flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 backdrop-blur-sm transition-all duration-300",
          "group-hover:-translate-y-0.5 group-hover:border-blue-400/30 group-hover:bg-white/10",
          "group-hover:shadow-md group-hover:shadow-blue-500/10 active:translate-y-0",
          isCompact
            ? "h-16 w-16 sm:h-18 sm:w-18 border-white/5"
            : "h-20 w-20 sm:h-24 sm:w-24",
        ].join(" ")}
      >
        <DirectDownloadIcon
          item={item}
          size={isCompact ? "compact" : "default"}
        />
      </span>
      <span
        className={[
          "text-balance text-center font-medium text-gray-300 transition-colors group-hover:text-white/90",
          isCompact
            ? "text-xs leading-snug tracking-tight"
            : "text-[0.7rem] leading-tight sm:text-xs",
        ].join(" ")}
      >
        {t.formatLabel[item.formatKey]}
      </span>
    </a>
  );
}

export default function Home() {
  const [currentLang, setCurrentLang] = useState<AppLang>("en");
  const [features, setFeatures] = useState<Feature[]>([]);
  const [lastUpdatedDate, setLastUpdatedDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [clientOsReady, setClientOsReady] = useState(false);
  const [primaryPlatform, setPrimaryPlatform] =
    useState<DownloadPlatform | null>(null);
  const downloadHelpRef = useRef<HTMLDetailsElement | null>(null);
  const suggestionsDialogRef = useRef<SuggestionsDialogHandle>(null);

  const loadFeatures = useCallback(async (_lang: AppLang) => {
    try {
      const response = await fetch("/features.json");
      const data: FeaturesData = await response.json();
      setFeatures(data.features);
      setIsLoading(false);
    } catch (error) {
      console.error("Error loading features:", error);
      setIsLoading(false);
    }
  }, []);

  const fetchLastUpdated = useCallback(async () => {
    try {
      const response = await fetch("/api/last-updated");
      if (!response.ok) {
        throw new Error("Failed to fetch last updated date");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setLastUpdatedDate(new Date(data.date));
    } catch (error) {
      console.error("Error fetching last updated date:", error);
    }
  }, []);

  useEffect(() => {
    loadFeatures(currentLang);
  }, [currentLang, loadFeatures]);

  useEffect(() => {
    fetchLastUpdated();
  }, [fetchLastUpdated]);

  useEffect(() => {
    setPrimaryPlatform(getPreferredDownloadPlatform());
    setClientOsReady(true);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const el = downloadHelpRef.current;
      if (!el?.open) {
        return;
      }
      if (event.target instanceof Node && !el.contains(event.target)) {
        el.open = false;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const el = downloadHelpRef.current;
      if (!el?.open) {
        return;
      }
      if (event.key === "Escape") {
        el.open = false;
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Helper function to track events with retry logic
  const trackEvent = useCallback(
    (eventName: string, eventData?: Record<string, any>) => {
      let attempts = 0;
      const maxAttempts = 10; // Try for up to 1 second

      const attemptTrack = () => {
        if (window.umami && typeof window.umami.track === "function") {
          window.umami.track(eventName, eventData);
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(attemptTrack, 100);
        }
      };
      attemptTrack();
    },
    []
  );

  function renderTextWithOptionalLink(feature: Feature, lang: AppLang) {
    const text = feature.text[lang];
    const link = feature.link;
    if (!link) {
      return text;
    }

    return text.split("{link}").map((part, partIndex, parts) => (
      <Fragment key={partIndex}>
        {part}
        {partIndex < parts.length - 1 && (
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 no-underline font-medium transition-all duration-200 relative after:content-[''] after:absolute after:-bottom-0.5 after:left-0 after:w-0 after:h-0.5 after:rounded-sm after:transition-all after:duration-300 after:bg-linear-to-r after:from-blue-400 after:to-blue-300 hover:text-blue-300 hover:after:w-full"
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
    ));
  }

  function formatLastUpdated(lang: AppLang): string {
    if (!lastUpdatedDate) {
      return "";
    }

    const dateFormatter = new Intl.DateTimeFormat(
      lang === "pt" ? "pt-BR" : "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    );

    const formattedDate = dateFormatter.format(lastUpdatedDate);
    return `${translations[lang].lastUpdated} ${formattedDate}`;
  }

  const primaryItem =
    clientOsReady && primaryPlatform
      ? (DIRECT_DOWNLOADS.find((d) => d.platform === primaryPlatform) ?? null)
      : null;
  const useFeaturedLayout = Boolean(clientOsReady && primaryItem);
  const otherItems = useFeaturedLayout
    ? DIRECT_DOWNLOADS.filter((d) => d.platform !== primaryPlatform)
    : DIRECT_DOWNLOADS;

  return (
    <div className="font-sans bg-linear-to-br from-black to-gray-900 bg-fixed text-gray-300 leading-relaxed min-h-screen flex items-start justify-center px-4 py-4 pb-8 sm:px-5 sm:pt-5 sm:pb-10 relative">
      {/* Background overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-blue-500/5"></div>

      <div className="max-w-3xl w-full text-center relative z-10 animate-fade-in pt-12 sm:pt-14">
        <div className="absolute top-0 left-0 right-0 sm:top-4 sm:left-4 sm:right-4 z-20 flex items-center justify-between gap-3">
          <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden">
            <button
              onClick={() => {
                setCurrentLang("en");
                trackEvent("switch-lang", { lang: "en" });
              }}
              className={`px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer ${
                currentLang === "en"
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "text-gray-300 hover:text-white hover:bg-white/10"
              }`}
            >
              ENG
            </button>
            <button
              onClick={() => {
                setCurrentLang("pt");
                trackEvent("switch-lang", { lang: "pt" });
              }}
              className={`px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer ${
                currentLang === "pt"
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "text-gray-300 hover:text-white hover:bg-white/10"
              }`}
            >
              PT
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              suggestionsDialogRef.current?.open();
            }}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-gray-300 transition-all duration-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {translations[currentLang].suggestionsButton}
          </button>
        </div>

        <SuggestionsDialog
          ref={suggestionsDialogRef}
          currentLang={currentLang}
          onOpen={() => {
            trackEvent("suggestions-open");
          }}
          onCancel={() => {
            trackEvent("suggestions-cancel");
          }}
          onSend={() => {
            trackEvent("suggestions-send");
          }}
        />

        <h1 className="text-5xl sm:text-6xl font-bold mb-4 sm:mb-5 tracking-tight transition-all duration-300 bg-linear-to-r from-emerald-300 via-green-400 to-emerald-300 bg-200 bg-clip-text text-transparent animate-gradient-move hover:drop-shadow-lg pb-1 flex items-center justify-center gap-3 sm:gap-4">
          <Image
            src="/leafyrino-logo.png"
            alt="Leafyrino Logo"
            width={60}
            height={60}
            className="w-12 h-12 sm:w-16 sm:h-16"
          />
          Leafyrino
        </h1>

        <div className="mb-5 sm:mb-6">
          <div className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-2 sm:mb-2.5">
            {translations[currentLang].downloadSectionTitle}
          </div>
          {useFeaturedLayout && primaryItem ? (
            <div className="mx-auto w-full max-w-2xl px-1 sm:px-0">
              <div className="mb-1.5 flex w-full flex-col items-stretch sm:mb-2">
                <DirectDownloadLink
                  item={primaryItem}
                  size="featured"
                  currentLang={currentLang}
                  isMainOption
                  trackEvent={trackEvent}
                />
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-4">
                {otherItems.map((item) => (
                  <DirectDownloadLink
                    key={item.filename}
                    item={item}
                    size="compact"
                    currentLang={currentLang}
                    trackEvent={trackEvent}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-4 sm:gap-x-7 sm:gap-y-5">
              {DIRECT_DOWNLOADS.map((item) => (
                <DirectDownloadLink
                  key={item.filename}
                  item={item}
                  size="equal"
                  currentLang={currentLang}
                  trackEvent={trackEvent}
                />
              ))}
            </div>
          )}

          <div className="mt-4 sm:mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
            <a
              href="https://github.com/leafyzito/leafyrino/releases"
              className="group inline-flex max-w-full items-center justify-center gap-1.5 text-sm sm:text-base font-medium text-gray-300 underline decoration-white/35 decoration-1 underline-offset-[3px] transition-colors duration-200 hover:text-white hover:decoration-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900/80 focus-visible:rounded"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent("all-releases-click");
              }}
            >
              {translations[currentLang].allReleasesLabel}
              <FaUpRightFromSquare
                className="h-3.5 w-3.5 shrink-0 opacity-70 transition-opacity group-hover:opacity-100"
                aria-hidden
              />
            </a>
            <details
              ref={downloadHelpRef}
              className="download-help-details relative inline-block"
            >
              <summary
                aria-label={translations[currentLang].downloadHelpAriaLabel}
                title={translations[currentLang].downloadHelpTitle}
                className="download-help-summary w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/10 bg-white/5 text-white/90 font-bold flex items-center justify-center cursor-pointer select-none transition-all duration-200 hover:bg-white/10 hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60"
                onClick={() => {
                  trackEvent("help-button-click");
                }}
              >
                ?
              </summary>

              <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-72 sm:w-80 rounded-xl border border-white/10 bg-black/80 backdrop-blur-md shadow-xl shadow-black/40 p-4 text-left z-30">
                <div className="text-sm font-semibold text-white/90 mb-2">
                  {translations[currentLang].downloadHelpHeading}
                </div>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-200">
                  {translations[currentLang].downloadHelpSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </details>
          </div>

          <div className="mt-2.5 min-h-4 text-sm text-gray-400 opacity-75">
            {lastUpdatedDate ? formatLastUpdated(currentLang) : "\u00A0"}
          </div>
        </div>

        <div className="text-left max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-4 text-center opacity-95">
            {translations[currentLang].title}
          </h2>
          {isLoading ? (
            <ul className="list-none p-0">
              <li className="text-base sm:text-lg text-gray-300 py-4 px-5 sm:px-6 mb-2.5 bg-white/5 border border-white/5 rounded-lg">
                Loading...
              </li>
            </ul>
          ) : (
            <ul className="list-none p-0">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="group text-base sm:text-lg text-gray-300 py-4 px-5 sm:px-6 mb-2.5 bg-white/5 border border-white/5 rounded-lg transition-all duration-300 backdrop-blur-sm hover:bg-white/10 hover:border-blue-400/20 hover:translate-x-1 hover:shadow-lg last:mb-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div>
                        {renderTextWithOptionalLink(feature, currentLang)}
                      </div>
                      {feature.tooltip?.[currentLang] && (
                        <div className="mt-1 text-xs text-gray-400 leading-tight">
                          {feature.tooltip[currentLang]}
                        </div>
                      )}
                    </div>
                    {feature.date && (
                      <span className="shrink-0 text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        {new Intl.DateTimeFormat(
                          currentLang === "pt" ? "pt-BR" : "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        ).format(new Date(feature.date))}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
