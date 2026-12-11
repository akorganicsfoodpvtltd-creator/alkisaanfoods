import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Al Kissan Foods",
  description: "Al Kissan Foods – pure, natural Multigrain, Gluten Free and Barley flour from Pakistan. Halal & ISO certified. Cash on Delivery all over Pakistan.",
  metadataBase: new URL("https://alkissanfoods.com"),
  openGraph: {
    title: "Al Kissan Foods – Live Natural, Eat Natural",
    description: "Pure Multigrain, Gluten Free and Barley flour. Available in 90+ stores across Pakistan. Cash on Delivery.",
    url: "https://alkissanfoods.com",
    siteName: "Al Kissan Foods",
    images: [{ url: "/logo-square.png", width: 512, height: 512, alt: "Al Kissan Foods logo" }],
    locale: "en_PK",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Al Kissan Foods",
              legalName: "AK Organics Food Pvt. Ltd",
              url: "https://alkissanfoods.com",
              logo: "https://alkissanfoods.com/logo-square.png",
              telephone: "+92-300-4809083",
              email: "akorganicsfoodpvtltd@gmail.com",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Office 305, Sector A2, Block 4, Haider Road, Township",
                addressLocality: "Lahore",
                addressCountry: "PK",
              },
            }),
          }}
        />

        {/* GA4 */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-8G5VFWP8SH"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-8G5VFWP8SH');
          `}
        </Script>

        {/* Facebook Pixel */}
        <Script id="facebook-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1886819212100847');
            fbq('track', 'PageView');
          `}
        </Script>

        {/* Same header, store strip and footer as the home page (public/lp/chrome.js) */}
        <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: "<ak-top></ak-top><ak-header></ak-header><ak-strip></ak-strip>" }} />
        {children}
        <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: "<ak-footer></ak-footer>" }} />
        <Script src="/lp/chrome.js" strategy="afterInteractive" />
        {/* Al Kissan Assistant + WhatsApp order form (same as homepage) */}
        <Script src="/lp/assistant.js" data-stores="/lp/stores.json" data-logo="/lp/img/logo.webp" strategy="afterInteractive" />

      </body>
    </html>
  );
}
