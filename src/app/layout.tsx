
import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import AseelScripts from "@/components/AseelScripts";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PageHeroCarouselProvider } from "@/components/PageHeroCarouselProvider";
import { donationContentByLocale } from "@/content/donation";
import { donationPromptContentByLocale } from "@/content/donationPrompt";
import { footerContentByLocale } from "@/content/footer";
import { navigationContent } from "@/content/navigation";
import { pageHeroBackgroundImages } from "@/content/pageHeroImages";
import { siteContent } from "@/content/site";
import { getLocale } from "@/lib/locale";
import { getSiteTitle, metadataBase } from "@/lib/metadata";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
    const locale = await getLocale();

    return {
        metadataBase,
        title: getSiteTitle(locale),
        description: siteContent[locale].description,
    };
}

export default async function RootLayout({
                                             children,
                                         }: Readonly<{
    children: React.ReactNode;
}>) {
    const locale = await getLocale();
    const navigation = navigationContent[locale];

    return (
        <html lang={locale} className="h-full antialiased">
        <body className="flex min-h-full flex-col bg-background text-foreground font-sans">
        <PageHeroCarouselProvider imageCount={pageHeroBackgroundImages.length}>
            <Navbar
                content={navigation}
                donationContent={donationContentByLocale[locale]}
                donationPromptContent={donationPromptContentByLocale[locale]}
                locale={locale}
            />
            <main className="flex-1">
                {children}
            </main>
            <Footer
                content={footerContentByLocale[locale]}
                navigationItems={navigation.items}
            />
        </PageHeroCarouselProvider>
        <Analytics />
        <AseelScripts />
        </body>
        </html>
    );
}
