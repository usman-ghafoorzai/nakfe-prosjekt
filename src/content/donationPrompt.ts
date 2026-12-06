import type { DonationPromptContent } from "@/types/donationPrompt";
import type { LocalizedContent } from "@/types/locale";

export const donationPromptContentByLocale = {
  no: {
    eyebrow: "STØTT ARBEIDET VÅRT",
    title: "Sammen skaper vi endring",
    description: "Ditt bidrag hjelper oss å videreføre arbeidet vårt.",
    donateLabel: "STØTT OSS",
    closeLabel: "Lukk invitasjonen til å støtte oss",
  },
  en: {
    eyebrow: "SUPPORT OUR WORK",
    title: "Together, we can make a difference.",
    description: "Your contribution helps us continue our work.",
    donateLabel: "DONATE NOW",
    closeLabel: "Close donation invitation",
  },
} satisfies LocalizedContent<DonationPromptContent>;
