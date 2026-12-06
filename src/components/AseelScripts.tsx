import Script from "next/script";

const organizationId = "organization_01M2QGQKTDP5NJ14JCGHZWET06";

export default function AseelScripts() {
  return (
    <>
      <Script
        id="aseel-widget"
        src="https://cdn.aseelapp.com/widget-v1.js"
        data-organization={organizationId}
        strategy="afterInteractive"
      />
      <Script
        id="aseel-elements"
        src="https://cdn.aseelapp.com/elements-v1.js"
        data-organization={organizationId}
        strategy="afterInteractive"
      />
    </>
  );
}
