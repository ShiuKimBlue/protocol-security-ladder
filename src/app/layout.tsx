import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "代理协议安全天梯图 | Protocol Security Ladder",
  description: "3D可视化展示代理协议安全性、加密机制、抗审查能力对比。从终极安全的 VLESS+Reality 到明文传输的 HTTP，一目了然的安全等级天梯图。",
  keywords: ["代理协议", "VLESS", "Trojan", "VMess", "Hysteria2", "NaïveProxy", "安全", "加密", "梯子", "翻墙", "天梯图"],
  authors: [{ name: "ShiuKimBlue" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "代理协议安全天梯图",
    description: "3D可视化展示代理协议安全性对比 - 安全首选 VLESS+Reality",
    type: "website",
    url: "https://protocol-security-ladder.vercel.app",
  },
  twitter: {
    card: "summary_large_image",
    title: "代理协议安全天梯图",
    description: "3D可视化展示代理协议安全性对比",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
