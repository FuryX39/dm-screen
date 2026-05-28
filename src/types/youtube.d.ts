declare namespace YT {
  interface OnStateChangeEvent {
    data: number;
  }

  interface PlayerOptions {
    width?: number | string;
    height?: number | string;
    videoId?: string;
    playerVars?: Record<string, string | number>;
    events?: {
      onReady?: () => void;
      onStateChange?: (event: OnStateChangeEvent) => void;
    };
  }

  interface Player {
    loadVideoById(videoId: string): void;
    playVideo(): void;
    pauseVideo(): void;
    setVolume(value: number): void;
    destroy(): void;
  }

  const PlayerState: {
    ENDED: number;
  };

  const Player: {
    new (elementId: string, options: PlayerOptions): Player;
  };
}

interface Window {
  YT?: typeof YT;
  onYouTubeIframeAPIReady?: () => void;
}
