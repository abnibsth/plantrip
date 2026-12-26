import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { LISENSI } from "@/features/jelajah/tempat";
import { SAMPUL } from "@/features/trip/bagian";

import { KREDIT_FOTO } from "./foto";

const publik = (src: string) => join(process.cwd(), "public", src);

describe("KREDIT_FOTO", () => {
  it.each(KREDIT_FOTO)("$foto exists and names a known licence", (f) => {
    expect(existsSync(publik(f.foto))).toBe(true);
    expect(f.oleh).toBeTruthy();
    expect(LISENSI).toHaveProperty([f.lisensi]);
  });

  // A cover may be a second copy of a hero photo, so compare the files.
  it.each(SAMPUL)("the cover $src is a credited photo", ({ src }) => {
    const isi = readFileSync(publik(src));
    expect(KREDIT_FOTO.some((f) => readFileSync(publik(f.foto)).equals(isi))).toBe(true);
  });

  it("leaves no photo in public/foto without a line in docs/CREDITS.md", () => {
    const kredit = readFileSync(join(process.cwd(), "../docs/CREDITS.md"), "utf8");
    const polos = readdirSync(publik("/foto")).filter((n) => n.endsWith(".jpg") && !kredit.includes(`\`${n}\``));
    expect(polos).toEqual([]);
  });
});
