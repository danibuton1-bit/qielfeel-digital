import { describe, expect, it } from "vitest";
import { isValidPin, normalizeAnswer, youtubeId } from "@/lib/gift-utils";
import { paginateMessage } from "@/lib/book-pages";
import { TEMPLATES, visibleTemplates } from "@/lib/templates";

describe("aturan kado", () => {
  it("jawaban kunci tidak peduli huruf besar dan spasi", () => {
    expect(normalizeAnswer("  Kucing   Oren ")).toBe(normalizeAnswer("kucing oren"));
  });
  it("PIN harus 4–6 angka", () => {
    expect(isValidPin("1234")).toBe(true);
    expect(isValidPin("123456")).toBe(true);
    expect(isValidPin("123")).toBe(false);
    expect(isValidPin("12a4")).toBe(false);
    expect(isValidPin("1234567")).toBe(false);
  });
  it("hanya link YouTube yang diterima sebagai lagu", () => {
    expect(youtubeId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3")).toBe("dQw4w9WgXcQ");
    expect(youtubeId("https://example.com/lagu.mp3")).toBeNull();
  });
  it("ada 9 template dan yang disembunyikan admin tidak tampil", () => {
    expect(TEMPLATES).toHaveLength(9);
    const visible = visibleTemplates(["kue-harapan"]);
    expect(visible).toHaveLength(8);
    expect(visible.some((t) => t.id === "kue-harapan")).toBe(false);
  });
  it("pesan dibagi ke halaman buku tanpa ada kata yang hilang", () => {
    const message = `Hai kamu,\n\n${"kata ".repeat(200).trim()}\n\nSampai jumpa.`;
    const pages = paginateMessage(message, 280);
    expect(pages.length).toBeGreaterThan(1);
    expect(pages.every((p) => p.length <= 280)).toBe(true);
    expect(pages.join(" ").split(/\s+/)).toEqual(message.split(/\s+/));
    expect(paginateMessage("Pendek saja.")).toEqual(["Pendek saja."]);
  });
});
