"use client";

import { useState, useEffect, useCallback, useRef, Fragment } from "react";
import Image from "next/image";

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

const translations = {
  en: {
    title: "Unique Features",
    lastUpdated: "Last updated:",
    downloadHelpAriaLabel: "How to download from GitHub",
    downloadHelpTitle: "How to download",
    downloadHelpHeading: "How to download from GitHub",
    downloadHelpSteps: [
      "Open the download link (GitHub Releases).",
      'Scroll down and click "Assets" to expand the downloads.',
      "Pick the file that matches your operating system and download it.",
    ],
  },
  pt: {
    title: "Features Únicas",
    lastUpdated: "Última atualização:",
    downloadHelpAriaLabel: "Como baixar pelo GitHub",
    downloadHelpTitle: "Como baixar",
    downloadHelpHeading: "Como baixar pelo GitHub",
    downloadHelpSteps: [
      "Abra o link de download (GitHub Releases).",
      'Role para baixo e clique em "Assets" para mostrar os downloads.',
      "Baixe o arquivo correspondente ao seu sistema.",
    ],
  },
};

export default function Home() {
  const [currentLang, setCurrentLang] = useState<"en" | "pt">("en");
  const [features, setFeatures] = useState<Feature[]>([]);
  const [lastUpdatedDate, setLastUpdatedDate] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const downloadHelpRef = useRef<HTMLDetailsElement | null>(null);

  const loadFeatures = useCallback(async (_lang: "en" | "pt") => {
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
  const trackEvent = useCallback((eventName: string, eventData?: Record<string, any>) => {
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
  }, []);

  function renderTextWithOptionalLink(feature: Feature, lang: "en" | "pt") {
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

  function formatLastUpdated(lang: "en" | "pt"): string {
    if (!lastUpdatedDate) {
      return "";
    }

    const dateFormatter = new Intl.DateTimeFormat(
      lang === "pt" ? "pt-BR" : "en-US",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      },
    );

    const formattedDate = dateFormatter.format(lastUpdatedDate);
    return `${translations[lang].lastUpdated} ${formattedDate}`;
  }

  return (
    <div className="font-sans bg-linear-to-br from-black to-gray-900 bg-fixed text-gray-300 leading-relaxed min-h-screen flex items-center justify-center p-5 relative">
      {/* Background overlay */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-blue-500/5"></div>

      <div className="max-w-3xl w-full text-center relative z-10 animate-fade-in">
        {/* Language Toggle Button */}
        <div className="absolute top-0 right-0 sm:top-4 sm:right-4 z-20">
          <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden">
            <button
              onClick={() => {
                setCurrentLang("en");
                trackEvent("switch-lang", { lang: "en" });
              }}
              className={`px-4 py-2 text-sm font-semibold transition-all duration-300 cursor-pointer ${
                currentLang === "en"
                  ? "bg-blue-600 text-white hover:bg-blue-700"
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
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "text-gray-300 hover:text-white hover:bg-white/10"
              }`}
            >
              PT
            </button>
          </div>
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold mb-8 tracking-tight transition-all duration-300 bg-linear-to-r from-emerald-300 via-green-400 to-emerald-300 bg-200 bg-clip-text text-transparent animate-gradient-move hover:drop-shadow-lg pb-2 flex items-center justify-center gap-4">
          <Image
            src="/leafyrino-logo.png"
            alt="Leafyrino Logo"
            width={60}
            height={60}
            className="w-12 h-12 sm:w-16 sm:h-16"
          />
          Leafyrino
        </h1>

        <div className="mb-12">
          <div className="flex items-center justify-center gap-3">
            <a
              href="https://github.com/leafyzito/leafyrino/releases"
              className="group inline-block text-lg sm:text-xl px-8 sm:px-10 py-3.5 sm:py-4 font-semibold text-white no-underline rounded-xl transition-all duration-300 relative overflow-hidden bg-linear-to-br from-blue-600 to-blue-700 shadow-lg shadow-blue-500/30 border border-white/5 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/40 hover:border-white/10 active:translate-y-0 before:content-[''] before:absolute before:inset-0 before:bg-linear-to-r before:from-transparent before:via-white/20 before:to-transparent before:-left-full before:transition-[left] before:duration-500 before:ease-in-out group-hover:before:left-full"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent("download-button-click");
              }}
            >
              Download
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
          <div className="mt-4 text-sm text-gray-400 opacity-75 min-h-5">
            {lastUpdatedDate ? formatLastUpdated(currentLang) : "\u00A0"}
          </div>
        </div>

        <div className="text-left max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold text-white mb-6 text-center opacity-95">
            {translations[currentLang].title}
          </h2>
          {isLoading ? (
            <ul className="list-none p-0">
              <li className="text-base sm:text-lg text-gray-300 py-5 px-6 mb-3 bg-white/5 border border-white/5 rounded-lg">
                Loading...
              </li>
            </ul>
          ) : (
            <ul className="list-none p-0">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="group text-base sm:text-lg text-gray-300 py-5 px-6 mb-3 bg-white/5 border border-white/5 rounded-lg transition-all duration-300 backdrop-blur-sm hover:bg-white/10 hover:border-blue-400/20 hover:translate-x-1 hover:shadow-lg last:mb-0"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div>{renderTextWithOptionalLink(feature, currentLang)}</div>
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
