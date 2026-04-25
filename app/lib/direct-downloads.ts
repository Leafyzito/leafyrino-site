export const DIRECT_DOWNLOAD_BASE =
  "https://github.com/Leafyzito/leafyrino/releases/download/nightly-build/";

export type DownloadPlatform = "mac" | "win" | "linux" | "win-portable";

export type DownloadOs = "mac" | "win" | "linux";

export type DownloadFormatKey = "dmg" | "installer" | "appimage" | "portable";

export type DirectDownloadItem = {
  filename: string;
  platform: DownloadPlatform;
  os: DownloadOs;
  formatKey: DownloadFormatKey;
};

export const DIRECT_DOWNLOADS: DirectDownloadItem[] = [
  {
    filename: "Chatterino-macOS-13.0-universal.dmg",
    platform: "mac",
    os: "mac",
    formatKey: "dmg",
  },
  {
    filename: "Chatterino7.Nightly.Installer.exe",
    platform: "win",
    os: "win",
    formatKey: "installer",
  },
  {
    filename: "Chatterino-x86_64.AppImage",
    platform: "linux",
    os: "linux",
    formatKey: "appimage",
  },
  {
    filename: "Chatterino7.Nightly.Portable.zip",
    platform: "win-portable",
    os: "win",
    formatKey: "portable",
  },
];

export function directAssetUrl(filename: string): string {
  return new URL(filename, DIRECT_DOWNLOAD_BASE).href;
}
