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
      "win-portable": "Download portable",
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
    formatLabel: {
      dmg: "macOS (.dmg)",
      installer: "Windows (installer)",
      appimage: "Linux (AppImage)",
      portable: "Windows (portable)",
    } as const,
    formatShort: {
      dmg: "macOS",
      installer: "Windows",
      appimage: "Linux",
      portable: "Windows portable",
    } as const,
    downloadCircleAria: {
      mac: "Download Leafyrino for macOS, disk image",
      win: "Download Leafyrino for Windows, installer",
      linux: "Download Leafyrino for Linux, AppImage",
      "win-portable": "Download Leafyrino for Windows, portable zip",
    } as const,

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
      "win-portable": "Baixar versão portátil",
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
    formatLabel: {
      dmg: "macOS (.dmg)",
      installer: "Windows (instalador)",
      appimage: "Linux (AppImage)",
      portable: "Windows (portátil)",
    } as const,
    formatShort: {
      dmg: "macOS",
      installer: "Windows",
      appimage: "Linux",
      portable: "Windows portátil",
    } as const,
    downloadCircleAria: {
      mac: "Baixar Leafyrino para macOS, imagem de disco",
      win: "Baixar Leafyrino para Windows, instalador",
      linux: "Baixar Leafyrino para Linux, AppImage",
      "win-portable": "Baixar Leafyrino para Windows, zip portátil",
    } as const,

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
