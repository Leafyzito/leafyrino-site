export type AppLang = "en" | "pt";

export const translations = {
  en: {
    navSuggestions: "Suggestions",
    langSwitchLabel: "Language",

    heroTitleLead: "Chatterino,",
    heroTitleAccent: "with a little extra.",
    heroSubtitle:
      "A Chatterino fork that brings together my favorite features from other forks, plus a few of my own.",
    newPill: "New",

    downloadFor: {
      mac: "Download for macOS",
      win: "Download for Windows",
      linux: "Download for Linux",
    } as const,
    alsoAvailableFor: "Also for",
    allReleasesLabel: "All releases",
    downloadHelpAriaLabel: "How to download from GitHub",
    downloadHelpTitle: "How to download",
    downloadHelpHeading: "How to download from GitHub",
    downloadHelpSteps: [
      'Scroll down and click "Assets" to expand the downloads list.',
      "Pick the file that matches your operating system.",
    ],
    lastUpdated: "Updated",
    desktopOnly:
      "Leafyrino is a desktop app. Open this page on your computer, or grab a build here:",
    osName: {
      mac: "macOS",
      win: "Windows",
      linux: "Linux",
    } as const,
    formatLabel: {
      dmg: "Disk image (.dmg)",
      installer: "Installer",
      portable: "Portable (.zip)",
      "installer-arm64": "ARM64 installer",
      "portable-arm64": "ARM64 portable (.zip)",
      appimage: "AppImage",
      flatpak: "Flatpak",
      "deb-2604": ".deb (Ubuntu 26.04)",
      "deb-2404": ".deb (Ubuntu 24.04)",
      "deb-2204": ".deb (Ubuntu 22.04)",
    } as const,
    downloadAria: {
      dmg: "Download Leafyrino for macOS, disk image",
      installer: "Download Leafyrino for Windows, installer",
      portable: "Download Leafyrino for Windows, portable zip",
      "installer-arm64": "Download Leafyrino for Windows on ARM64, installer",
      "portable-arm64": "Download Leafyrino for Windows on ARM64, portable zip",
      appimage: "Download Leafyrino for Linux, AppImage",
      flatpak: "Download Leafyrino for Linux, Flatpak",
      "deb-2604": "Download Leafyrino for Ubuntu 26.04, deb package",
      "deb-2404": "Download Leafyrino for Ubuntu 24.04, deb package",
      "deb-2204": "Download Leafyrino for Ubuntu 22.04, deb package",
    } as const,
    moreOptionsAria: {
      mac: "More macOS downloads",
      win: "More Windows downloads",
      linux: "More Linux downloads",
    } as const,
    experimentalTag: "experimental",

    featuresEyebrow: "What's different",
    title: "Unique features",
    featuresSubtitle: "Everything Chatterino does, plus all of this.",
    newBadge: "New",

    ctaTitle: "Got an idea for Leafyrino?",
    ctaBody: "Suggestions go straight to the developer.",
    ctaButton: "Send a suggestion",
    bugTitle: "Found a bug?",
    bugBody: "Please open an issue on GitHub so it can be tracked and fixed.",
    bugButton: "Open an issue",

    lurkrEyebrow: "Also by me",
    lurkrTitle: "Lurkr: your Twitch watch history.",
    lurkrBody:
      "A browser extension counts the minutes you watch; the site turns them into stats for you and your friends.",
    lurkrButton: "Try Lurkr",

    footerBasedOn: "Based on",
    footerMadeBy: "Made by",

    suggestionsDialogTitle: "Send a suggestion",
    suggestionsTitleLabel: "Title (optional)",
    suggestionsTitlePlaceholder: "Short summary of your idea",
    suggestionsBodyLabel: "Message",
    suggestionsBodyPlaceholder: "Describe your suggestion in detail...",
    suggestionsSend: "Send",
    suggestionsCancel: "Cancel",
    suggestionsSuccess: "Thanks! Your suggestion was sent.",
    suggestionsError: "Something went wrong. Please try again.",
    suggestionsBodyRequired: "Please enter a message before sending.",
  },
  pt: {
    navSuggestions: "Sugestões",
    langSwitchLabel: "Idioma",

    heroTitleLead: "Chatterino,",
    heroTitleAccent: "com um algo a mais.",
    heroSubtitle:
      "Um fork do Chatterino que junta minhas features favoritas de outros forks, e mais algumas minhas.",
    newPill: "Novo",

    downloadFor: {
      mac: "Baixar para macOS",
      win: "Baixar para Windows",
      linux: "Baixar para Linux",
    } as const,
    alsoAvailableFor: "Também para",
    allReleasesLabel: "Todas as versões",
    downloadHelpAriaLabel: "Como baixar pelo GitHub",
    downloadHelpTitle: "Como baixar",
    downloadHelpHeading: "Como baixar pelo GitHub",
    downloadHelpSteps: [
      'Role para baixo e clique em "Assets" para mostrar a lista de downloads.',
      "Escolha o arquivo que corresponde ao seu sistema operacional.",
    ],
    lastUpdated: "Atualizado em",
    desktopOnly:
      "Leafyrino é um app para computador. Abra esta página no seu PC, ou baixe uma build aqui:",
    osName: {
      mac: "macOS",
      win: "Windows",
      linux: "Linux",
    } as const,
    formatLabel: {
      dmg: "Imagem de disco (.dmg)",
      installer: "Instalador",
      portable: "Portátil (.zip)",
      "installer-arm64": "Instalador ARM64",
      "portable-arm64": "Portátil ARM64 (.zip)",
      appimage: "AppImage",
      flatpak: "Flatpak",
      "deb-2604": ".deb (Ubuntu 26.04)",
      "deb-2404": ".deb (Ubuntu 24.04)",
      "deb-2204": ".deb (Ubuntu 22.04)",
    } as const,
    downloadAria: {
      dmg: "Baixar Leafyrino para macOS, imagem de disco",
      installer: "Baixar Leafyrino para Windows, instalador",
      portable: "Baixar Leafyrino para Windows, zip portátil",
      "installer-arm64": "Baixar Leafyrino para Windows em ARM64, instalador",
      "portable-arm64": "Baixar Leafyrino para Windows em ARM64, zip portátil",
      appimage: "Baixar Leafyrino para Linux, AppImage",
      flatpak: "Baixar Leafyrino para Linux, Flatpak",
      "deb-2604": "Baixar Leafyrino para Ubuntu 26.04, pacote deb",
      "deb-2404": "Baixar Leafyrino para Ubuntu 24.04, pacote deb",
      "deb-2204": "Baixar Leafyrino para Ubuntu 22.04, pacote deb",
    } as const,
    moreOptionsAria: {
      mac: "Mais downloads para macOS",
      win: "Mais downloads para Windows",
      linux: "Mais downloads para Linux",
    } as const,
    experimentalTag: "experimental",

    featuresEyebrow: "O que muda",
    title: "Features únicas",
    featuresSubtitle: "Tudo que o Chatterino faz, e mais tudo isso.",
    newBadge: "Novo",

    ctaTitle: "Tem uma ideia para o Leafyrino?",
    ctaBody: "As sugestões vão direto para o desenvolvedor.",
    ctaButton: "Enviar sugestão",
    bugTitle: "Encontrou um bug?",
    bugBody:
      "Abra uma issue no GitHub para que ele possa ser acompanhado e corrigido.",
    bugButton: "Abrir uma issue",

    lurkrEyebrow: "Também feito por mim",
    lurkrTitle: "Lurkr: seu histórico de Twitch.",
    lurkrBody:
      "Uma extensão de navegador conta os minutos que você assiste; o site transforma isso em estatísticas para você e seus amigos.",
    lurkrButton: "Experimentar o Lurkr",

    footerBasedOn: "Baseado no",
    footerMadeBy: "Feito por",

    suggestionsDialogTitle: "Enviar uma sugestão",
    suggestionsTitleLabel: "Título (opcional)",
    suggestionsTitlePlaceholder: "Resumo curto da sua ideia",
    suggestionsBodyLabel: "Mensagem",
    suggestionsBodyPlaceholder: "Descreva sua sugestão em detalhes...",
    suggestionsSend: "Enviar",
    suggestionsCancel: "Cancelar",
    suggestionsSuccess: "Obrigado! Sua sugestão foi enviada.",
    suggestionsError: "Algo deu errado. Tente novamente.",
    suggestionsBodyRequired: "Digite uma mensagem antes de enviar.",
  },
} as const;
