
export interface PromptExample {
  title: string;
  prompt: string;
}

export interface PromptCategory {
  category: string;
  prompts: PromptExample[];
}

export interface UploadedImage {
  base64: string;
  mimeType: string;
}

export interface GeneratedContent {
  images: string[];
  text: string | null;
}

export type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export interface HistoryItem {
  id: string;
  prompt: string;
  generatedContent: GeneratedContent;
  timestamp: number;
  aspectRatio: AspectRatio;
  isEdit: boolean;
}
