"use client";

import { useId } from "react";
import type { AseelCampaignCardConfig } from "@/types/aseel";

type AseelCampaignCardProps = {
  config: AseelCampaignCardConfig;
};

export default function AseelCampaignCard({ config }: AseelCampaignCardProps) {
  // Aseel deduplicates by widget ID + container ID. React gives each new
  // mounted instance an ID so returning via App Router can mount it again.
  const instanceId = useId();

  return (
    <div
      id={instanceId}
      data-aidos-widget-type={config.type}
      data-aidos-campaign={config.campaignId}
      data-aidos-widget-id={config.widgetId}
      className="mx-auto w-full min-w-0 max-w-[26rem] [&_iframe]:max-w-full"
    />
  );
}
