export function getYoutubeVideoId(input: string): string | null {
  const value = input.trim();
  if (!value) {
    return null;
  }

  // Accept direct IDs.
  if (/^[\w-]{11}$/.test(value)) {
    return value;
  }

  try {
    const url = new URL(value);
    const host = url.hostname.replace("www.", "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") {
        const id = url.searchParams.get("v");
        return id && /^[\w-]{11}$/.test(id) ? id : null;
      }
      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.split("/")[2];
        return id && /^[\w-]{11}$/.test(id) ? id : null;
      }
    }
    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    }
    return null;
  } catch {
    return null;
  }
}

let loader: Promise<void> | null = null;

export function loadYoutubeApi(): Promise<void> {
  if ((window as typeof window & { YT?: unknown }).YT) {
    return Promise.resolve();
  }
  if (loader) {
    return loader;
  }

  loader = new Promise<void>((resolve) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.body.appendChild(script);

    (window as typeof window & { onYouTubeIframeAPIReady?: () => void }).onYouTubeIframeAPIReady =
      () => resolve();
  });

  return loader;
}
