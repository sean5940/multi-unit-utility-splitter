import type { Metadata } from "next";
import { SiteFooter } from "../components/site-footer";
import { CONSENT_BOOT_SCRIPT } from "../lib/consent-layout";
import { siteUrl } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // 부트 스크립트가 hydration 전에 <html data-consent> 를 써서 속성 차이 경고를 끈다
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} />
      </head>
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
