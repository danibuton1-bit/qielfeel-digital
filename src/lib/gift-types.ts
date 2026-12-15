import type { ThemeId } from "./templates";

export type IntroId = "template" | "kupu" | "none";
export type LockType = "none" | "pin" | "question";

export type GiftPhoto = { path: string; url: string; caption: string };

export type GiftContent = {
  templateId: string;
  theme: ThemeId;
  senderName: string;
  recipientName: string;
  title: string;
  message: string;
  closingMessage: string;
  photos: GiftPhoto[];
  songUrl: string;
  intro: IntroId;
};

export type GiftReply = { id: string; name: string; message: string; createdAt: string };
