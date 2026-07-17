import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diligence — Real-Time Startup Evaluator",
  description:
    "Evaluate any startup idea using live multi-source RAG — news, hacker news trends, and web signals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground font-serif relative">
        {/* Vibrant ambient glow orbs */}
        <div className="glow-orb" />
        <div className="glow-orb" />
        <div className="glow-orb" />
        <div className="glow-orb" />
        {/* Animated grid overlay */}
        <div className="bg-grid fixed inset-0 z-0 pointer-events-none" />
        {/* Content */}
        <div className="relative z-10 flex flex-col min-h-full">
          {children}
        </div>
      </body>
    </html>
  );
}
