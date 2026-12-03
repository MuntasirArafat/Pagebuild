import { LandingPage } from "@/components/landing-page";

export const metadata = {
  title: "Pagebuild — Portfolio Website for Developers & Researchers",
  description:
    "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
  openGraph: {
    type: "website",
    siteName: "Pagebuild",
    title: "Pagebuild — Portfolio Website for Developers & Researchers",
    description:
      "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
    images: [
      {
        url: "/og-preview.jpg",
        width: 1024,
        height: 692,
        alt: "Pagebuild — Portfolio Website for Developers & Researchers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pagebuild — Portfolio Website for Developers & Researchers",
    description:
      "Build a dynamic, personal website that showcases your engineering projects, publications, skills, and CV.",
    images: ["/og-preview.jpg"],
  },
};

export default function HomePage() {
  return <LandingPage />;
}
