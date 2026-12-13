export type SubdomainKey = "hub" | "excel" | "word" | "data";

export type SubdomainStatus = "ATIVO" | "EM_BREVE";

export type PlaygroundType =
  | "spreadsheet"
  | "document-sim"
  | "ds-visualizer"
  | "sql-sandbox";

export type SubdomainAccentToken = "neutral" | "emerald" | "royal" | "indigo";

export type AudienceProfile = "iniciante-basico" | "tecnico-ti";

export interface SubdomainCategory {
  id: string;
  label: string;
  description: string;
}

export interface SubdomainPreviewTopic {
  title: string;
  summary: string;
  tag?: string;
}

export interface PublicSubdomainConfig {
  key: SubdomainKey;
  status: SubdomainStatus;
  brandName: string;
  tagline: string;
  description: string;
  accentToken: SubdomainAccentToken;
  audienceProfile: AudienceProfile;
  supportedPlaygrounds: PlaygroundType[];
  categories: SubdomainCategory[];
  previewTopics?: SubdomainPreviewTopic[];
}

export interface SubdomainConfig extends PublicSubdomainConfig {
  helperSystemPrompt: string;
}
