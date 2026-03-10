import type { Metadata } from "next";
import { Space_Grotesk, Sora } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import InteractiveCursor from "@/components/InteractiveCursor";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
  display: "swap"
});

const body = Sora({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600"],
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://quizlab.vercel.app"),
  title: "QuizLab | AI Quiz Creation & Analytics",
  description: "QuizLab helps teachers generate AI powered quizzes and analyze student performance.",
  openGraph: {
    title: "QuizLab | AI Quiz Creation & Analytics",
    description: "Create AI quizzes and track student mastery with real-time analytics.",
    url: "https://quizlab.vercel.app",
    siteName: "QuizLab",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "QuizLab | AI Quiz Creation & Analytics",
    description: "Create AI quizzes and track student mastery with real-time analytics."
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <Providers>
          {children}
          <InteractiveCursor />
        </Providers>
      </body>
    </html>
  );
}
