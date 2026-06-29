import type { Metadata, Viewport } from "next";
import { Inter, Funnel_Sans, Geist_Mono } from "next/font/google";
import ThemeRegistry from "@/components/ThemeRegistry";
import { AuthProvider } from "@/lib/auth";
import PwaRegister from "@/components/PwaRegister";
import "./globals.css";

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const heading = Funnel_Sans({ subsets: ["latin"], variable: "--font-heading" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-data" });

export const metadata: Metadata = {
  title: "StudyMate",
  description: "Turn your notes into answers, flashcards and quizzes.",
  appleWebApp: { capable: true, title: "StudyMate", statusBarStyle: "default" },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#7B61FF",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${heading.variable} ${mono.variable}`}
    >
      <body>
        <ThemeRegistry>
          <AuthProvider>{children}</AuthProvider>
        </ThemeRegistry>
        <PwaRegister />
      </body>
    </html>
  );
}
