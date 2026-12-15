import { describe, expect, it } from "vitest";
import { isValidPin, normalizeAnswer, youtubeId } from "@/lib/gift-utils";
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
  it("ada 8 template dan yang disembunyikan admin tidak tampil", () => {
    expect(TEMPLATES).toHaveLength(8);
    const visible = visibleTemplates(["kue-harapan"]);
    expect(visible).toHaveLength(7);
    expect(visible.some((t) => t.id === "kue-harapan")).toBe(false);
  });
});
