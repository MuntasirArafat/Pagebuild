import { Suspense } from "react";
import { Inter, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppShell } from "@/components/app-shell";
import { Providers } from "@/components/providers";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://pagebuild.me"
  ),
  title: "Pagebuild — Portfolio for Tech Professionals",
  description:
    "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
  openGraph: {
    type: "website",
    siteName: "Pagebuild",
    title: "Pagebuild — Portfolio for Tech Professionals",
    description:
      "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
    images: [
      {
        url: "/og-preview.jpg",
        width: 1024,
        height: 692,
        alt: "Pagebuild — Portfolio for Tech Professionals",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pagebuild — Portfolio for Tech Professionals",
    description:
      "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
    images: ["/og-preview.jpg"],
  },
  icons: {
    icon: [{ url: "/brand-icon.png", type: "image/png" }],
    shortcut: ["/brand-icon.png"],
    apple: [{ url: "/brand-icon.png" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-white text-zinc-900 font-sans"
      >
        <Providers>
          <TooltipProvider>
            <Suspense fallback={null}>
              <AppShell>{children}</AppShell>
            </Suspense>
          </TooltipProvider>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
