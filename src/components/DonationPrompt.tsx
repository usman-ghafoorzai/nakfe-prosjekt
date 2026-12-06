"use client";

import { useEffect, useId, useRef, useState } from "react";
import { donationPromptDelayMs } from "@/lib/donation-prompt";
import type { DonationPromptContent } from "@/types/donationPrompt";

type DonationPromptProps = {
  content: DonationPromptContent;
  donationStarted: boolean;
  onDonate: () => void;
  onDismiss: () => void;
};

export default function DonationPrompt({
  content,
  donationStarted,
  onDonate,
  onDismiss,
}: DonationPromptProps) {
  const [isVisible, setIsVisible] = useState(false);
  const headingId = useId();
  const descriptionId = useId();
  const promptRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (donationStarted) return;

    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, donationPromptDelayMs);

    return () => window.clearTimeout(timer);
  }, [donationStarted]);

  function dismiss() {
    setIsVisible(false);
    if (promptRef.current?.contains(document.activeElement)) onDismiss();
  }

  if (!isVisible || donationStarted) return null;

  return (
    <aside
      ref={promptRef}
      aria-labelledby={headingId}
      aria-describedby={descriptionId}
      className="nakfe-donation-prompt fixed z-40 border border-stone-300 border-t-4 border-t-red-700 bg-[#f7f1e8] p-5 text-stone-950 shadow-xl shadow-stone-950/15"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <button
        type="button"
        aria-label={content.closeLabel}
        onClick={dismiss}
        className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center text-2xl text-stone-700 outline-none transition-colors duration-200 hover:bg-stone-200 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-red-700 motion-reduce:transition-none"
      >
        <span aria-hidden="true">×</span>
      </button>
      <p className="pr-10 text-[0.65rem] font-black uppercase tracking-[0.16em] text-red-700">
        {content.eyebrow}
      </p>
      <h2 id={headingId} className="mt-3 pr-6 text-xl font-black leading-tight tracking-[-0.035em]">
        {content.title}
      </h2>
      <p id={descriptionId} className="mt-2 text-sm leading-6 text-stone-700">
        {content.description}
      </p>
      <button
        type="button"
        onClick={() => {
          setIsVisible(false);
          onDonate();
        }}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center bg-red-700 px-5 text-xs font-black uppercase tracking-[0.12em] text-white outline-none transition duration-200 hover:bg-red-800 focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-4 active:translate-y-0.5 motion-reduce:transition-none motion-reduce:active:translate-y-0"
      >
        {content.donateLabel}
      </button>
    </aside>
  );
}
