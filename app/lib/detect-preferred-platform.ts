import type { DownloadPlatform } from "./direct-downloads";

/**
 * Best-effort OS → platform for featured download (Windows → installer .exe).
 * Mobile → null (show all options equally). Any other failure to classify → "win".
 */
export function getPreferredDownloadPlatform(): DownloadPlatform | null {
  if (typeof navigator === "undefined") {
    return "win";
  }
  const ua = navigator.userAgent;
  if (!ua) {
    return "win";
  }

  if (
    /Android|iPhone|iPad|iPod|webOS|IEMobile|Opera Mini|BlackBerry|Mobile/i.test(ua) ||
    (navigator as Navigator & { userAgentData?: { mobile?: boolean } }).userAgentData?.mobile
  ) {
    return null;
  }

  if (/Windows|Win32|Win64|WOW64/i.test(ua)) {
    return "win";
  }

  if (/Mac OS X|MacIntel|Macintosh/.test(ua)) {
    // iPadOS 13+ can report as Mac; treat as unknown → default Windows.
    if (navigator.maxTouchPoints > 2) {
      return "win";
    }
    return "mac";
  }

  if (/Linux|X11|BSD/i.test(ua) && !/CrOS|Android/.test(ua)) {
    return "linux";
  }

  return "win";
}
