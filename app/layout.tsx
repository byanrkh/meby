import type { Metadata } from "next";
import IntroScreen from "@/components/intro/IntroScreen";
import MorphProvider from "@/components/transition/Morph";
import { Cormorant } from "@/lib/Font";

import "./globals.css";

export const metadata: Metadata = {
  title: "Meby",
  description: "A quiet space for our loudest memories.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${Cormorant.className} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <IntroScreen />
        <MorphProvider>{children}</MorphProvider>
      </body>
    </html>
  );
}
