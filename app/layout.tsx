import StudioAccessGate from "@/components/StudioAccessGate";
import { StudioAccessProvider } from "@/components/StudioAccessProvider";
import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Spotlight Red Carpet Studio",
  description: "Upload your photo and star in AI red-carpet premiere moments",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <StudioAccessProvider>
          <StudioAccessGate>{children}</StudioAccessGate>
        </StudioAccessProvider>
      </body>
    </html>
  );
}