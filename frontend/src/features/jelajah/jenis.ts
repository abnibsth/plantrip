import { Droplets, MountainSnow, Sailboat, Trees, Waves, type LucideIcon } from "lucide-react";

export type Jenis = "laut" | "danau" | "hijau" | "curug" | "gunung";

export const JENIS: Record<Jenis, { nama: string; Ikon: LucideIcon }> = {
  laut: { nama: "Laut", Ikon: Sailboat },
  curug: { nama: "Air terjun", Ikon: Droplets },
  gunung: { nama: "Gunung", Ikon: MountainSnow },
  hijau: { nama: "Hutan & kebun", Ikon: Trees },
  danau: { nama: "Danau", Ikon: Waves },
};
