import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { GlassDefs } from "@/components/GlassIcon";

// Loaded at build time by Next.js and served from your own site (no runtime calls to Google).
const sans = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EduTherapy | ATU Counselling",
  description: "Book counselling sessions, talk to counsellors and find support at Accra Technical University.",
};

const REFRACT_CHECK = `try{var b=navigator.userAgentData&&navigator.userAgentData.brands;if(b&&b.some(function(x){return x.brand==="Chromium"})&&!matchMedia("(prefers-reduced-transparency: reduce)").matches)document.documentElement.classList.add("lg-refract")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable} suppressHydrationWarning>
      <head>
        {/* Real refraction only works in Chromium browsers (Chrome, Edge, Android). Others keep frosted glass. */}
        <script dangerouslySetInnerHTML={{ __html: REFRACT_CHECK }} />
      </head>
      <body>
        <GlassDefs />
        {children}
      </body>
    </html>
  );
}
