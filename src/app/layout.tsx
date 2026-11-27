import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AETHER AI | 3D GPU Particle Morphing Galaxy & Gemini Observatory",
  description:
    "Immersive 3D galaxy website powered by Three.js, React Three Fiber, GLSL GPU particle morphing, Framer Motion, and Aether—a Gemini-powered astrophysics chatbot.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full scroll-smooth antialiased">
      <body className="min-h-full bg-[#020308] font-sans text-slate-100">
        {children}
      </body>
    </html>
  );
}
