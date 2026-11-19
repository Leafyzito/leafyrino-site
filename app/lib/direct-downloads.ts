export const DIRECT_DOWNLOAD_BASE =
  "https://github.com/Leafyzito/leafyrino/releases/download/nightly-build/";

export type DownloadOs = "mac" | "win" | "linux";

export type DownloadVariantKey =
  | "dmg"
  | "installer"
  | "portable"
  | "installer-arm64"
  | "portable-arm64"
  | "appimage"
  | "flatpak"
  | "deb-2204"
  | "deb-2404"
  | "deb-2604";

export type DirectDownloadItem = {
  filename: string;
  // analytics id, the first four predate variants so keep them as is
  platform: string;
  os: DownloadOs;
  variant: DownloadVariantKey;
  experimental?: boolean;
};

export type DownloadGroup = {
  os: DownloadOs;
  // first item is the featured one
  items: DirectDownloadItem[];
};

export const DOWNLOAD_GROUPS: DownloadGroup[] = [
  {
    os: "win",
    items: [
      {
        filename: "Leafyrino.Nightly.Installer.exe",
        platform: "win",
        os: "win",
        variant: "installer",
      },
      {
        filename: "Leafyrino.Nightly.Portable.zip",
        platform: "win-portable",
        os: "win",
        variant: "portable",
      },
      {
        filename: "Experimental-ARM64-Leafyrino.Nightly.Installer.exe",
        platform: "win-arm64",
        os: "win",
        variant: "installer-arm64",
        experimental: true,
      },
      {
        filename: "Experimental-ARM64-Leafyrino.Nightly.Portable.zip",
        platform: "win-portable-arm64",
        os: "win",
        variant: "portable-arm64",
        experimental: true,
      },
    ],
  },
  {
    os: "mac",
    items: [
      {
        filename: "Chatterino-macOS-13.0-universal.dmg",
        platform: "mac",
        os: "mac",
        variant: "dmg",
      },
    ],
  },
  {
    os: "linux",
    items: [
      {
        filename: "Leafyrino-x86_64.AppImage",
        platform: "linux",
        os: "linux",
        variant: "appimage",
      },
      {
        filename: "leafyrino.flatpak",
        platform: "linux-flatpak",
        os: "linux",
        variant: "flatpak",
      },
      {
        filename: "Chatterino-ubuntu-26.04-x86_64.deb",
        platform: "linux-deb-26.04",
        os: "linux",
        variant: "deb-2604",
      },
      {
        filename: "Chatterino-ubuntu-24.04-x86_64.deb",
        platform: "linux-deb-24.04",
        os: "linux",
        variant: "deb-2404",
      },
      {
        filename: "Chatterino-ubuntu-22.04-x86_64.deb",
        platform: "linux-deb-22.04",
        os: "linux",
        variant: "deb-2204",
      },
    ],
  },
];

export function directAssetUrl(filename: string): string {
  return new URL(filename, DIRECT_DOWNLOAD_BASE).href;
}
