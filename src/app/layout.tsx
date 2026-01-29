import type { Metadata } from "next";
import { Oxanium, Noto_Sans_SC, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const notoSans = Noto_Sans_SC({
  variable: "--font-sans",
  subsets: ["latin", "chinese-simplified"],
});

const oxanium = Oxanium({
  variable: "--font-display",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "Solana 通行证 MVP",
  description: "领取、验票、统计非转让通行证",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${notoSans.variable} ${oxanium.variable} ${plexMono.variable}`}>
        <div className="app-shell">{children}</div>
      </body>
    </html>
  );
}
