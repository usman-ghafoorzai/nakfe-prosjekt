import type { LocalizedContent } from "@/types/locale";

export const socialPreviewImage = {
  src: "/images/kvinner-for-endring-social.jpg",
  width: 1200,
  height: 630,
} as const;

export const socialPreviewAlt = {
  no: "Forsiden til Kvinner for Endring: Styrker kvinner gjennom utdanning, inkludering og likestilling.",
  en: "Kvinner for Endring homepage with the Norwegian message: Empowering women through education, inclusion and equality.",
} satisfies LocalizedContent<string>;
