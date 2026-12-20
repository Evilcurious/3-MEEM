import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "3MEEM | Fragrance to Be Remembered",
  description: "Discover 3MEEM, an evocative collection of luxury perfumes crafted to linger in memory. Explore signature scents, oud, amber and rose.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><CartProvider><SiteShell>{children}</SiteShell></CartProvider></body></html>;
}
