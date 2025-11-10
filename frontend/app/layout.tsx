import { Inter } from "next/font/google";
import "./globals.css";
import dynamic from "next/dynamic";

const SideRail = dynamic(() => import("@/components/SideRail"), { ssr: false });

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "NebulaSpin - FHEVM Cosmic Slots",
  description: "Deep space slot machine powered by FHEVM",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} font-sans min-h-screen`} style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>
        <SideRail />
        {children}
      </body>
    </html>
  );
}
