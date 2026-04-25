export type AppLang = "en" | "pt";

export const translations = {
  en: {
    title: "Unique Features",
    lastUpdated: "Last updated:",
    downloadSectionTitle: "Download",
    allReleasesLabel: "All builds and more formats",
    downloadHelpAriaLabel: "How to download from GitHub",
    downloadHelpTitle: "How to download",
    downloadHelpHeading: "How to download from GitHub",
    downloadHelpSteps: [
      'Scroll down and click "Assets" to expand the downloads.',
      "Pick the file that matches your operating system and download it.",
    ],
    formatLabel: {
      dmg: "macOS (.dmg)",
      installer: "Windows (installer)",
      appimage: "Linux (AppImage)",
      portable: "Windows (portable)",
    } as const,
    downloadCircleAria: {
      mac: "Download Leafyrino for macOS, disk image",
      win: "Download Leafyrino for Windows, installer",
      linux: "Download Leafyrino for Linux, AppImage",
      "win-portable": "Download Leafyrino for Windows, portable zip",
    } as const,
  },
  pt: {
    title: "Features Únicas",
    lastUpdated: "Última atualização:",
    downloadSectionTitle: "Baixar",
    allReleasesLabel: "Todas as versões e outros formatos",
    downloadHelpAriaLabel: "Como baixar pelo GitHub",
    downloadHelpTitle: "Como baixar",
    downloadHelpHeading: "Como baixar pelo GitHub",
    downloadHelpSteps: [
      'Role para baixo e clique em "Assets" para mostrar os downloads.',
      "Escolha o arquivo que corresponde ao seu sistema operacional e baixe.",
    ],
    formatLabel: {
      dmg: "macOS (.dmg)",
      installer: "Windows (installer)",
      appimage: "Linux (AppImage)",
      portable: "Windows (portable)",
    } as const,
    downloadCircleAria: {
      mac: "Baixar Leafyrino para macOS, imagem de disco",
      win: "Baixar Leafyrino para Windows, installer",
      linux: "Baixar Leafyrino para Linux, AppImage",
      "win-portable": "Baixar Leafyrino para Windows, portable zip",
    } as const,
  },
} as const;
