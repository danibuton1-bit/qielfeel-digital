import type { GiftContent, LockType } from "./gift-types";
import type { GiftTemplate } from "./templates";

export type GiftFormValues = GiftContent & { lockType: LockType; lockQuestion: string; lockAnswer: string };

export function sampleGift(t: GiftTemplate): GiftContent {
  return {
    templateId: t.id,
    theme: t.theme,
    senderName: "Raka",
    recipientName: "Nadia",
    title: t.sample.title,
    message: t.sample.message,
    closingMessage: t.sample.closing,
    photos: [],
    songUrl: "",
    intro: "template",
  };
}

export function emptyForm(t: GiftTemplate): GiftFormValues {
  return {
    ...sampleGift(t),
    senderName: "",
    recipientName: "",
    lockType: "none",
    lockQuestion: "",
    lockAnswer: "",
  };
}

const KEY = "qf-kado-saya";
export type SavedGift = { slug: string; token: string; recipient: string; createdAt: string };

export function loadSavedGifts(): SavedGift[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? (raw as SavedGift[]) : [];
  } catch {
    return [];
  }
}

export function rememberGift(g: SavedGift) {
  try {
    localStorage.setItem(KEY, JSON.stringify([g, ...loadSavedGifts()].slice(0, 30)));
  } catch {
    /* penyimpanan browser penuh atau diblokir: link kelola tetap ditampilkan di layar */
  }
}
