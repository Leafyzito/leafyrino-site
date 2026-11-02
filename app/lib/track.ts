declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, unknown>) => void;
    };
  }
}

// Track an umami event, retrying until the script has loaded (up to 1s)
export function trackEvent(
  eventName: string,
  eventData?: Record<string, unknown>
) {
  let attempts = 0;
  const maxAttempts = 10;

  const attemptTrack = () => {
    if (window.umami && typeof window.umami.track === "function") {
      window.umami.track(eventName, eventData);
    } else if (attempts < maxAttempts) {
      attempts++;
      setTimeout(attemptTrack, 100);
    }
  };
  attemptTrack();
}
