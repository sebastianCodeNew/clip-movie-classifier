import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "CLIP Movie Genre Classifier | AI-Powered Genre Prediction",
  description: "AI-powered movie genre classification using CLIP and BERT models. Upload a movie poster and plot to predict genres with confidence scores.",
  keywords: ["CLIP", "BERT", "Movie Genre", "AI", "Machine Learning", "Computer Vision", "NLP"],
  authors: [{ name: "Sebastian" }],
  openGraph: {
    title: "CLIP Movie Genre Classifier",
    description: "AI-powered movie genre prediction using state-of-the-art CLIP and BERT models",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
