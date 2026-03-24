import "./globals.css";
import { ArcProvider } from "@/components/ArcProvider";
import type { ReactNode } from "react";

export const metadata = {
  title: "GiftArc",
  description: "USDC Gift Cards on Arc"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ArcProvider>{children}</ArcProvider>
      </body>
    </html>
  );
}
