// Public configuration only. No tokens, private keys or account credentials.
window.TERADA_SITE = {
  supportEmail: "terada.support@gmail.com", // e.g. your verified support mailbox
  newsletterUrl: "https://terada1.substack.com/subscribe", // HTTPS link to a hosted, confirmed opt-in signup page
  newsletterProvider: "Substack",
  privacyEffectiveDate: "", // YYYY-MM-DD, after review
  appStoreUrl: "",
  research: { asrPaper: "https://github.com/Beniam-Kumela/amharic-asr-compression/blob/main/Kumela_Beniam_Towards_Efficient_On_Device_Amharic_ASR.pdf", asrCode: "https://github.com/Beniam-Kumela/amharic-asr-compression", asrWeights: "https://huggingface.co/beniam1/amharic-asr-303m" },
  // Real app media. Paths also appear in index.html for no-JS posters; keep in sync.
  demos: {
    live: {image: "assets/demos/terada-live.webp", video: "assets/demos/terada-live.mp4", captions: ""},
    media: {image: "assets/demos/terada-recording.webp", video: "assets/demos/terada-recording.mp4", captions: ""},
    documents: {image: "assets/demos/terada-documents.webp", video: "assets/demos/terada-documents.mp4", captions: ""},
    dictation: {image: "assets/demos/terada-dictation.webp", video: "assets/demos/terada-dictation.mp4", captions: ""}
  },
  // Platform display defaults; public metadata is supplied by release-feed.js.
  // Keep URLs empty; unpublished platforms must not have download links.
  // 'requirements' describes the verified build; empty = still to be confirmed.
  releases: [
    {id:"mac-arm", name:"macOS", detail:"Apple Silicon · M1 and newer", format:"DMG", url:"", version:"", sizeBytes:null, releaseDate:"", requirements:"M1 or newer · macOS 15+", requirementsAm:"M1 ወይም ከዚያ በላይ · macOS 15+", notesUrl:"", sha256:""},
    {id:"mac-intel", name:"macOS", detail:"Intel-based Macs", format:"DMG", url:"", version:"", sizeBytes:null, releaseDate:"", requirements:"Intel x86-64 · macOS 15+ target; compatibility pending", requirementsAm:"Intel x86-64 · macOS 15+ የታቀደ፤ ማረጋገጫ በመጠባበቅ ላይ", notesUrl:"", sha256:""},
    {id:"windows", name:"Windows", detail:"64-bit · x86-64", format:"EXE", url:"", version:"", sizeBytes:null, releaseDate:"", requirements:"Windows 11 · x64 · AVX2 · 16 GB RAM recommended", requirementsAm:"Windows 11 · x64 · AVX2 · 16 GB RAM ይመከራል", notesUrl:"", sha256:""},
    {id:"linux", name:"Linux", detail:"Ubuntu 22.04 (Jammy) and newer · x86-64 target", format:"DEB", url:"", version:"", sizeBytes:null, releaseDate:"", requirements:"Ubuntu 22.04 LTS or newer · AMD64", requirementsAm:"Ubuntu 22.04 LTS ወይም ከዚያ በላይ · AMD64", notesUrl:"", sha256:""}
  ]
};
