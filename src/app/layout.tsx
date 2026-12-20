import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart-provider";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "3MEEM | Mishkat Signature Fragrance",
  description: "Meet Mishkat, the signature fragrance by 3MEEM. A ruby-red perfume with gold detailing, beautifully presented and made to be remembered.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><CartProvider><SiteShell>{children}</SiteShell></CartProvider></body></html>;
}
