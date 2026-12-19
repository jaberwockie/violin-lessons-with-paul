import "./globals.css";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import Navbar from "./components/Navbar";
import BlogComments from "./components/BlogComments";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const siteUrl = "https://paullazarusviolin.com";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Violin Lessons With Paul",
    template: "%s · Violin Lessons With Paul",
  },
  description:
    "Online violin lessons for students 13 and above. Classical foundations, contemporary music, and a free first lesson to get you started.",
  openGraph: {
    type: "website",
    siteName: "Violin Lessons With Paul",
    title: "Violin Lessons With Paul",
    description:
      "Online violin lessons for students 13 and above. Classical foundations, contemporary music, and a free first lesson.",
    url: siteUrl,
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Paul Lazarus holding his violin",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Violin Lessons With Paul",
    description:
      "Online violin lessons for students 13 and above. Free first lesson.",
    images: ["/og.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${playfair.variable} ${dmSans.variable} font-sans`}>
        <Navbar />
        <div className="pt-16">
          {children}
          <BlogComments />
        </div>
        <Analytics />
      </body>
    </html>
  );
}