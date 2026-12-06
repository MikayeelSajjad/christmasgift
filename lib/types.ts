export interface StockingWish {
  id: string;
  text: string;
}

export interface VipOverride {
  id: string;
  matchName: string;
  customImageUrl: string;
  customNote: string;
  customLetterBody: string;
}

export interface GeneralConfig {
  siteTitle: string;
  defaultSender: string;
  allowedSenders: string[];
  primaryColor: string;
  accentColor: string;
  crimsonColor: string;
  bgMusicUrl: string;
  showMusicToggle: boolean;
  snowIntensity: number;
}

export interface VisitorReply {
  id: number;
  visitorName: string;
  senderName: string;
  message: string;
  createdAt: string;
}

export interface VisitorWish {
  id: number;
  visitorName: string;
  senderName: string;
  wishText: string;
  createdAt: string;
}

export interface CheckInConfig {
  heading: string;
  subtitle: string;
  buttonText: string;
}

export interface NiceListConfig {
  heading: string;
  badgeTitle: string;
  scoreText: string;
  note: string;
}

export interface OrnamentsConfig {
  heading: string;
  words: [string, string, string, string];
}

export interface FrostWindowConfig {
  heading: string;
  hint: string;
  revealImageUrl: string;
  caption: string;
}

export interface StockingConfig {
  heading: string;
  wishes: StockingWish[];
}

export type LanguageMode = "ur" | "en";

export interface LetterCopy {
  heading: string;
  greeting: string;
  body: string;
  signature: string;
}

export interface LetterConfig {
  heading: string;
  tapHint: string;
  greeting: string;
  body: string;
  signature: string;
  typingSpeed: number;
  ur: LetterCopy;
  en: LetterCopy;
}

export interface FinaleCopy {
  title: string;
  message: string;
}

export interface FinaleConfig {
  heading: string;
  tapHint: string;
  title: string;
  message: string;
  mediaUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  ur: FinaleCopy;
  en: FinaleCopy;
}

export interface ChristmasConfig {
  general: GeneralConfig;
  checkIn: CheckInConfig;
  niceList: NiceListConfig;
  ornaments: OrnamentsConfig;
  frostWindow: FrostWindowConfig;
  stocking: StockingConfig;
  letter: LetterConfig;
  finale: FinaleConfig;
  vipOverrides: VipOverride[];
}
