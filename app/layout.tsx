import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import { AIChatbot } from "@/components/AIChatbot";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "AuraHealth | Operational Support",
  description: "Production-grade healthcare operational support platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} antialiased min-h-screen flex flex-col`}
      >
        <AmbientBackground />
        <Navbar />
        {children}
        <Footer />
        <AIChatbot />
        <Toaster 
          theme="dark" 
          position="bottom-left"
          toastOptions={{
            className: "bg-black/60 backdrop-blur-xl border border-white/10 text-white rounded-xl shadow-2xl",
          }} 
        />
      </body>
    </html>
  );
}
